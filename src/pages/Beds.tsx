import { FormEvent, useState } from 'react';
import { Plus } from 'lucide-react';
import { createBed, listBeds, updateBed } from '../api/beds';
import { listDepartments } from '../api/departments';
import { Field, SubmitBar } from '../components/common/Form';
import { ErrorState, LoadingState } from '../components/common/Status';
import { useAsync, useMutation } from '../hooks/useAsync';
import { byIdName } from '../utils/format';
import type { BedStatus } from '../types/api';
import { useAuth } from '../context/AuthContext';

const statuses: BedStatus[] = ['AVAILABLE', 'OCCUPIED', 'MAINTENANCE'];

export function Beds() {
  const { user } = useAuth();
  const { data, error, loading, reload } = useAsync(async () => {
    const [beds, departments] = await Promise.all([listBeds(), listDepartments()]);
    return { beds: beds.data, departments: departments.data };
  }, []);
  const mutation = useMutation();
  const [departmentId, setDepartmentId] = useState('');
  const [status, setStatus] = useState<BedStatus>('AVAILABLE');

  async function submit(event: FormEvent) {
    event.preventDefault();
    const result = await mutation.run(() => createBed({ department_id: Number(departmentId), status }));
    if (result) await reload();
  }

  if (loading) return <LoadingState />;
  if (error || !data) return <ErrorState message={error ?? 'Beds unavailable'} />;
  const departments = byIdName(data.departments);

  return (
    <section className="page-stack">
      <form className="panel inline-form" onSubmit={submit}>
        <Field label="Department">
          <select value={departmentId} onChange={(event) => setDepartmentId(event.target.value)} required>
            <option value="">Select</option>
            {data.departments.map((dept) => <option key={dept.id} value={dept.id}>{dept.name}</option>)}
          </select>
        </Field>
        <Field label="Status">
          <select value={status} onChange={(event) => setStatus(event.target.value as BedStatus)}>
            {statuses.map((item) => <option key={item}>{item}</option>)}
          </select>
        </Field>
        <SubmitBar error={mutation.error}><button className="primary" disabled={mutation.loading || user?.role !== 'ADMIN'}><Plus size={16} /> Add</button></SubmitBar>
      </form>
      <section className="panel">
        <div className="panel-head"><h2>Beds</h2></div>
        <table>
          <thead><tr><th>ID</th><th>Department</th><th>Status</th></tr></thead>
          <tbody>
            {data.beds.map((bed) => (
              <tr key={bed.id}>
                <td>{bed.id}</td>
                <td>{departments.get(bed.department_id) ?? bed.department?.name ?? bed.department_id}</td>
                <td>
                  <select value={bed.status} disabled={user?.role !== 'ADMIN'} onChange={(event) => void mutation.run(async () => { await updateBed(bed.id, { status: event.target.value as BedStatus }); await reload(); })}>
                    {statuses.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </section>
  );
}
