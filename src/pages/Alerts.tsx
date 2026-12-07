import { CheckCircle2 } from 'lucide-react';
import { acknowledgeAlert, listAlerts } from '../api/alerts';
import { ErrorState, LoadingState } from '../components/common/Status';
import { useAsync, useMutation } from '../hooks/useAsync';
import { formatDateTime } from '../utils/format';

export function Alerts() {
  const { data, error, loading, reload } = useAsync(() => listAlerts({ limit: 100 }), []);
  const mutation = useMutation();

  if (loading) return <LoadingState />;
  if (error || !data) return <ErrorState message={error ?? 'Alerts unavailable'} />;

  return (
    <section className="panel">
      <div className="panel-head"><h2>Alerts</h2></div>
      <table>
        <thead><tr><th>Created</th><th>Department</th><th>Resource</th><th>Threshold</th><th>Predicted</th><th>Status</th><th /></tr></thead>
        <tbody>
          {data.data.map((alert) => (
            <tr key={alert.id}>
              <td>{formatDateTime(alert.created_at)}</td>
              <td>{alert.department?.name ?? alert.department_id}</td>
              <td>{alert.resource}</td>
              <td>{alert.threshold}</td>
              <td>{alert.predicted_value}</td>
              <td><span className={`status ${alert.status.toLowerCase()}`}>{alert.status}</span></td>
              <td><button className="icon-button" disabled={alert.status !== 'ACTIVE'} onClick={() => void mutation.run(async () => { await acknowledgeAlert(alert.id); await reload(); })} title="Acknowledge alert"><CheckCircle2 size={16} /></button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
