import { AlertTriangle, Loader2 } from 'lucide-react';

export function LoadingState({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="state">
      <Loader2 className="spin" size={18} />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="state error">
      <AlertTriangle size={18} />
      <span>{message}</span>
    </div>
  );
}

export function EmptyState({ label }: { label: string }) {
  return <div className="state muted">{label}</div>;
}
