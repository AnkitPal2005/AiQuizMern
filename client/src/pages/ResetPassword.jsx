import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../lib/api.js';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const [password, setPassword] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/reset-password', { token, newPassword: password });
      setDone(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  if (!token) return <div className="py-24 text-center text-rose-600">Invalid reset link.</div>;

  return (
    <div className="mx-auto grid min-h-[72vh] max-w-5xl items-center gap-6 lg:grid-cols-[1fr_0.95fr]">
      <section className="card-strong p-8">
        <span className="surface-kicker">Reset password</span>
        <h2 className="mt-4 text-3xl font-bold">Create a new password</h2>
        {done ? (
          <div className="mt-6 space-y-4">
            <p className="text-sm font-semibold text-emerald-700">Password reset complete. Redirecting to login...</p>
            <Link to="/login" className="btn-primary">Go to Login</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            {error && <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</div>}
            <input className="input" type="password" placeholder="New password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
            <button className="btn-primary w-full" disabled={loading}>{loading ? 'Resetting...' : 'Reset Password'}</button>
          </form>
        )}
      </section>

      <section className="hero-panel hidden p-8 lg:block">
        <span className="section-kicker">Secure recovery</span>
        <h1 className="mt-5 text-5xl font-bold leading-tight">Keep your account protected and your access simple.</h1>
        <p className="mt-4 max-w-lg text-white/70">Set a new password and continue into the same polished workflow.</p>
      </section>
    </div>
  );
}
