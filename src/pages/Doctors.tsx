import { FormEvent, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { createDoctor, deleteDoctor, listDoctors } from '../api/doctors';
import { listDepartments } from '../api/departments';
import { Field, SubmitBar } from '../components/common/Form';
import { ErrorState, LoadingState } from '../components/common/Status';
import { useAsync, useMutation } from '../hooks/useAsync';
import { byIdName } from '../utils/format';
import { useAuth } from '../context/AuthContext';

export function Doctors() {
  const { user } = useAuth();
  const { data, error, loading, reload } = useAsync(async () => {
    const [doctors, departments] = await Promise.all([listDoctors(), listDepartments()]);
    return { doctors: doctors.data, departments: departments.data };
  }, []);
  const mutation = useMutation();
  const [name, setName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [departmentId, setDepartmentId] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    const result = await mutation.run(() => createDoctor({ name, specialty: specialty || null, department_id: Number(departmentId) }));
    if (result) {
      setName('');
      setSpecialty('');
      await reload();
    }
  }

  if (loading) return <LoadingState />;
  if (error || !data) return <ErrorState message={error ?? 'Doctors unavailable'} />;
  const departments = byIdName(data.departments);

  return (
    <section className="page-stack">
      <form className="panel inline-form" onSubmit={submit}>
        <Field label="Name"><input value={name} onChange={(event) => setName(event.target.value)} required /></Field>
        <Field label="Specialty"><input value={specialty} onChange={(event) => setSpecialty(event.target.value)} /></Field>
        <Field label="Department">
          <select value={departmentId} onChange={(event) => setDepartmentId(event.target.value)} required>
            <option value="">Select</option>
            {data.departments.map((dept) => <option key={dept.id} value={dept.id}>{dept.name}</option>)}
          </select>
        </Field>
        <SubmitBar error={mutation.error}><button className="primary" disabled={mutation.loading || user?.role !== 'ADMIN'}><Plus size={16} /> Add</button></SubmitBar>
      </form>
      <section className="panel">
        <div className="panel-head"><h2>Doctors</h2></div>
        <table>
          <thead><tr><th>ID</th><th>Name</th><th>Specialty</th><th>Department</th><th /></tr></thead>
          <tbody>
            {data.doctors.map((doctor) => (
              <tr key={doctor.id}>
                <td>{doctor.id}</td>
                <td>{doctor.name}</td>
                <td>{doctor.specialty ?? '-'}</td>
                <td>{departments.get(doctor.department_id) ?? doctor.department_id}</td>
                <td><button className="icon-button" disabled={user?.role !== 'ADMIN'} onClick={() => void mutation.run(async () => { await deleteDoctor(doctor.id); await reload(); })} title="Delete doctor"><Trash2 size={16} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </section>
  );
}
