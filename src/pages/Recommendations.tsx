import { CheckCircle2, Play, XCircle } from 'lucide-react';
import { applyRecommendation, dismissRecommendation, listRecommendations, runRecommendations } from '../api/recommendations';
import { ErrorState, LoadingState } from '../components/common/Status';
import { useAsync, useMutation } from '../hooks/useAsync';
import { formatDateTime } from '../utils/format';
import { useAuth } from '../context/AuthContext';

export function Recommendations() {
  const { user } = useAuth();
  const { data, error, loading, reload } = useAsync(() => listRecommendations({ limit: 100 }), []);
  const mutation = useMutation();
  const isAdmin = user?.role === 'ADMIN';

  if (loading) return <LoadingState />;
  if (error || !data) return <ErrorState message={error ?? 'Recommendations unavailable'} />;

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Recommendations</h2>
        <button className="primary" disabled={!isAdmin || mutation.loading} onClick={() => void mutation.run(async () => { await runRecommendations(); await reload(); })}>
          <Play size={16} /> Run
        </button>
      </div>
      {mutation.error ? <div className="form-error">{mutation.error}</div> : null}
      <table>
        <thead><tr><th>Created</th><th>Department</th><th>Resource</th><th>Action</th><th>Status</th><th /></tr></thead>
        <tbody>
          {data.data.map((rec) => (
            <tr key={rec.id}>
              <td>{formatDateTime(rec.created_at)}</td>
              <td>{rec.department?.name ?? rec.department_id}</td>
              <td>{rec.resource}</td>
              <td>{rec.action}</td>
              <td><span className="status">{rec.status}</span></td>
              <td className="action-cell">
                <button className="icon-button" disabled={!isAdmin || rec.status !== 'PENDING'} onClick={() => void mutation.run(async () => { await applyRecommendation(rec.id); await reload(); })} title="Apply recommendation"><CheckCircle2 size={16} /></button>
                <button className="icon-button" disabled={!isAdmin || rec.status !== 'PENDING'} onClick={() => void mutation.run(async () => { await dismissRecommendation(rec.id); await reload(); })} title="Dismiss recommendation"><XCircle size={16} /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
