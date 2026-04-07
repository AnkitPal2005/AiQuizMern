import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../lib/api.js';

export default function StudyPlanDetail() {
  const { id } = useParams();
  const [plan, setPlan] = useState(null);
  const [enrolled, setEnrolled] = useState(false);

  useEffect(() => {
    api.get(`/coding/study-plans/${id}`).then((r) => setPlan(r.data));
  }, [id]);

  const enroll = async () => {
    await api.post(`/coding/study-plans/${id}/enroll`);
    setEnrolled(true);
  };

  if (!plan) return <div className="py-24 text-center text-slate-500">Loading study plan...</div>;

  const grouped = plan.items.reduce((acc, item) => {
    (acc[item.dayNumber] = acc[item.dayNumber] || []).push(item);
    return acc;
  }, {});

  const diffClass = { Easy: 'badge-easy', Medium: 'badge-medium', Hard: 'badge-hard' };

  return (
    <div className="space-y-6">
      <section className="card-strong p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="surface-kicker">Plan detail</span>
            <h1 className="mt-4 text-3xl font-bold md:text-4xl">{plan.title}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{plan.description}</p>
          </div>
          {enrolled ? (
            <span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700">Enrolled</span>
          ) : (
            <button onClick={enroll} className="btn-primary">Enroll</button>
          )}
        </div>
      </section>

      <section className="space-y-4">
        {Object.entries(grouped).map(([day, items]) => (
          <article key={day} className="card p-5">
            <h2 className="text-xl font-bold">Day {day}</h2>
            <div className="mt-4 space-y-3">
              {items.map((item) => (
                <div key={item.id} className="rounded-[22px] border border-slate-200 bg-slate-50/80 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <Link to={`/coding/${item.problemId}/solve`} className="text-lg font-semibold hover:text-teal-700">{item.problem.title}</Link>
                      {item.note && <p className="mt-2 text-sm text-slate-500">{item.note}</p>}
                    </div>
                    <span className={diffClass[item.problem.difficulty]}>{item.problem.difficulty}</span>
                  </div>
                </div>
              ))}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
