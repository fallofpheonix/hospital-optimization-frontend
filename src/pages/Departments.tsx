import { FormEvent, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { createDepartment, deleteDepartment, listDepartments } from '../api/departments';
import { Field, SubmitBar } from '../components/common/Form';
import { ErrorState, LoadingState } from '../components/common/Status';
import { useAsync, useMutation } from '../hooks/useAsync';
import { pct } from '../utils/format';
import { useAuth } from '../context/AuthContext';

export function Departments() {
  const { user } = useAuth();
  const { data, error, loading, reload } = useAsync(() => listDepartments(), []);
  const mutation = useMutation();
  const [name, setName] = useState('');
  const [queueThreshold, setQueueThreshold] = useState('20');

  async function submit(event: FormEvent) {
    event.preventDefault();
    const result = await mutation.run(() => createDepartment({ name, capacity_thresholds: { queue: Number(queueThreshold) } }));
    if (result) {
      setName('');
      await reload();
    }
  }

  if (loading) return <LoadingState />;
  if (error || !data) return <ErrorState message={error ?? 'Departments unavailable'} />;

  return (
    <section className="page-stack">
      <form className="panel inline-form" onSubmit={submit}>
        <Field label="Name"><input value={name} onChange={(event) => setName(event.target.value)} required /></Field>
        <Field label="Queue threshold"><input value={queueThreshold} onChange={(event) => setQueueThreshold(event.target.value)} type="number" min="0" /></Field>
        <SubmitBar error={mutation.error}><button className="primary" disabled={mutation.loading || user?.role !== 'ADMIN'}><Plus size={16} /> Add</button></SubmitBar>
      </form>
      <section className="panel">
        <div className="panel-head"><h2>Departments</h2></div>
        <table>
          <thead><tr><th>ID</th><th>Name</th><th>Beds</th><th>Occupied</th><th>Queue</th><th /></tr></thead>
          <tbody>
            {data.data.map((dept) => (
              <tr key={dept.id}>
                <td>{dept.id}</td>
                <td>{dept.name}</td>
                <td>{dept.load_summary?.totalBeds ?? dept.beds?.length ?? 0}</td>
                <td>{pct(dept.load_summary?.occupancyRate ?? 0)}</td>
                <td>{dept.load_summary?.currentQueue ?? 0}</td>
                <td><button className="icon-button" disabled={user?.role !== 'ADMIN'} onClick={() => void mutation.run(async () => { await deleteDepartment(dept.id); await reload(); })} title="Delete department"><Trash2 size={16} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </section>
  );
}
