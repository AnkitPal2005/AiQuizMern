import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api.js';

export default function QuizBrowse() {
  const [quizzes, setQuizzes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [catId, setCatId] = useState('');

  useEffect(() => {
    api.get('/quizzes/categories').then((r) => setCategories(r.data));
  }, []);

  useEffect(() => {
    api.get('/quizzes', { params: { search, categoryId: catId || undefined } }).then((r) => setQuizzes(r.data));
  }, [search, catId]);

  const diffClass = { Easy: 'badge-easy', Medium: 'badge-medium', Hard: 'badge-hard' };

  return (
    <div className="space-y-6">
      <section className="card-strong p-5 md:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <span className="surface-kicker">Quiz library</span>
            <h1 className="mt-3 text-3xl font-bold md:text-4xl">Browse and launch quizzes fast.</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 md:text-base">
              Filter by category, scan difficulty instantly, and jump straight into a timed attempt from any device size.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:min-w-[440px]">
            <input
              className="input"
              placeholder="Search by title or topic"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select className="input" value={catId} onChange={(e) => setCatId(e.target.value)}>
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {quizzes.map((quiz) => (
          <article key={quiz.id} className="card p-5 transition-transform duration-200 hover:-translate-y-1">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <span className="info-chip mb-3">
                  <i className="bi bi-patch-check text-teal-700"></i>
                  {quiz.category?.name || 'General'}
                </span>
                <h2 className="text-xl font-bold">{quiz.title}</h2>
              </div>
              <span className={diffClass[quiz.difficulty]}>{quiz.difficulty}</span>
            </div>

            <div className="mb-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-slate-50 p-3">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Questions</p>
                <p className="mt-2 text-lg font-bold">{quiz._count?.questions || 0}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Mode</p>
                <p className="mt-2 text-lg font-bold">{quiz.isAIGenerated ? 'AI' : 'Manual'}</p>
              </div>
            </div>

            <Link to={`/quizzes/${quiz.id}/take`} className="btn-primary w-full">
              <i className="bi bi-play-fill"></i>
              Take Quiz
            </Link>
          </article>
        ))}

        {quizzes.length === 0 && (
          <div className="card col-span-full p-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-xl text-slate-500">
              <i className="bi bi-search"></i>
            </div>
            <p className="mt-4 text-lg font-semibold">No quizzes found</p>
            <p className="mt-2 text-sm text-slate-500">Try a different keyword or switch category filters.</p>
          </div>
        )}
      </section>
    </div>
  );
}
