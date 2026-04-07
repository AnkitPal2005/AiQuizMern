import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../lib/api.js';

export default function QuizResult() {
  const { id } = useParams();
  const [attempt, setAttempt] = useState(null);
  const [chatMsgs, setChatMsgs] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    api.get(`/quizzes/attempts/${id}`).then((r) => setAttempt(r.data));
  }, [id]);

  const sendDoubt = async () => {
    if (!chatInput.trim()) return;
    const question = chatInput;
    setChatInput('');
    setChatMsgs((m) => [...m, { role: 'user', text: question }, { role: 'ai', text: 'Thinking...' }]);
    setChatLoading(true);
    try {
      const { data } = await api.post(`/quizzes/attempts/${id}/doubt`, { question });
      setChatMsgs((m) => [...m.slice(0, -1), { role: 'ai', text: data.answer }]);
    } finally {
      setChatLoading(false);
    }
  };

  if (!attempt) return <div className="py-24 text-center text-slate-500">Loading result...</div>;

  const accuracy = attempt.totalQuestions > 0 ? (attempt.correctAnswers / attempt.totalQuestions) * 100 : 0;
  const skipped = attempt.totalQuestions - attempt.correctAnswers - attempt.wrongAnswers;
  const grade = accuracy >= 80 ? 'Excellent' : accuracy >= 60 ? 'Good work' : accuracy >= 40 ? 'Needs polishing' : 'Keep practicing';

  return (
    <div className="space-y-6">
      <section className="hero-panel p-6 md:p-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_0.42fr]">
          <div>
            <span className="section-kicker">
              <i className="bi bi-bar-chart-line"></i>
              Quiz result
            </span>
            <h1 className="mt-4 text-4xl font-bold">{grade}</h1>
            <p className="mt-2 text-white/72">{attempt.quiz.title}</p>
          </div>
          <div className="rounded-[28px] border border-white/12 bg-white/10 p-5 text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-white/55">Accuracy</p>
            <p className="mt-3 text-5xl font-bold">{Math.round(accuracy)}%</p>
            <p className="mt-3 text-sm text-white/65">+{attempt.xpGained} XP earned</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Correct', attempt.correctAnswers, 'text-emerald-700', 'bg-emerald-50'],
          ['Wrong', attempt.wrongAnswers, 'text-rose-700', 'bg-rose-50'],
          ['Skipped', skipped, 'text-slate-700', 'bg-slate-100'],
          ['Score', attempt.score, 'text-teal-700', 'bg-teal-50'],
        ].map(([label, value, color, bg]) => (
          <div key={label} className={`card p-5 ${bg}`}>
            <p className={`text-3xl font-bold ${color}`}>{value}</p>
            <p className="mt-2 text-sm text-slate-500">{label}</p>
          </div>
        ))}
      </section>

      <section className="card p-5 md:p-6">
        <div className="flex flex-wrap gap-3">
          <Link to={`/quizzes/${attempt.quizId}/take`} className="btn-secondary">Retry Quiz</Link>
          <Link to="/quizzes" className="btn-secondary">More Quizzes</Link>
          <Link to="/dashboard" className="btn-primary">Open Dashboard</Link>
        </div>
      </section>

      <section className="card p-5 md:p-6">
        <div className="mb-5">
          <span className="surface-kicker">AI support</span>
          <h2 className="mt-3 text-2xl font-bold">Ask about this quiz</h2>
        </div>
        <div className="mb-4 max-h-64 space-y-3 overflow-y-auto">
          {chatMsgs.length === 0 && <p className="text-sm text-slate-500">Ask for concept explanations, mistakes, or a quick revision summary.</p>}
          {chatMsgs.map((msg, index) => (
            <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : ''}`}>
              <div className={`max-w-[88%] rounded-[22px] px-4 py-3 text-sm ${msg.role === 'user' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}>
                {msg.text}
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input className="input flex-1" value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendDoubt()} placeholder={`Ask about ${attempt.quiz.topic}...`} />
          <button className="btn-primary" onClick={sendDoubt} disabled={chatLoading}>Send</button>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <span className="surface-kicker">Review</span>
          <h2 className="mt-3 text-2xl font-bold">Question breakdown</h2>
        </div>
        {attempt.answers.map((answer, index) => {
          const isCorrect = answer.isCorrect;
          const isSkipped = !answer.selectedOption;
          return (
            <article key={answer.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h3 className="max-w-3xl text-lg font-bold">Q{index + 1}. {answer.question.text}</h3>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${isCorrect ? 'bg-emerald-100 text-emerald-700' : isSkipped ? 'bg-slate-100 text-slate-600' : 'bg-rose-100 text-rose-700'}`}>
                  {isCorrect ? 'Correct' : isSkipped ? 'Skipped' : 'Wrong'}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-3 text-sm">
                <span className="info-chip">Your answer: {answer.selectedOption || 'Not answered'}</span>
                <span className="info-chip">Correct answer: {answer.question.correctOption}</span>
              </div>
              {answer.question.explanation && (
                <div className="mt-4 rounded-[22px] bg-amber-50 p-4 text-sm leading-6 text-amber-900">
                  {answer.question.explanation}
                </div>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}
