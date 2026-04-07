import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api.js';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await api.post('/auth/forgot-password', { email }).catch(() => {});
    setSent(true);
    setLoading(false);
  };

  return (
    <div className="mx-auto grid min-h-[72vh] max-w-5xl items-center gap-6 lg:grid-cols-[1fr_0.95fr]">
      <section className="hero-panel hidden p-8 lg:block">
        <span className="section-kicker">Password recovery</span>
        <h1 className="mt-5 text-5xl font-bold leading-tight">Get back into your workspace without friction.</h1>
        <p className="mt-4 max-w-lg text-white/70">Request a reset link and continue where you left off.</p>
      </section>

      <section className="card-strong p-8">
        <span className="surface-kicker">Forgot password</span>
        <h2 className="mt-4 text-3xl font-bold">Reset access</h2>
        {sent ? (
          <div className="mt-6 space-y-4">
            <p className="text-sm text-slate-500">If that email exists, a reset link has been sent.</p>
            <Link to="/login" className="btn-primary">Back to Login</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <input className="input" type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <button className="btn-primary w-full" disabled={loading}>{loading ? 'Sending...' : 'Send Reset Link'}</button>
            <p className="text-sm text-slate-500">Remembered it? <Link to="/login" className="font-semibold text-teal-700">Back to login</Link></p>
          </form>
        )}
      </section>
    </div>
  );
}
