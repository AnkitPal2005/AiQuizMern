import { Link } from 'react-router-dom';
import useAuthStore from '../store/authStore.js';

const features = [
  { icon: 'bi-robot', label: 'AI-generated practice', desc: 'Create quizzes and problem statements tailored to the concept you want to train.' },
  { icon: 'bi-code-slash', label: 'Coding workflow', desc: 'Solve with a full editor, run against cases, review output, and iterate quickly.' },
  { icon: 'bi-graph-up-arrow', label: 'Progress tracking', desc: 'Watch streaks, XP, badges, and leaderboard movement update in one place.' },
  { icon: 'bi-journal-richtext', label: 'Study planning', desc: 'Follow guided plans and daily problems to keep momentum without guesswork.' },
];

export default function Home() {
  const { user } = useAuthStore();

  return (
    <div className="space-y-8 md:space-y-10">
      <section className="hero-panel overflow-hidden p-6 md:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <span className="section-kicker">
              <i className="bi bi-stars"></i>
              Intelligent practice platform
            </span>
            <div className="space-y-4">
              <h1 className="max-w-3xl text-4xl font-bold leading-tight md:text-5xl xl:text-6xl">
                Sharper quizzes, cleaner coding practice, one polished workspace.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-white/72 md:text-lg">
                QuizAI combines AI-assisted quiz creation, coding challenges, performance tracking, and study plans in a responsive interface built for daily use.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/quizzes" className="btn-primary !bg-white !text-slate-900 hover:!bg-amber-100">
                <i className="bi bi-collection"></i>
                Explore Quizzes
              </Link>
              <Link to="/coding" className="btn-secondary !bg-white/10 !text-white !border-white/15 hover:!bg-white/15">
                <i className="bi bi-code-slash"></i>
                Solve Coding Problems
              </Link>
              {!user && (
                <Link to="/register" className="btn-secondary !bg-transparent !text-white !border-white/20 hover:!bg-white/10">
                  Create Account
                </Link>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2 md:max-w-2xl md:grid-cols-4">
              {[
                ['AI quiz creation', 'Role-based generation'],
                ['Coding practice', 'Visible + hidden tests'],
                ['Progress stats', 'XP, levels, streaks'],
                ['Responsive UI', 'Desktop to mobile'],
              ].map(([title, desc]) => (
                <div key={title} className="rounded-2xl border border-white/12 bg-white/8 p-4 backdrop-blur">
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="mt-1 text-xs text-white/60">{desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4">
            <div className="rounded-[28px] border border-white/12 bg-white/10 p-5 backdrop-blur-lg">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">Daily momentum</p>
                  <p className="text-xs text-white/60">Track learning consistency</p>
                </div>
                <span className="rounded-full bg-emerald-300/20 px-3 py-1 text-xs font-semibold text-emerald-100">Live progress</span>
              </div>
              <div className="space-y-3">
                {[78, 61, 89].map((value, idx) => (
                  <div key={value}>
                    <div className="mb-1 flex justify-between text-xs text-white/60">
                      <span>{['Quiz accuracy', 'Coding success', 'Weekly activity'][idx]}</span>
                      <span>{value}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10">
                      <div className="h-2 rounded-full bg-gradient-to-r from-amber-300 to-teal-300" style={{ width: `${value}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[28px] bg-amber-300 p-5 text-slate-900">
                <i className="bi bi-lightning-charge-fill text-2xl"></i>
                <p className="mt-4 text-3xl font-bold">Fast</p>
                <p className="mt-1 text-sm text-slate-800/80">Generate practice and move directly into solving without changing tools.</p>
              </div>
              <div className="rounded-[28px] border border-white/12 bg-slate-950/20 p-5">
                <i className="bi bi-shield-check text-2xl text-teal-200"></i>
                <p className="mt-4 text-3xl font-bold">Focused</p>
                <p className="mt-1 text-sm text-white/68">Clear paths for learners, mentors, and admins inside the same product flow.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {features.map((feature) => (
          <div key={feature.label} className="stat-card">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-xl text-teal-700">
              <i className={`bi ${feature.icon}`}></i>
            </div>
            <h3 className="text-lg font-bold">{feature.label}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">{feature.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
