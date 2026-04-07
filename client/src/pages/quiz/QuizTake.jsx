import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../lib/api.js';

export default function QuizTake() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [warning, setWarning] = useState('');
  const timerRef = useRef();
  const MAX_SWITCHES = 5;

  useEffect(() => {
    api.get(`/quizzes/${id}`).then((r) => {
      setQuiz(r.data);
      setQuestions(r.data.questions.sort(() => Math.random() - 0.5));
      setTimeLeft(r.data.timeLimitSeconds);
    });
  }, [id]);

  useEffect(() => {
    if (!quiz) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          submitQuiz();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [quiz]);

  useEffect(() => {
    const handler = () => {
      if (!document.hidden) return;
      setTabSwitches((prev) => {
        const next = prev + 1;
        if (next >= MAX_SWITCHES) {
          setWarning('Maximum tab switches reached. Auto-submitting the quiz.');
          setTimeout(() => submitQuiz(true), 1500);
        } else {
          setWarning(`Tab switch detected. ${MAX_SWITCHES - next} warnings left.`);
          setTimeout(() => setWarning(''), 3000);
        }
        return next;
      });
    };
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }, []);

  const submitQuiz = async (forceBlank = false) => {
    clearInterval(timerRef.current);
    const finalAnswers = forceBlank ? {} : answers;
    const timeTaken = (quiz?.timeLimitSeconds || 0) - timeLeft;
    const { data } = await api.post(`/quizzes/${id}/submit`, { answers: finalAnswers, timeTaken });
    navigate(`/quizzes/result/${data.id}`);
  };

  if (!quiz) return <div className="py-24 text-center text-slate-500">Loading quiz...</div>;

  const q = questions[current];
  const minutes = Math.floor(timeLeft / 60).toString().padStart(2, '0');
  const seconds = (timeLeft % 60).toString().padStart(2, '0');
  const progress = questions.length ? ((current + 1) / questions.length) * 100 : 0;

  return (
    <div className="space-y-6">
      {warning && <div className="rounded-2xl bg-rose-500 px-4 py-3 text-sm font-semibold text-white">{warning}</div>}

      <section className="hero-panel p-6 md:p-8">
        <div className="grid gap-5 xl:grid-cols-[1fr_0.4fr]">
          <div>
            <span className="section-kicker">
              <i className="bi bi-stopwatch"></i>
              Live attempt
            </span>
            <h1 className="mt-4 text-3xl font-bold md:text-4xl">{quiz.title}</h1>
            <p className="mt-2 text-white/70">{quiz.topic} · {quiz.difficulty} difficulty · {questions.length} questions</p>
            <div className="mt-5 h-3 rounded-full bg-white/10">
              <div className="h-3 rounded-full bg-gradient-to-r from-amber-300 to-teal-300" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
            <div className={`rounded-[28px] border border-white/12 p-5 text-center ${timeLeft <= 60 ? 'bg-rose-500/20' : 'bg-white/8'}`}>
              <p className="text-xs uppercase tracking-[0.2em] text-white/55">Time left</p>
              <p className="mt-2 font-mono text-4xl font-bold">{minutes}:{seconds}</p>
            </div>
            <div className="rounded-[28px] border border-white/12 bg-white/8 p-5 text-center">
              <p className="text-xs uppercase tracking-[0.2em] text-white/55">Tab switches</p>
              <p className="mt-2 text-4xl font-bold">{tabSwitches}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[0.32fr_1fr]">
        <aside className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold">Navigator</h2>
            <span className="info-chip">{Object.keys(answers).length}/{questions.length}</span>
          </div>
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 xl:grid-cols-4">
            {questions.map((question, index) => (
              <button
                key={question.id}
                onClick={() => setCurrent(index)}
                className={`h-11 rounded-2xl text-sm font-bold transition-all ${answers[question.id] ? 'bg-teal-700 text-white' : index === current ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </aside>

        {q && (
          <section className="card-strong p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="surface-kicker">Question {current + 1} of {questions.length}</span>
              <span className="info-chip">{quiz.difficulty}</span>
            </div>
            <h2 className="mt-5 text-2xl font-bold leading-relaxed">{q.text}</h2>
            <div className="mt-6 space-y-3">
              {['A', 'B', 'C', 'D'].map((opt) => (
                <label
                  key={opt}
                  className={`flex cursor-pointer items-start gap-4 rounded-[24px] border p-4 transition-all ${answers[q.id] === opt ? 'border-teal-600 bg-teal-50' : 'border-slate-200 bg-white/70 hover:border-slate-300'}`}
                >
                  <input
                    type="radio"
                    name={`q${q.id}`}
                    checked={answers[q.id] === opt}
                    onChange={() => setAnswers((a) => ({ ...a, [q.id]: opt }))}
                    className="mt-1"
                  />
                  <div>
                    <div className="mb-1 text-sm font-bold text-slate-900">{opt}</div>
                    <div className="text-sm leading-6 text-slate-600">{q[`option${opt}`]}</div>
                  </div>
                </label>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap justify-between gap-3">
              <button onClick={() => setCurrent((c) => Math.max(0, c - 1))} disabled={current === 0} className="btn-secondary disabled:opacity-50">
                Previous
              </button>
              {current < questions.length - 1 ? (
                <button onClick={() => setCurrent((c) => c + 1)} className="btn-primary">Next Question</button>
              ) : (
                <button onClick={() => window.confirm('Submit quiz now?') && submitQuiz()} className="btn-primary">
                  Submit Quiz
                </button>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
