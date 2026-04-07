import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api.js';

export default function CodingGenerate() {
  const [form, setForm] = useState({ topic: '', difficulty: 'Medium', categoryId: '' });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/quizzes/categories').then((r) => setCategories(r.data));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/coding/ai/generate', { ...form, categoryId: parseInt(form.categoryId) });
      navigate(`/coding/${data.id}/solve`);
    } catch (err) {
      setError(err.response?.data?.message || 'AI generation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      <section className="card-strong p-6 sm:p-8">
        <span className="surface-kicker">AI coding generation</span>
        <h1 className="mt-4 text-3xl font-bold md:text-4xl">Create coding challenges with a cleaner authoring flow.</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500 md:text-base">
          Use a topic prompt to generate a practice problem with test cases and jump straight into the solve interface.
        </p>
        {error && <div className="mt-5 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</div>}
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Topic</label>
            <input className="input" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} placeholder="Two pointers, graphs, recursion, DP" required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Difficulty</label>
              <select className="input" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
                {['Easy', 'Medium', 'Hard'].map((level) => <option key={level}>{level}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Category</label>
              <select className="input" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} required>
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </div>
          </div>
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? 'Generating problem...' : 'Generate Problem'}
          </button>
        </form>
      </section>

      <section className="hero-panel p-8">
        <span className="section-kicker">
          <i className="bi bi-stars"></i>
          Premium workflow
        </span>
        <h2 className="mt-5 text-4xl font-bold leading-tight">From prompt to polished coding screen without extra setup.</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            ['Prompted generation', 'Topic-led problem creation'],
            ['Fast author loop', 'Generate and solve immediately'],
            ['Consistent UI', 'Same design language everywhere'],
          ].map(([title, text]) => (
            <div key={title} className="rounded-[24px] border border-white/12 bg-white/8 p-4">
              <p className="font-bold">{title}</p>
              <p className="mt-2 text-sm text-white/65">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
