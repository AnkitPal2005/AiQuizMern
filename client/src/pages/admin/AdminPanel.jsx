import { useEffect, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import api from '../../lib/api.js';

function AdminStats() {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    api.get('/admin/stats').then((r) => setStats(r.data));
  }, []);
  if (!stats) return <div className="py-12 text-center text-slate-500">Loading stats...</div>;
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {[
        ['Total Users', stats.users],
        ['Students', stats.students],
        ['Mentors', stats.mentors],
        ['Quizzes', stats.quizzes],
        ['Attempts', stats.attempts],
        ['Problems', stats.problems],
      ].map(([label, value]) => (
        <div key={label} className="card p-5">
          <p className="text-3xl font-bold text-teal-700">{value}</p>
          <p className="mt-2 text-sm text-slate-500">{label}</p>
        </div>
      ))}
    </div>
  );
}

function UserTable({ role, title }) {
  const [users, setUsers] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', fullName: '', role });
  const [editUser, setEditUser] = useState(null);

  const load = () => api.get('/admin/users', { params: { role } }).then((r) => setUsers(r.data));
  useEffect(() => {
    load();
  }, [role]);

  const addUser = async (e) => {
    e.preventDefault();
    await api.post('/admin/users', form);
    setShowAdd(false);
    setForm({ email: '', password: '', fullName: '', role });
    load();
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    await api.put(`/admin/users/${editUser.id}`, editUser);
    setEditUser(null);
    load();
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete user?')) return;
    await api.delete(`/admin/users/${id}`);
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">{title}</h2>
        <button className="btn-primary" onClick={() => setShowAdd(!showAdd)}>Add {role}</button>
      </div>

      {showAdd && (
        <form onSubmit={addUser} className="card p-5 grid gap-4 md:grid-cols-2">
          <input className="input" placeholder="Full name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          <input className="input" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <input className="input" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <div className="flex gap-2">
            <button className="btn-primary flex-1">Add</button>
            <button type="button" className="btn-secondary flex-1" onClick={() => setShowAdd(false)}>Cancel</button>
          </div>
        </form>
      )}

      {editUser && (
        <form onSubmit={saveEdit} className="card p-5 grid gap-4 md:grid-cols-2">
          <input className="input" placeholder="Full name" value={editUser.fullName} onChange={(e) => setEditUser({ ...editUser, fullName: e.target.value })} required />
          <input className="input" type="email" placeholder="Email" value={editUser.email} onChange={(e) => setEditUser({ ...editUser, email: e.target.value })} required />
          <input className="input" type="password" placeholder="New password (optional)" onChange={(e) => setEditUser({ ...editUser, password: e.target.value })} />
          <div className="flex gap-2">
            <button className="btn-primary flex-1">Save</button>
            <button type="button" className="btn-secondary flex-1" onClick={() => setEditUser(null)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="grid gap-4">
        {users.map((user) => (
          <article key={user.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold">{user.fullName}</h3>
                <p className="mt-1 text-sm text-slate-500">{user.email}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setEditUser({ ...user, password: '' })} className="btn-secondary">Edit</button>
                <button onClick={() => deleteUser(user.id)} className="btn-danger">Delete</button>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="info-chip">XP: {user.xp}</span>
              <span className="info-chip">Streak: {user.dailyStreak}</span>
            </div>
          </article>
        ))}
        {users.length === 0 && <div className="card p-10 text-center text-slate-500">No {role.toLowerCase()}s found.</div>}
      </div>
    </div>
  );
}

function ToggleTable({ title, endpoint, type }) {
  const [items, setItems] = useState([]);
  const diffClass = { Easy: 'badge-easy', Medium: 'badge-medium', Hard: 'badge-hard' };

  const load = () => api.get(`/admin/${endpoint}`).then((r) => setItems(r.data));
  useEffect(() => {
    load();
  }, [endpoint]);

  const toggle = async (id) => {
    await api.patch(`/admin/${endpoint}/${id}/toggle`);
    load();
  };

  const remove = async (id) => {
    if (!window.confirm(`Delete ${type}?`)) return;
    await api.delete(`/admin/${endpoint}/${id}`);
    load();
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">{title}</h2>
      <div className="grid gap-4">
        {items.map((item) => (
          <article key={item.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold">{item.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{item.category?.name || 'General'}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className={diffClass[item.difficulty]}>{item.difficulty}</span>
                <button onClick={() => toggle(item.id)} className="btn-secondary">{item.isPublished ? 'Published' : 'Hidden'}</button>
                <button onClick={() => remove(item.id)} className="btn-danger">Delete</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function AdminPanel() {
  const tabs = [
    { path: '', label: 'Stats' },
    { path: 'students', label: 'Students' },
    { path: 'mentors', label: 'Mentors' },
    { path: 'quizzes', label: 'Quizzes' },
    { path: 'problems', label: 'Problems' },
  ];

  return (
    <div className="space-y-6">
      <section className="hero-panel p-6 md:p-8">
        <span className="section-kicker">Admin control</span>
        <h1 className="mt-4 text-4xl font-bold">Premium management console</h1>
        <p className="mt-3 text-white/72">Monitor platform activity, manage users, and control published content from one consistent admin shell.</p>
      </section>

      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Link key={tab.path} to={`/admin/${tab.path}`} className="btn-secondary">
            {tab.label}
          </Link>
        ))}
      </div>

      <Routes>
        <Route index element={<AdminStats />} />
        <Route path="students" element={<UserTable role="Student" title="Students" />} />
        <Route path="mentors" element={<UserTable role="Mentor" title="Mentors" />} />
        <Route path="quizzes" element={<ToggleTable title="Quizzes" endpoint="quizzes" type="quiz" />} />
        <Route path="problems" element={<ToggleTable title="Coding Problems" endpoint="problems" type="problem" />} />
      </Routes>
    </div>
  );
}
