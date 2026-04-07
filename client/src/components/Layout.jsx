import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import useAuthStore from '../store/authStore.js';

export default function Layout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMenuOpen(false);
  };

  const mobileLinks = [
    { to: '/quizzes', label: 'Browse Quizzes', icon: 'bi-collection' },
    ...(user?.role === 'Admin' || user?.role === 'Mentor'
      ? [
          { to: '/quizzes/generate', label: 'AI Quiz', icon: 'bi-robot' },
          { to: '/coding/generate', label: 'AI Problem', icon: 'bi-stars' },
        ]
      : []),
    ...(user ? [{ to: '/dashboard', label: 'Dashboard', icon: 'bi-speedometer2' }] : []),
    { to: '/leaderboard', label: 'Leaderboard', icon: 'bi-trophy' },
    { to: '/coding', label: 'Coding', icon: 'bi-code-slash' },
    ...(user
      ? [
          { to: '/coding/potd', label: 'Problem of the Day', icon: 'bi-sun-fill' },
          { to: '/coding/study-plans', label: 'Study Plans', icon: 'bi-journal-bookmark' },
          { to: '/coding/bookmarks', label: 'Bookmarks', icon: 'bi-bookmark-fill' },
        ]
      : []),
    ...(user?.role === 'Admin' ? [{ to: '/admin', label: 'Admin Panel', icon: 'bi-shield-check' }] : []),
  ];

  return (
    <div className="app-shell">
      <nav className="glass-nav sticky top-0 z-50 border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6">
          <Link to="/" className="flex items-center gap-3 text-white">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 text-slate-900 shadow-lg shadow-amber-500/20">
              <i className="bi bi-lightning-charge-fill text-lg"></i>
            </div>
            <div>
              <p className="font-semibold tracking-[0.24em] text-white/50 text-[10px] uppercase">Adaptive Learning</p>
              <p className="font-bold text-lg">QuizAI</p>
            </div>
          </Link>

          <div className="hidden xl:flex items-center gap-2 rounded-full border border-white/10 bg-white/5 p-1">
            <NavLink to="/quizzes">Quizzes</NavLink>
            <NavLink to="/coding">Coding</NavLink>
            <NavLink to="/leaderboard">Leaderboard</NavLink>
            {user && <NavLink to="/dashboard">Dashboard</NavLink>}
            {user && (user.role === 'Admin' || user.role === 'Mentor') && (
              <>
                <NavLink to="/quizzes/generate">AI Quiz</NavLink>
                <NavLink to="/coding/generate">AI Problem</NavLink>
              </>
            )}
            {user && <NavLink to="/coding/study-plans">Plans</NavLink>}
            {user?.role === 'Admin' && <NavLink to="/admin">Admin</NavLink>}
          </div>

          <div className="hidden xl:flex items-center gap-3">
            {user ? (
              <>
                <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-right text-white">
                  <p className="text-sm font-semibold leading-tight">{user.fullName}</p>
                  <p className="text-xs text-white/55">Level {user.level}</p>
                </div>
                <button onClick={handleLogout} className="btn-secondary !bg-white/10 !text-white !border-white/10 hover:!bg-white/15">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-secondary !bg-white/10 !text-white !border-white/10 hover:!bg-white/15">Login</Link>
                <Link to="/register" className="btn-primary">Get Started</Link>
              </>
            )}
          </div>

          <button
            className="xl:hidden flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-white"
            onClick={() => setMenuOpen((value) => !value)}
          >
            <i className={`bi ${menuOpen ? 'bi-x-lg' : 'bi-list'} text-lg`}></i>
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-white/10 px-4 pb-4 pt-3 xl:hidden">
            <div className="card-strong flex flex-col gap-2 p-3">
              {mobileLinks.map(({ to, label, icon }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                >
                  <i className={`bi ${icon} text-teal-700`}></i>
                  {label}
                </Link>
              ))}
              <div className="mt-2 border-t border-slate-200 pt-3">
                {user ? (
                  <button onClick={handleLogout} className="btn-secondary w-full">Logout ({user.fullName})</button>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link to="/login" onClick={() => setMenuOpen(false)} className="btn-secondary">Login</Link>
                    <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-primary">Register</Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>

      <main className="page-shell flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-900/5 py-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 text-center text-sm text-slate-500 md:px-6 md:flex-row md:items-center md:justify-between md:text-left">
          <p>QuizAI pairs AI-generated practice with structured coding workflows.</p>
          <p className="font-medium">© {new Date().getFullYear()} QuizAI</p>
        </div>
      </footer>
    </div>
  );
}

function NavLink({ to, children }) {
  return (
    <Link
      to={to}
      className="rounded-full px-4 py-2 text-sm font-semibold text-white/72 transition-all hover:bg-white/10 hover:text-white"
    >
      {children}
    </Link>
  );
}
