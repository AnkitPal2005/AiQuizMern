import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api.js';

export default function ProblemOfTheDay() {
  const [potd, setPotd] = useState(null);
  useEffect(() => {
    api.get('/coding/potd/today').then((r) => setPotd(r.data));
  }, []);
  const diffClass = { Easy: 'badge-easy', Medium: 'badge-medium', Hard: 'badge-hard' };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="hero-panel p-8 text-center">
        <span className="section-kicker">Problem of the day</span>
        <h1 className="mt-4 text-4xl font-bold">One focused challenge for today.</h1>
        <p className="mt-3 text-white/72">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </section>

      {!potd ? (
        <section className="card p-10 text-center text-slate-500">No problem assigned today.</section>
      ) : (
        <section className="card-strong p-8 text-center">
          <span className={`${diffClass[potd.problem.difficulty]} inline-block`}>{potd.problem.difficulty}</span>
          <h2 className="mt-4 text-3xl font-bold">{potd.problem.title}</h2>
          <p className="mt-2 text-slate-500">{potd.problem.category?.name}</p>
          <div className="mt-6 rounded-[24px] bg-amber-50 p-4 text-amber-900">
            Solve today for <strong>+{potd.bonusXP} bonus XP</strong>.
          </div>
          <Link to={`/coding/${potd.problemId}/solve`} className="btn-primary mt-6">Solve Now</Link>
        </section>
      )}
    </div>
  );
}
