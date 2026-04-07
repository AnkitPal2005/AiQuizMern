import { useEffect, useState } from 'react';
import api from '../lib/api.js';

export default function Leaderboard() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.get('/leaderboard').then((r) => setUsers(r.data));
  }, []);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="card-strong p-6 md:p-7">
        <span className="surface-kicker">Leaderboard</span>
        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold md:text-4xl">Top learners this cycle</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 md:text-base">
              Compare XP, spot active learners, and make progress visible without clutter.
            </p>
          </div>
          <div className="info-chip">
            <i className="bi bi-trophy-fill text-amber-500"></i>
            Ranked by total XP
          </div>
        </div>
      </section>

      <section className="card overflow-hidden">
        {users.map((user, index) => (
          <div key={user.id} className={`flex items-center gap-4 border-b border-slate-100 px-4 py-4 md:px-6 ${index < 3 ? 'bg-amber-50/50' : 'bg-white/55'}`}>
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-bold ${index === 0 ? 'bg-amber-400 text-white' : index === 1 ? 'bg-slate-300 text-white' : index === 2 ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
              {index + 1}
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-600 to-teal-800 text-lg font-bold text-white">
              {user.fullName[0]}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-slate-800">{user.fullName}</p>
              <p className="text-sm text-slate-500">Level {user.level} · {user._count?.quizAttempts || 0} quizzes completed</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-teal-700">{user.xp} XP</p>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
