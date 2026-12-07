import { FormEvent, useState } from 'react';
import { Plus } from 'lucide-react';
import { createAppointment, listAppointments, updateAppointment } from '../api/appointments';
import { listDepartments } from '../api/departments';
import { listDoctors } from '../api/doctors';
import { listPatients } from '../api/patients';
import { Field, SubmitBar } from '../components/common/Form';
import { ErrorState, LoadingState } from '../components/common/Status';
import { useAsync, useMutation } from '../hooks/useAsync';
import { formatDateTime } from '../utils/format';
import type { AppointmentStatus } from '../types/api';

const statuses: AppointmentStatus[] = ['SCHEDULED', 'COMPLETED', 'CANCELLED'];

export function Appointments() {
  const { data, error, loading, reload } = useAsync(async () => {
    const [appointments, departments, doctors, patients] = await Promise.all([
      listAppointments({ limit: 100 }),
      listDepartments(),
      listDoctors(),
      listPatients()
    ]);
    return { appointments: appointments.data, departments: departments.data, doctors: doctors.data, patients: patients.data };
  }, []);
  const mutation = useMutation();
  const [departmentId, setDepartmentId] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [patientId, setPatientId] = useState('');
  const [datetime, setDatetime] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    const result = await mutation.run(() => createAppointment({
      datetime,
      department_id: Number(departmentId),
      doctor_id: Number(doctorId),
      patient_id: Number(patientId),
      slot: 'standard',
      status: 'SCHEDULED'
    }));
    if (result) await reload();
  }

  if (loading) return <LoadingState />;
  if (error || !data) return <ErrorState message={error ?? 'Appointments unavailable'} />;

  return (
    <section className="page-stack">
      <form className="panel inline-form" onSubmit={submit}>
        <Field label="Datetime"><input type="datetime-local" value={datetime} onChange={(event) => setDatetime(event.target.value)} required /></Field>
        <Field label="Department"><Select value={departmentId} onChange={setDepartmentId} items={data.departments} /></Field>
        <Field label="Patient"><Select value={patientId} onChange={setPatientId} items={data.patients} /></Field>
        <Field label="Doctor"><Select value={doctorId} onChange={setDoctorId} items={data.doctors} /></Field>
        <SubmitBar error={mutation.error}><button className="primary" disabled={mutation.loading}><Plus size={16} /> Book</button></SubmitBar>
      </form>
      <section className="panel">
        <div className="panel-head"><h2>Appointments</h2></div>
        <table>
          <thead><tr><th>Time</th><th>Patient</th><th>Doctor</th><th>Department</th><th>Status</th></tr></thead>
          <tbody>
            {data.appointments.map((appt) => (
              <tr key={appt.id}>
                <td>{formatDateTime(appt.datetime)}</td>
                <td>{appt.patient?.name ?? appt.patient_id}</td>
                <td>{appt.doctor?.name ?? appt.doctor_id}</td>
                <td>{appt.department?.name ?? appt.department_id}</td>
                <td>
                  <select value={appt.status} onChange={(event) => void mutation.run(async () => { await updateAppointment(appt.id, { status: event.target.value as AppointmentStatus }); await reload(); })}>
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

function Select({ value, onChange, items }: { value: string; onChange: (value: string) => void; items: { id: number; name: string }[] }) {
  return (
    <select value={value} onChange={(event) => onChange(event.target.value)} required>
      <option value="">Select</option>
      {items.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select>
  );
}
