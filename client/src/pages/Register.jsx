import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore.js';

export default function Register() {
  const [form, setForm] = useState({ email: '', password: '', fullName: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuthStore();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await register(form.email, form.password, form.fullName);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-[72vh] items-center gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      <section className="card-strong order-2 mx-auto w-full max-w-lg p-6 sm:p-8 lg:order-1">
        <span className="surface-kicker">Create account</span>
        <h2 className="mt-4 text-3xl font-bold">Start building your learning streak</h2>
        <p className="mt-2 text-sm text-slate-500">Create an account to access quizzes, AI-powered problem generation, dashboards, and study plans.</p>
        {error && <div className="mt-5 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</div>}
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Full Name</label>
            <input className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Email</label>
            <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
            <input className="input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={6} />
          </div>
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>
        <p className="mt-6 text-sm text-slate-500">
          Already have an account? <Link to="/login" className="font-semibold text-teal-700">Login</Link>
        </p>
      </section>

      <section className="hero-panel order-1 p-8 lg:order-2 lg:min-h-[540px]">
        <span className="section-kicker">
          <i className="bi bi-person-plus"></i>
          New learner setup
        </span>
        <h1 className="mt-5 text-4xl font-bold leading-tight md:text-5xl">Create one account and access the full practice stack.</h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-white/72">
          Move from topic discovery to AI-generated practice, timed quizzes, code submissions, and leaderboard progress without a fragmented UI.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            ['Adaptive', 'AI-assisted content generation'],
            ['Trackable', 'XP, badges, and recent activity'],
            ['Responsive', 'Usable on mobile and desktop'],
          ].map(([title, text]) => (
            <div key={title} className="rounded-[24px] border border-white/12 bg-white/8 p-4">
              <p className="text-lg font-bold">{title}</p>
              <p className="mt-2 text-sm text-white/65">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
