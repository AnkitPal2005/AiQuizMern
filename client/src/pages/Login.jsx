import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore.js';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-[72vh] items-center gap-6 lg:grid-cols-[1fr_0.9fr]">
      <section className="hero-panel hidden h-full min-h-[540px] p-8 lg:flex lg:flex-col lg:justify-between">
        <div>
          <span className="section-kicker">
            <i className="bi bi-shield-lock"></i>
            Secure access
          </span>
          <h1 className="mt-5 text-5xl font-bold leading-tight">Return to your AI practice workspace.</h1>
          <p className="mt-4 max-w-lg text-base leading-7 text-white/72">
            Resume quiz sessions, continue coding attempts, and keep your progress moving with a cleaner professional UI.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            ['Focused dashboard', 'Track XP, streaks, and submissions in one place.'],
            ['Responsive solving', 'Clean experience across phones, tablets, and desktop.'],
          ].map(([title, text]) => (
            <div key={title} className="rounded-[24px] border border-white/12 bg-white/8 p-5">
              <p className="text-lg font-bold">{title}</p>
              <p className="mt-2 text-sm text-white/65">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card-strong mx-auto w-full max-w-lg p-6 sm:p-8">
        <span className="surface-kicker">Welcome back</span>
        <h2 className="mt-4 text-3xl font-bold">Sign in to QuizAI</h2>
        <p className="mt-2 text-sm text-slate-500">Use your email and password to access quizzes, coding practice, and progress tracking.</p>
        {error && <div className="mt-5 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</div>}
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Email</label>
            <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
            <input className="input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>
        <div className="mt-6 flex flex-col gap-2 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            No account? <Link to="/register" className="font-semibold text-teal-700">Register</Link>
          </p>
          <Link to="/forgot-password" className="font-semibold text-teal-700">Forgot password?</Link>
        </div>
      </section>
    </div>
  );
}
