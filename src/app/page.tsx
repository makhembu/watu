'use client';

import { useState } from 'react';

interface AnalysisResult {
  score: number;
  summary: string;
  strengths: string[];
  gaps: string[];
  recommendations: string[];
  fit: 'strong' | 'moderate' | 'weak';
  keyQuestions: string[];
}

export default function Home() {
  const [jobDesc, setJobDesc] = useState('');
  const [cv, setCV] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleAnalyze() {
    if (!jobDesc.trim() || !cv.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobDescription: jobDesc, cv }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Analysis failed');
      }
      const data = await res.json();
      setResult(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <header className="mb-12 text-center">
        <h1 className="text-4xl font-bold tracking-tight mb-2">Watu</h1>
        <p className="text-zinc-400 text-lg">
          AI-powered CV screening. Paste a job description and a CV to analyze fit.
        </p>
      </header>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Job Description
          </label>
          <textarea
            className="w-full h-64 bg-zinc-900 border border-zinc-800 rounded-lg p-4 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 resize-none"
            placeholder="Paste the job description here..."
            value={jobDesc}
            onChange={(e) => setJobDesc(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            CV / Resume
          </label>
          <textarea
            className="w-full h-64 bg-zinc-900 border border-zinc-800 rounded-lg p-4 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 resize-none"
            placeholder="Paste the candidate's CV here..."
            value={cv}
            onChange={(e) => setCV(e.target.value)}
          />
        </div>
      </div>

      <div className="text-center mb-12">
        <button
          onClick={handleAnalyze}
          disabled={loading || !jobDesc.trim() || !cv.trim()}
          className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white rounded-lg font-medium transition-colors"
        >
          {loading ? 'Analyzing...' : 'Analyze Match'}
        </button>
      </div>

      {error && (
        <div className="mb-8 p-4 bg-red-900/50 border border-red-800 rounded-lg text-red-300 text-sm">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Fit Score</h2>
              <span className={`text-3xl font-bold ${
                result.fit === 'strong' ? 'text-emerald-400' :
                result.fit === 'moderate' ? 'text-yellow-400' : 'text-red-400'
              }`}>
                {result.score}/10
              </span>
            </div>
            <div className="w-full bg-zinc-800 rounded-full h-2 mb-4">
              <div
                className={`h-2 rounded-full transition-all ${
                  result.fit === 'strong' ? 'bg-emerald-500' :
                  result.fit === 'moderate' ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                style={{ width: `${result.score * 10}%` }}
              />
            </div>
            <p className="text-zinc-300">{result.summary}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-emerald-400 mb-3">Strengths</h3>
              <ul className="space-y-2">
                {result.strengths.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-zinc-300">
                    <span className="text-emerald-500 mt-0.5">+</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-yellow-400 mb-3">Gaps</h3>
              <ul className="space-y-2">
                {result.gaps.map((g, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-zinc-300">
                    <span className="text-yellow-500 mt-0.5">-</span>
                    {g}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-3">Recommendations</h3>
            <ul className="space-y-2">
              {result.recommendations.map((r, i) => (
                <li key={i} className="text-sm text-zinc-300 flex items-start gap-2">
                  <span className="text-emerald-500 mt-0.5">→</span>
                  {r}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-3">Key Interview Questions</h3>
            <ul className="space-y-2">
              {result.keyQuestions.map((q, i) => (
                <li key={i} className="text-sm text-zinc-300 flex items-start gap-2">
                  <span className="text-zinc-500 mt-0.5">?</span>
                  {q}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <footer className="mt-16 text-center text-zinc-600 text-sm">
        Watu — AI CV Screening Tool. Data is not stored. Analysis is for reference only.
      </footer>
    </div>
  );
}
