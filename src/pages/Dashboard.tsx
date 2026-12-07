import { Activity, AlertTriangle, Bed, Clock, Stethoscope, Users } from 'lucide-react';
import { getDashboard } from '../api/dashboard';
import { listAppointments } from '../api/appointments';
import { listBeds } from '../api/beds';
import { listDoctors } from '../api/doctors';
import { listPatients } from '../api/patients';
import { listRecommendations } from '../api/recommendations';
import { ErrorState, LoadingState } from '../components/common/Status';
import { useAsync } from '../hooks/useAsync';
import { formatDateTime, pct } from '../utils/format';

export function Dashboard() {
  const { data, error, loading } = useAsync(async () => {
    const [dashboard, patients, doctors, beds, appointments, recommendations] = await Promise.all([
      getDashboard(),
      listPatients(),
      listDoctors(),
      listBeds(),
      listAppointments({ limit: 8 }),
      listRecommendations({ status: 'PENDING', limit: 8 })
    ]);
    return { dashboard: dashboard.data, patients: patients.data, doctors: doctors.data, beds: beds.data, appointments: appointments.data, recommendations: recommendations.data };
  }, []);

  if (loading) return <LoadingState />;
  if (error || !data) return <ErrorState message={error ?? 'Dashboard unavailable'} />;

  const occupied = data.beds.filter((bed) => bed.status === 'OCCUPIED').length;
  const occupancy = data.beds.length ? (occupied / data.beds.length) * 100 : 0;
  const queueTotal = data.dashboard.reduce((sum, dept) => sum + (dept.queues?.[0]?.queue_length ?? 0), 0);
  const activeAlerts = data.dashboard.reduce((sum, dept) => sum + (dept.alerts?.length ?? 0), 0);

  return (
    <section className="page-stack">
      <div className="metric-grid">
        <Metric icon={Users} label="Patients" value={data.patients.length} />
        <Metric icon={Clock} label="Current Queue" value={queueTotal} />
        <Metric icon={Bed} label="Bed Occupancy" value={pct(occupancy)} />
        <Metric icon={Stethoscope} label="Doctors" value={data.doctors.length} />
        <Metric icon={AlertTriangle} label="Active Alerts" value={activeAlerts} />
        <Metric icon={Activity} label="Pending Recs" value={data.recommendations.length} />
      </div>

      <div className="two-column">
        <section className="panel">
          <div className="panel-head">
            <h2>Department Load</h2>
          </div>
          <div className="load-list">
            {data.dashboard.map((dept) => {
              const queue = dept.queues?.[0]?.queue_length ?? 0;
              const severity = queue >= 20 ? 'critical' : queue >= 10 ? 'warning' : 'normal';
              return (
                <div className="load-row" key={dept.id}>
                  <div>
                    <strong>{dept.name}</strong>
                    <span>{dept.alerts?.length ?? 0} active alerts</span>
                  </div>
                  <div className={`queue-pill ${severity}`}>{queue}</div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Upcoming Appointments</h2>
          </div>
          <table>
            <tbody>
              {data.appointments.map((appt) => (
                <tr key={appt.id}>
                  <td>{formatDateTime(appt.datetime)}</td>
                  <td>{appt.patient?.name ?? `Patient ${appt.patient_id}`}</td>
                  <td>{appt.doctor?.name ?? `Doctor ${appt.doctor_id}`}</td>
                  <td><span className="status">{appt.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </section>
  );
}

function Metric({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: string | number }) {
  return (
    <div className="metric">
      <Icon size={20} />
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
