import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api.js';

export default function StudyPlans() {
  const [plans, setPlans] = useState([]);
  useEffect(() => {
    api.get('/coding/study-plans/all').then((r) => setPlans(r.data));
  }, []);

  return (
    <div className="space-y-6">
      <section className="card-strong p-6 md:p-7">
        <span className="surface-kicker">Structured learning</span>
        <h1 className="mt-4 text-3xl font-bold md:text-4xl">Study plans for paced coding practice</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">Move through curated sequences instead of picking random problems every day.</p>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {plans.map((plan) => (
          <article key={plan.id} className="card p-5">
            <h2 className="text-xl font-bold">{plan.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">{plan.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="info-chip">{plan.durationDays} days</span>
              <span className="info-chip">{plan._count?.items} problems</span>
            </div>
            <Link to={`/coding/study-plans/${plan.id}`} className="btn-primary mt-5 w-full">View Plan</Link>
          </article>
        ))}
        {plans.length === 0 && <div className="card col-span-full p-10 text-center text-slate-500">No study plans available yet.</div>}
      </section>
    </div>
  );
}
