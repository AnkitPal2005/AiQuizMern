import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api.js';

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/dashboard').then((r) => setData(r.data));
  }, []);

  if (!data) return <div className="py-24 text-center text-slate-500">Loading dashboard...</div>;

  const { user, recentAttempts, recentSubmissions, badges } = data;
  const xpToNext = [100, 300, 600, 1000, 2000, 5000, Infinity];
  const prevXP = xpToNext[user.level - 2] || 0;
  const nextXP = xpToNext[user.level - 1];
  const pct = Math.min(((user.xp - prevXP) / (nextXP - prevXP)) * 100, 100);

  return (
    <div className="space-y-6 md:space-y-8">
      <section className="hero-panel p-6 md:p-8">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-5">
            <span className="section-kicker">
              <i className="bi bi-speedometer2"></i>
              Dashboard
            </span>
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-[24px] bg-white/14 text-2xl font-bold text-white">
                {user.fullName[0]}
              </div>
              <div>
                <h1 className="text-3xl font-bold md:text-4xl">{user.fullName}</h1>
                <p className="mt-1 text-white/68">Keep streaks alive, review recent attempts, and monitor your progress curve.</p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Metric icon="bi-lightning-charge-fill" label="XP" value={`${user.xp}`} />
              <Metric icon="bi-layers" label="Level" value={`${user.level}`} />
              <Metric icon="bi-fire" label="Streak" value={`${user.dailyStreak} days`} />
            </div>
          </div>

          <div className="rounded-[28px] border border-white/12 bg-white/10 p-5 backdrop-blur-lg">
            <div className="mb-4 flex items-center justify-between text-sm text-white/70">
              <span>Level progress</span>
              <span>{user.xp} / {nextXP === Infinity ? 'MAX' : nextXP} XP</span>
            </div>
            <div className="h-3 rounded-full bg-white/10">
              <div className="h-3 rounded-full bg-gradient-to-r from-amber-300 via-amber-200 to-teal-300" style={{ width: `${pct}%` }}></div>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-white/8 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-white/50">Max streak</p>
                <p className="mt-2 text-2xl font-bold">{user.maxStreak}</p>
              </div>
              <div className="rounded-2xl bg-white/8 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-white/50">Current tier</p>
                <p className="mt-2 text-2xl font-bold">Level {user.level}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="card p-5 md:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <span className="surface-kicker">Quiz activity</span>
              <h2 className="mt-3 text-2xl font-bold">Recent quiz attempts</h2>
            </div>
            <Link to="/quizzes" className="btn-secondary !px-4 !py-2">Browse</Link>
          </div>
          {recentAttempts.length === 0 ? (
            <EmptyState
              icon="bi-collection"
              text="No quizzes taken yet. Start with a quiz to populate your history."
              cta="/quizzes"
              ctaText="Find quizzes"
            />
          ) : (
            <div className="space-y-3">
              {recentAttempts.map((attempt) => (
                <div key={attempt.id} className="rounded-[24px] border border-slate-200/70 bg-white/70 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold">{attempt.quiz.title}</p>
                      <p className="mt-1 text-sm text-slate-500">{attempt.correctAnswers}/{attempt.totalQuestions} correct answers</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-teal-700">{attempt.score}</p>
                      <p className="text-xs font-semibold text-amber-600">+{attempt.xpGained} XP</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-5 md:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <span className="surface-kicker">Coding activity</span>
              <h2 className="mt-3 text-2xl font-bold">Recent submissions</h2>
            </div>
            <Link to="/coding" className="btn-secondary !px-4 !py-2">Practice</Link>
          </div>
          {recentSubmissions.length === 0 ? (
            <EmptyState
              icon="bi-code-slash"
              text="No coding submissions yet. Solve a problem to see pass rates and status here."
              cta="/coding"
              ctaText="Open coding"
            />
          ) : (
            <div className="space-y-3">
              {recentSubmissions.map((submission) => (
                <div key={submission.id} className="rounded-[24px] border border-slate-200/70 bg-white/70 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold">{submission.problem.title}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {submission.language.toUpperCase()} · {submission.testCasesPassed}/{submission.totalTestCases} tests passed
                      </p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${submission.status === 'Accepted' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {submission.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {badges.length > 0 && (
        <section className="card p-5 md:p-6">
          <div className="mb-5">
            <span className="surface-kicker">Rewards</span>
            <h2 className="mt-3 text-2xl font-bold">Unlocked badges</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {badges.map((ub) => (
              <div key={ub.id} className="rounded-[24px] border border-amber-200 bg-amber-50/80 p-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-200/70 text-amber-800">
                  <i className={`bi ${ub.badge.iconClass}`}></i>
                </div>
                <p className="mt-4 font-semibold text-amber-900">{ub.badge.name}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Metric({ icon, label, value }) {
  return (
    <div className="rounded-[24px] border border-white/12 bg-white/8 p-4 backdrop-blur">
      <div className="mb-2 flex items-center gap-2 text-white/60">
        <i className={`bi ${icon}`}></i>
        <span className="text-xs uppercase tracking-[0.2em]">{label}</span>
      </div>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}

function EmptyState({ icon, text, cta, ctaText }) {
  return (
    <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50/80 p-6 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-xl text-teal-700 shadow-sm">
        <i className={`bi ${icon}`}></i>
      </div>
      <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-slate-500">{text}</p>
      <Link to={cta} className="btn-primary mt-5"> {ctaText} </Link>
    </div>
  );
}
