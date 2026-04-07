import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api.js';
import useAuthStore from '../../store/authStore.js';

export default function CodingIndex() {
  const [problems, setProblems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [difficulty, setDifficulty] = useState('');
  const [catId, setCatId] = useState('');
  const { user } = useAuthStore();

  useEffect(() => {
    api.get('/quizzes/categories').then((r) => setCategories(r.data));
  }, []);

  useEffect(() => {
    api.get('/coding', { params: { difficulty: difficulty || undefined, categoryId: catId || undefined } }).then((r) => setProblems(r.data));
  }, [difficulty, catId]);

  const diffClass = { Easy: 'badge-easy', Medium: 'badge-medium', Hard: 'badge-hard' };

  return (
    <div className="space-y-6">
      <section className="card-strong p-5 md:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <span className="surface-kicker">Coding workspace</span>
            <h1 className="mt-3 text-3xl font-bold md:text-4xl">Structured problems with a cleaner solve flow.</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 md:text-base">
              Filter by difficulty or category, open any challenge instantly, and keep the interface readable on desktop and mobile.
            </p>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:min-w-[540px]">
            <select className="input" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="">All difficulty levels</option>
              {['Easy', 'Medium', 'Hard'].map((level) => (
                <option key={level}>{level}</option>
              ))}
            </select>
            <select className="input" value={catId} onChange={(e) => setCatId(e.target.value)}>
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </div>
        </div>
        {(user?.role === 'Admin' || user?.role === 'Mentor') && (
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/coding/create" className="btn-secondary">
              <i className="bi bi-plus-circle"></i>
              Add Problem
            </Link>
            <Link to="/coding/generate" className="btn-primary">
              <i className="bi bi-stars"></i>
              AI Generate
            </Link>
          </div>
        )}
      </section>

      <section className="grid gap-4 lg:hidden">
        {problems.map((problem, index) => (
          <article key={problem.id} className="card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Problem {index + 1}</p>
                <h2 className="mt-2 text-lg font-bold">{problem.title}</h2>
              </div>
              <span className={diffClass[problem.difficulty]}>{problem.difficulty}</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {problem.category?.name && <span className="info-chip">{problem.category.name}</span>}
              {problem.tags && problem.tags.split(',').map((tag) => (
                <span key={tag} className="info-chip">{tag.trim()}</span>
              ))}
            </div>
            <Link to={`/coding/${problem.id}/solve`} className="btn-primary mt-5 w-full">
              Solve Problem
            </Link>
          </article>
        ))}
      </section>

      <section className="table-wrap hidden lg:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-950 text-white">
            <tr>
              <th className="px-6 py-4 font-semibold">#</th>
              <th className="px-6 py-4 font-semibold">Problem</th>
              <th className="px-6 py-4 font-semibold">Category</th>
              <th className="px-6 py-4 font-semibold">Difficulty</th>
              <th className="px-6 py-4"></th>
            </tr>
          </thead>
          <tbody>
            {problems.map((problem, index) => (
              <tr key={problem.id} className="border-t border-slate-100 bg-white/60 transition-colors hover:bg-slate-50/90">
                <td className="px-6 py-5 text-slate-400">{index + 1}</td>
                <td className="px-6 py-5">
                  <Link to={`/coding/${problem.id}/solve`} className="text-base font-semibold hover:text-teal-700">
                    {problem.title}
                  </Link>
                  {problem.tags && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {problem.tags.split(',').map((tag) => (
                        <span key={tag} className="info-chip">{tag.trim()}</span>
                      ))}
                    </div>
                  )}
                </td>
                <td className="px-6 py-5 text-slate-500">{problem.category?.name || 'General'}</td>
                <td className="px-6 py-5"><span className={diffClass[problem.difficulty]}>{problem.difficulty}</span></td>
                <td className="px-6 py-5">
                  <Link to={`/coding/${problem.id}/solve`} className="btn-primary !px-4 !py-2">
                    Solve
                  </Link>
                </td>
              </tr>
            ))}
            {problems.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-14 text-center text-slate-500">No problems found for the selected filters.</td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      {problems.length === 0 && (
        <div className="card p-10 text-center lg:hidden">
          <p className="text-lg font-semibold">No problems found</p>
          <p className="mt-2 text-sm text-slate-500">Adjust the filters to explore more coding challenges.</p>
        </div>
      )}
    </div>
  );
}
