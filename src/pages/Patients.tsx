import { FormEvent, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { createPatient, deletePatient, listPatients } from '../api/patients';
import { Field, SubmitBar } from '../components/common/Form';
import { EmptyState, ErrorState, LoadingState } from '../components/common/Status';
import { useAsync, useMutation } from '../hooks/useAsync';
import { useAuth } from '../context/AuthContext';

export function Patients() {
  const { user } = useAuth();
  const { data, error, loading, reload } = useAsync(() => listPatients(), []);
  const mutation = useMutation();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    const result = await mutation.run(() => createPatient({ name, contact_info: contact || null }));
    if (result) {
      setName('');
      setContact('');
      await reload();
    }
  }

  if (loading) return <LoadingState />;
  if (error || !data) return <ErrorState message={error ?? 'Patients unavailable'} />;

  return (
    <section className="page-stack">
      <form className="panel inline-form" onSubmit={submit}>
        <Field label="Name"><input value={name} onChange={(event) => setName(event.target.value)} required /></Field>
        <Field label="Contact"><input value={contact} onChange={(event) => setContact(event.target.value)} /></Field>
        <SubmitBar error={mutation.error}><button className="primary" disabled={mutation.loading}><Plus size={16} /> Add</button></SubmitBar>
      </form>
      <section className="panel">
        <div className="panel-head"><h2>Patients</h2></div>
        {data.data.length === 0 ? <EmptyState label="No patients returned by API" /> : (
          <table>
            <thead><tr><th>ID</th><th>Name</th><th>Contact</th><th /></tr></thead>
            <tbody>
              {data.data.map((patient) => (
                <tr key={patient.id}>
                  <td>{patient.id}</td>
                  <td>{patient.name}</td>
                  <td>{patient.contact_info ?? '-'}</td>
                  <td>
                    <button className="icon-button" disabled={user?.role !== 'ADMIN'} onClick={() => void mutation.run(async () => { await deletePatient(patient.id); await reload(); })} title="Delete patient">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </section>
  );
}
