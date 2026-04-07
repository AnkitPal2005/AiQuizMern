import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import ReactMarkdown from 'react-markdown';
import api from '../../lib/api.js';

const LANGUAGES = [
  { value: 'python', label: 'Python 3' }, { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' }, { value: 'cpp', label: 'C++ 17' },
  { value: 'c', label: 'C' }, { value: 'java', label: 'Java' },
  { value: 'csharp', label: 'C#' }, { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' }, { value: 'kotlin', label: 'Kotlin' },
  { value: 'swift', label: 'Swift' }, { value: 'ruby', label: 'Ruby' },
  { value: 'php', label: 'PHP' }, { value: 'scala', label: 'Scala' },
  { value: 'bash', label: 'Bash' }, { value: 'dart', label: 'Dart' },
];

const STARTER = {
  python: '# Write your solution here\n',
  javascript: '// Write your solution here\n',
  cpp: '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}',
  c: '#include <stdio.h>\n\nint main() {\n    \n    return 0;\n}',
  java: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        \n    }\n}',
  csharp: 'using System;\n\nclass Solution {\n    static void Main() {\n        \n    }\n}',
  go: 'package main\n\nimport "fmt"\n\nfunc main() {\n    \n}',
  rust: 'use std::io;\n\nfn main() {\n    \n}',
  kotlin: 'fun main() {\n    \n}',
  typescript: '// Write your solution here\n',
  swift: 'import Foundation\n\n// Write your solution here\n',
  ruby: '# Write your solution here\n',
  php: '<?php\n// Write your solution here\n',
  scala: 'object Solution {\n    def main(args: Array[String]): Unit = {\n        \n    }\n}',
  bash: '#!/bin/bash\n# Write your solution here\n',
  dart: 'void main() {\n    \n}',
};

export default function CodingSolve() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [problem, setProblem] = useState(null);
  const [code, setCode] = useState(STARTER.python);
  const [language, setLanguage] = useState('python');
  const [activeTab, setActiveTab] = useState('problem');
  const [outputTab, setOutputTab] = useState('output');
  const [results, setResults] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [hint, setHint] = useState('');
  const [review, setReview] = useState('');
  const [chatMsgs, setChatMsgs] = useState([{ role: 'ai', text: "I'm your AI tutor. Ask for hints, strategy, or debugging help." }]);
  const [chatInput, setChatInput] = useState('');
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [loading, setLoading] = useState({ run: false, submit: false, hint: false, review: false, chat: false });
  const [discussionInput, setDiscussionInput] = useState('');
  const tabSwitchRef = useRef(0);
  const MAX_SWITCHES = 5;

  useEffect(() => {
    api.get(`/coding/${id}`).then((r) => setProblem(r.data));
  }, [id]);

  useEffect(() => {
    const handler = () => {
      if (document.hidden) {
        tabSwitchRef.current++;
        if (tabSwitchRef.current >= MAX_SWITCHES) {
          api.post(`/coding/${id}/submit`, { code: '', language }).then((r) => navigate(`/coding/result/${r.data.id}`));
        }
      }
    };
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }, [id, language, navigate]);

  const handleLangChange = (lang) => {
    setLanguage(lang);
    if (!code.trim() || window.confirm(`Replace code with ${lang} starter template?`)) {
      setCode(STARTER[lang] || '// Write your solution here\n');
    }
  };

  const runCode = async () => {
    setLoading((l) => ({ ...l, run: true }));
    try {
      const { data } = await api.post(`/coding/${id}/run`, { code, language });
      setResults(data);
      setOutputTab('output');
    } finally {
      setLoading((l) => ({ ...l, run: false }));
    }
  };

  const submitCode = async () => {
    setLoading((l) => ({ ...l, submit: true }));
    try {
      const { data } = await api.post(`/coding/${id}/submit`, { code, language });
      setSubmitResult(data);
      sessionStorage.setItem(`coding_result_${data.id}`, JSON.stringify({ ...data, problem }));
      setOutputTab('output');
      if (data.status === 'Accepted') navigate(`/coding/result/${data.id}`);
    } finally {
      setLoading((l) => ({ ...l, submit: false }));
    }
  };

  const getHint = async (level) => {
    setLoading((l) => ({ ...l, hint: true }));
    try {
      const { data } = await api.post(`/coding/${id}/hint`, { code, language, hintLevel: level });
      setHint(data.hint);
      setActiveTab('hints');
    } finally {
      setLoading((l) => ({ ...l, hint: false }));
    }
  };

  const getReview = async () => {
    setLoading((l) => ({ ...l, review: true }));
    try {
      const { data } = await api.post(`/coding/${id}/review`, { code, language });
      setReview(data.review);
      setOutputTab('review');
    } finally {
      setLoading((l) => ({ ...l, review: false }));
    }
  };

  const sendChat = async () => {
    if (!chatInput.trim()) return;
    const question = chatInput;
    setChatInput('');
    setChatMsgs((m) => [...m, { role: 'user', text: question }, { role: 'ai', text: 'Thinking...' }]);
    setLoading((l) => ({ ...l, chat: true }));
    try {
      const { data } = await api.post(`/coding/${id}/doubt`, { question });
      setChatMsgs((m) => [...m.slice(0, -1), { role: 'ai', text: data.answer }]);
    } finally {
      setLoading((l) => ({ ...l, chat: false }));
    }
  };

  const toggleBookmark = async () => {
    const { data } = await api.post(`/coding/${id}/bookmark`);
    setIsBookmarked(data.bookmarked);
  };

  const postDiscussion = async () => {
    if (!discussionInput.trim()) return;
    await api.post(`/coding/${id}/discussions`, { content: discussionInput });
    setDiscussionInput('');
  };

  if (!problem) return <div className="py-24 text-center text-slate-500">Loading problem...</div>;

  const diffClass = { Easy: 'badge-easy', Medium: 'badge-medium', Hard: 'badge-hard' }[problem.difficulty];
  const renderedResults = results || submitResult?.results || [];

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.2fr]">
      <section className="card overflow-hidden">
        <div className="hero-panel rounded-none p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="section-kicker !bg-white/8">Coding solve</span>
              <h1 className="mt-3 text-3xl font-bold">{problem.title}</h1>
            </div>
            <div className="flex items-center gap-2">
              <span className={diffClass}>{problem.difficulty}</span>
              <button onClick={toggleBookmark} className="rounded-2xl border border-white/12 bg-white/8 px-3 py-2 text-white">
                <i className={`bi ${isBookmarked ? 'bi-bookmark-fill' : 'bi-bookmark'}`}></i>
              </button>
            </div>
          </div>
        </div>

        <div className="border-b border-slate-100 px-4 py-3">
          <div className="flex flex-wrap gap-2">
            {['problem', 'hints', 'discuss', 'chat'].map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)} className={`rounded-full px-4 py-2 text-sm font-semibold ${activeTab === tab ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}>
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-[720px] overflow-y-auto p-5">
          {activeTab === 'problem' && (
            <div className="space-y-5">
              <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">{problem.description}</p>
              {problem.constraints && <Block title="Constraints" content={problem.constraints} />}
              {problem.sampleInput && <Block title="Sample Input" content={problem.sampleInput} monospace />}
              {problem.sampleOutput && <Block title="Sample Output" content={problem.sampleOutput} monospace />}
              {problem.testCases?.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-lg font-bold">Visible test cases</h3>
                  {problem.testCases.map((testCase, index) => (
                    <div key={testCase.id} className="rounded-[22px] border border-slate-200 bg-slate-50/80 p-4">
                      <p className="text-sm font-semibold">Case {index + 1}</p>
                      <div className="mt-3 grid gap-3 md:grid-cols-2">
                        <Block title="Input" content={testCase.input} monospace compact />
                        <Block title="Expected" content={testCase.expectedOutput} monospace compact />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'hints' && (
            <div>
              <div className="mb-4 flex flex-wrap gap-2">
                {[1, 2, 3].map((level) => (
                  <button key={level} onClick={() => getHint(level)} disabled={loading.hint} className="btn-secondary">
                    {loading.hint ? 'Loading...' : `Hint ${level}`}
                  </button>
                ))}
              </div>
              {hint ? <div className="rounded-[24px] bg-amber-50 p-4 text-sm leading-7 text-amber-900">{hint}</div> : <p className="text-sm text-slate-500">Choose a hint level based on how much guidance you want.</p>}
            </div>
          )}

          {activeTab === 'discuss' && (
            <div className="space-y-4">
              <textarea className="input min-h-[140px]" value={discussionInput} onChange={(e) => setDiscussionInput(e.target.value)} placeholder="Share your approach, edge case, or clarification." />
              <button className="btn-primary" onClick={postDiscussion}>Post Comment</button>
            </div>
          )}

          {activeTab === 'chat' && (
            <div className="space-y-4">
              <div className="max-h-[420px] space-y-3 overflow-y-auto">
                {chatMsgs.map((msg, index) => (
                  <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : ''}`}>
                    <div className={`max-w-[88%] rounded-[22px] px-4 py-3 text-sm leading-6 ${msg.role === 'user' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input className="input flex-1" value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendChat()} placeholder="Ask about strategy, debugging, or edge cases..." />
                <button className="btn-primary" onClick={sendChat} disabled={loading.chat}>Send</button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div className="card p-4">
          <div className="flex flex-wrap items-center gap-3">
            <select className="input max-w-[220px]" value={language} onChange={(e) => handleLangChange(e.target.value)}>
              {LANGUAGES.map((lang) => (
                <option key={lang.value} value={lang.value}>{lang.label}</option>
              ))}
            </select>
            <div className="ml-auto flex flex-wrap gap-2">
              <button onClick={runCode} disabled={loading.run} className="btn-secondary">{loading.run ? 'Running...' : 'Run Code'}</button>
              <button onClick={getReview} disabled={loading.review} className="btn-secondary">{loading.review ? 'Reviewing...' : 'AI Review'}</button>
              <button onClick={submitCode} disabled={loading.submit} className="btn-primary">{loading.submit ? 'Submitting...' : 'Submit'}</button>
            </div>
          </div>
        </div>

        <div className="card overflow-hidden">
          <Editor height="460px" language={language === 'csharp' ? 'csharp' : language} value={code} onChange={(value) => setCode(value || '')} theme="vs-dark" options={{ fontSize: 14, minimap: { enabled: false }, scrollBeyondLastLine: false, padding: { top: 12 } }} />
        </div>

        <div className="card overflow-hidden">
          <div className="border-b border-slate-100 px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              {['output', 'review'].map((tab) => (
                <button key={tab} onClick={() => setOutputTab(tab)} className={`rounded-full px-4 py-2 text-sm font-semibold ${outputTab === tab ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  {tab}
                </button>
              ))}
              {submitResult && <span className={`ml-auto rounded-full px-3 py-1 text-xs font-semibold ${submitResult.status === 'Accepted' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{submitResult.status}</span>}
            </div>
          </div>
          <div className="min-h-[240px] p-4">
            {outputTab === 'output' ? (
              renderedResults.length === 0 ? (
                <p className="text-sm text-slate-500">Run or submit the code to inspect outputs and test case status.</p>
              ) : (
                <div className="space-y-3">
                  {renderedResults.map((result, index) => (
                    <div key={index} className={`rounded-[22px] border p-4 ${result.passed ? 'border-emerald-200 bg-emerald-50' : 'border-rose-200 bg-rose-50'}`}>
                      <div className="flex items-center justify-between">
                        <p className="font-semibold">Test {index + 1}</p>
                        <span className={`text-sm font-semibold ${result.passed ? 'text-emerald-700' : 'text-rose-700'}`}>{result.passed ? 'Pass' : 'Fail'}</span>
                      </div>
                      {result.actualOutput !== null && <p className="mt-2 text-sm text-slate-600">Output: <code>{result.actualOutput || '(empty)'}</code></p>}
                      {result.errorMessage && <p className="mt-2 text-sm text-rose-700">{result.errorMessage}</p>}
                    </div>
                  ))}
                </div>
              )
            ) : (
              <div className="prose prose-sm max-w-none">
                {review ? <ReactMarkdown>{review}</ReactMarkdown> : <p className="text-sm text-slate-500">Use AI Review to get feedback on complexity, code quality, and edge cases.</p>}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function Block({ title, content, monospace = false, compact = false }) {
  return (
    <div className={`rounded-[20px] bg-white p-4 ${compact ? '' : 'border border-slate-200'}`}>
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{title}</p>
      <pre className={`${monospace ? 'font-mono text-xs' : 'text-sm'} whitespace-pre-wrap text-slate-700`}>{content}</pre>
    </div>
  );
}
