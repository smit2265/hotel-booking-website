const rules = [
  { label: 'At least 8 characters', test: p => p.length >= 8 },
  { label: 'One uppercase letter',  test: p => /[A-Z]/.test(p) },
  { label: 'One lowercase letter',  test: p => /[a-z]/.test(p) },
  { label: 'One digit',             test: p => /[0-9]/.test(p) },
  { label: 'One special character', test: p => /[^A-Za-z0-9]/.test(p) },
];

export const validatePassword = p => rules.every(r => r.test(p));

const PasswordRules = ({ password }) => (
  <div className="mt-2 space-y-1">
    {rules.map(r => {
      const ok = r.test(password);
      return (
        <div key={r.label} className={`flex items-center gap-1.5 text-xs ${ok ? 'text-emerald-600' : 'text-slate-400'}`}>
          <span>{ok ? '✓' : '○'}</span>
          {r.label}
        </div>
      );
    })}
  </div>
);

export default PasswordRules;
