import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api.js';

export default function CodingCreate() {
  const [form, setForm] = useState({ title: '', description: '', constraints: '', sampleInput: '', sampleOutput: '', difficulty: 'Medium', categoryId: '', tags: '' });
  const [testCases, setTestCases] = useState([{ input: '', expectedOutput: '', isHidden: false }, { input: '', expectedOutput: '', isHidden: true }]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/quizzes/categories').then((r) => setCategories(r.data));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/coding', { ...form, categoryId: parseInt(form.categoryId), testCases });
      navigate('/coding');
    } finally {
      setLoading(false);
    }
  };

  const updateTestCase = (index, patch) => {
    setTestCases((cases) => cases.map((testCase, i) => (i === index ? { ...testCase, ...patch } : testCase)));
  };

  return (
    <div className="space-y-6">
      <section className="card-strong p-6 md:p-8">
        <span className="surface-kicker">Manual authoring</span>
        <h1 className="mt-4 text-3xl font-bold md:text-4xl">Create a coding problem with full control.</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Define the statement, sample IO, constraints, tags, and both visible and hidden test cases in a cleaner admin-friendly editor.</p>
      </section>

      <form onSubmit={submit} className="space-y-6">
        <section className="card p-6 md:p-8">
          <div className="grid gap-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Title</label>
              <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Description</label>
              <textarea className="input min-h-[140px]" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Constraints</label>
              <textarea className="input min-h-[110px]" value={form.constraints} onChange={(e) => setForm({ ...form, constraints: e.target.value })} />
            </div>
            <div className="grid gap-4 md:grid-cols-3">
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
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Tags</label>
                <input className="input" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="array, sorting, greedy" />
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Sample Input</label>
                <textarea className="input min-h-[120px] font-mono text-xs" value={form.sampleInput} onChange={(e) => setForm({ ...form, sampleInput: e.target.value })} />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Sample Output</label>
                <textarea className="input min-h-[120px] font-mono text-xs" value={form.sampleOutput} onChange={(e) => setForm({ ...form, sampleOutput: e.target.value })} />
              </div>
            </div>
          </div>
        </section>

        <section className="card p-6 md:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="surface-kicker">Test cases</span>
              <h2 className="mt-3 text-2xl font-bold">Visible and hidden validations</h2>
            </div>
            <button type="button" className="btn-secondary" onClick={() => setTestCases([...testCases, { input: '', expectedOutput: '', isHidden: false }])}>
              Add Test Case
            </button>
          </div>
          <div className="space-y-4">
            {testCases.map((testCase, index) => (
              <div key={index} className="rounded-[24px] border border-slate-200 bg-slate-50/70 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="font-semibold">Test Case {index + 1}</p>
                  <button type="button" className="text-sm font-semibold text-rose-600" onClick={() => setTestCases(testCases.filter((_, i) => i !== index))}>
                    Remove
                  </button>
                </div>
                <div className="grid gap-4 lg:grid-cols-[1fr_1fr_0.25fr]">
                  <textarea className="input min-h-[110px] font-mono text-xs" placeholder="Input" value={testCase.input} onChange={(e) => updateTestCase(index, { input: e.target.value })} />
                  <textarea className="input min-h-[110px] font-mono text-xs" placeholder="Expected output" value={testCase.expectedOutput} onChange={(e) => updateTestCase(index, { expectedOutput: e.target.value })} />
                  <label className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-700">
                    <input type="checkbox" checked={testCase.isHidden} onChange={(e) => updateTestCase(index, { isHidden: e.target.checked })} />
                    Hidden
                  </label>
                </div>
              </div>
            ))}
          </div>
        </section>

        <button className="btn-primary w-full" disabled={loading}>
          {loading ? 'Creating problem...' : 'Create Problem'}
        </button>
      </form>
    </div>
  );
}
