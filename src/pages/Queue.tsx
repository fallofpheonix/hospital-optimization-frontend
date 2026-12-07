import { FormEvent, useState } from 'react';
import { Plus } from 'lucide-react';
import { logArrival, listArrivals } from '../api/arrivals';
import { listDepartments } from '../api/departments';
import { listQueue, logQueue } from '../api/queue';
import { Field, SubmitBar } from '../components/common/Form';
import { ErrorState, LoadingState } from '../components/common/Status';
import { useAsync, useMutation } from '../hooks/useAsync';
import { byIdName, formatDateTime } from '../utils/format';

export function Queue() {
  const { data, error, loading, reload } = useAsync(async () => {
    const [departments, queue, arrivals] = await Promise.all([listDepartments(), listQueue({ limit: 50 }), listArrivals({ limit: 50 })]);
    return { departments: departments.data, queue: queue.data, arrivals: arrivals.data };
  }, []);
  const mutation = useMutation();
  const [departmentId, setDepartmentId] = useState('');
  const [queueLength, setQueueLength] = useState('0');
  const [category, setCategory] = useState('walk-in');

  async function submitQueue(event: FormEvent) {
    event.preventDefault();
    const result = await mutation.run(() => logQueue({ department_id: Number(departmentId), queue_length: Number(queueLength) }));
    if (result) await reload();
  }

  async function submitArrival() {
    if (!departmentId) return;
    const result = await mutation.run(() => logArrival({ department_id: Number(departmentId), category }));
    if (result) await reload();
  }

  if (loading) return <LoadingState />;
  if (error || !data) return <ErrorState message={error ?? 'Queue unavailable'} />;
  const departments = byIdName(data.departments);

  return (
    <section className="page-stack">
      <form className="panel inline-form" onSubmit={submitQueue}>
        <Field label="Department">
          <select value={departmentId} onChange={(event) => setDepartmentId(event.target.value)} required>
            <option value="">Select</option>
            {data.departments.map((dept) => <option key={dept.id} value={dept.id}>{dept.name}</option>)}
          </select>
        </Field>
        <Field label="Queue length"><input type="number" min="0" value={queueLength} onChange={(event) => setQueueLength(event.target.value)} /></Field>
        <Field label="Arrival category"><input value={category} onChange={(event) => setCategory(event.target.value)} /></Field>
        <SubmitBar error={mutation.error}>
          <button type="button" onClick={submitArrival} disabled={mutation.loading || !departmentId}><Plus size={16} /> Arrival</button>
          <button className="primary" disabled={mutation.loading}><Plus size={16} /> Queue</button>
        </SubmitBar>
      </form>
      <div className="two-column">
        <section className="panel">
          <div className="panel-head"><h2>Queue Logs</h2></div>
          <table><tbody>{data.queue.map((row) => <tr key={row.id}><td>{formatDateTime(row.timestamp)}</td><td>{departments.get(row.department_id) ?? row.department_id}</td><td>{row.queue_length}</td></tr>)}</tbody></table>
        </section>
        <section className="panel">
          <div className="panel-head"><h2>Arrivals</h2></div>
          <table><tbody>{data.arrivals.map((row) => <tr key={row.id}><td>{formatDateTime(row.timestamp)}</td><td>{departments.get(row.department_id) ?? row.department_id}</td><td>{row.category}</td></tr>)}</tbody></table>
        </section>
      </div>
    </section>
  );
}
