import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api.js';

export default function Bookmarks() {
  const [bookmarks, setBookmarks] = useState([]);
  useEffect(() => {
    api.get('/coding/user/bookmarks').then((r) => setBookmarks(r.data));
  }, []);
  const diffClass = { Easy: 'badge-easy', Medium: 'badge-medium', Hard: 'badge-hard' };

  return (
    <div className="space-y-6">
      <section className="card-strong p-6 md:p-7">
        <span className="surface-kicker">Saved problems</span>
        <h1 className="mt-4 text-3xl font-bold md:text-4xl">Your bookmarked coding set</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">Keep track of problems you want to revisit without losing context.</p>
      </section>

      {bookmarks.length === 0 ? (
        <section className="card p-10 text-center">
          <p className="text-lg font-semibold">No bookmarks yet</p>
          <p className="mt-2 text-sm text-slate-500">Bookmark problems from the solve screen to build a personal shortlist.</p>
          <Link to="/coding" className="btn-primary mt-5">Browse Problems</Link>
        </section>
      ) : (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {bookmarks.map((bookmark) => (
            <article key={bookmark.id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-lg font-bold">{bookmark.problem.title}</h2>
                <span className={diffClass[bookmark.problem.difficulty]}>{bookmark.problem.difficulty}</span>
              </div>
              <p className="mt-3 text-sm text-slate-500">{bookmark.problem.category?.name || 'General'}</p>
              <Link to={`/coding/${bookmark.problemId}/solve`} className="btn-primary mt-5 w-full">Solve Problem</Link>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
