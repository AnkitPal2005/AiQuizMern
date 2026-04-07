import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api.js';

export default function QuizGenerate() {
  const [form, setForm] = useState({ topic: '', difficulty: 'Medium', questionCount: 10, categoryId: '', tags: '' });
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
      const { data } = await api.post('/quizzes/generate', {
        ...form,
        questionCount: parseInt(form.questionCount),
        categoryId: parseInt(form.categoryId),
      });
      navigate(`/quizzes/${data.id}/take`);
    } catch (err) {
      setError(err.response?.data?.message || 'Generation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
      <section className="hero-panel p-8">
        <span className="section-kicker">
          <i className="bi bi-robot"></i>
          AI quiz creation
        </span>
        <h1 className="mt-5 text-4xl font-bold leading-tight md:text-5xl">Generate polished quizzes around any concept in seconds.</h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-white/72">
          Choose a topic, tune difficulty, and let the AI create a ready-to-take quiz with timing, explanations, and category alignment.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            ['Targeted topics', 'Create focused concept practice.'],
            ['Role gated', 'Mentor and admin controls stay clear.'],
            ['Ready to launch', 'Generated quiz opens immediately.'],
          ].map(([title, text]) => (
            <div key={title} className="rounded-[24px] border border-white/12 bg-white/8 p-4">
              <p className="font-bold">{title}</p>
              <p className="mt-2 text-sm text-white/65">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card-strong p-6 sm:p-8">
        <span className="surface-kicker">Generator</span>
        <h2 className="mt-4 text-3xl font-bold">Build a new quiz</h2>
        <p className="mt-2 text-sm text-slate-500">The generated quiz will be published and opened directly for a live attempt.</p>
        {error && <div className="mt-5 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</div>}
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Topic</label>
            <input className="input" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} placeholder="Binary Search Trees, DBMS normalization, React hooks" required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Difficulty</label>
              <select className="input" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
                {['Easy', 'Medium', 'Hard'].map((level) => <option key={level}>{level}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Questions</label>
              <input className="input" type="number" min={3} max={20} value={form.questionCount} onChange={(e) => setForm({ ...form, questionCount: e.target.value })} />
            </div>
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
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? 'Generating quiz...' : 'Generate Quiz'}
          </button>
        </form>
      </section>
    </div>
  );
}
