import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

export default function CodingResult() {
  const { id } = useParams();
  const [sub, setSub] = useState(null);

  useEffect(() => {
    const stored = sessionStorage.getItem(`coding_result_${id}`);
    if (stored) setSub(JSON.parse(stored));
  }, [id]);

  if (!sub) {
    return (
      <div className="card-strong mx-auto max-w-xl p-8 text-center">
        <p className="text-slate-500">Submission recorded. Detailed result is not available in local session.</p>
        <Link to="/coding" className="btn-primary mt-5">Back to Problems</Link>
      </div>
    );
  }

  const pct = sub.totalTestCases > 0 ? (sub.testCasesPassed / sub.totalTestCases) * 100 : 0;
  const accepted = sub.status === 'Accepted';

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className={`p-8 text-white ${accepted ? 'hero-panel' : 'rounded-[32px] bg-gradient-to-br from-slate-900 to-slate-700 shadow-2xl'}`}>
        <div className="grid gap-6 lg:grid-cols-[1fr_0.38fr]">
          <div>
            <span className="section-kicker">{accepted ? 'Accepted' : 'Submission result'}</span>
            <h1 className="mt-4 text-4xl font-bold">{accepted ? 'Accepted' : sub.status.replace(/([A-Z])/g, ' $1').trim()}</h1>
            <p className="mt-2 text-white/70">{sub.problem?.title || 'Coding submission'}</p>
          </div>
          <div className="rounded-[28px] border border-white/12 bg-white/10 p-5 text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-white/55">Pass rate</p>
            <p className="mt-3 text-5xl font-bold">{Math.round(pct)}%</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Passed', sub.testCasesPassed],
          ['Failed', sub.totalTestCases - sub.testCasesPassed],
          ['Language', sub.language?.toUpperCase()],
          ['XP', `+${sub.xpGained}`],
        ].map(([label, value]) => (
          <div key={label} className="card p-5">
            <p className="text-3xl font-bold text-teal-700">{value}</p>
            <p className="mt-2 text-sm text-slate-500">{label}</p>
          </div>
        ))}
      </section>

      <section className="card p-5">
        <div className="h-3 rounded-full bg-slate-100">
          <div className="h-3 rounded-full bg-gradient-to-r from-amber-300 to-teal-500" style={{ width: `${pct}%` }}></div>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to={`/coding/${sub.problemId}/solve`} className="btn-secondary">Try Again</Link>
          <Link to="/coding" className="btn-secondary">All Problems</Link>
          <Link to="/dashboard" className="btn-primary">Dashboard</Link>
        </div>
      </section>
    </div>
  );
}
