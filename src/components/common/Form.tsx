export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function SubmitBar({ error, children }: { error?: string | null; children: React.ReactNode }) {
  return (
    <div className="submit-bar">
      {error ? <span className="form-error">{error}</span> : <span />}
      {children}
    </div>
  );
}
