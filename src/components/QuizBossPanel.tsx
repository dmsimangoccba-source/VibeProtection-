import { useState } from 'react';
import { Award, CheckCircle2, XCircle } from 'lucide-react';
import type { Sector } from '../types/course';

interface QuizBossPanelProps {
  sector: Sector;
  alreadyPassed: boolean;
  onPassQuiz: (sectorId: Sector['id'], totalXp: number) => void;
}

export function QuizBossPanel({
  sector,
  alreadyPassed,
  onPassQuiz,
}: QuizBossPanelProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const totalQuestions = sector.quiz.length;
  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = sector.quiz.filter(
    (q) => selectedAnswers[q.id] === q.correctOptionId,
  ).length;
  const totalXp = sector.quiz.reduce((sum, q) => sum + q.xpReward, 0);
  const passed = submitted && correctCount >= totalQuestions - 1; // 2/3 or 3/3 passes

  const handleSubmit = () => {
    setSubmitted(true);
    if (correctCount >= totalQuestions - 1) {
      onPassQuiz(sector.id, totalXp);
    }
  };

  const handleRetry = () => {
    setSelectedAnswers({});
    setSubmitted(false);
  };

  return (
    <section className="rounded-xl border border-[#233040] bg-[#111720] p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-amber-400">Sector Challenge</p>
          <h3 className="mt-1 font-display text-xl font-semibold text-slate-100">
            Code Review Checkpoint: {sector.title}
          </h3>
          <p className="mt-1 text-sm text-slate-400">
            Answer at least {totalQuestions - 1} of {totalQuestions} real-world code scenarios to unlock the <strong className="text-slate-200">{sector.badgeName}</strong> badge.
          </p>
        </div>

        {(alreadyPassed || passed) && (
          <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-300">
            <Award className="h-4 w-4 text-emerald-400" />
            {sector.badgeName} unlocked
          </div>
        )}
      </div>

      <div className="space-y-6">
        {sector.quiz.map((q, qIdx) => {
          const picked = selectedAnswers[q.id];
          const isCorrect = picked === q.correctOptionId;

          return (
            <div
              key={q.id}
              className="border-t border-[#1E2A38] pt-5 first:border-t-0 first:pt-0 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                <span className="font-medium text-slate-200">
                  {qIdx + 1}. {q.scenarioTitle}
                </span>
                <span className="tabular-nums">+{q.xpReward} XP</span>
              </div>

              <pre className="overflow-x-auto rounded-lg border border-[#1E2A38] bg-[#0A0E13] p-3.5 font-mono text-xs text-slate-200 leading-relaxed">
                {q.codeSnippet}
              </pre>

              <p className="text-sm font-medium text-slate-100">{q.question}</p>

              <div className="grid gap-2 sm:grid-cols-3">
                {q.options.map((opt) => {
                  const isPicked = picked === opt.id;
                  const showCorrect = submitted && opt.id === q.correctOptionId;
                  const showWrong = submitted && isPicked && opt.id !== q.correctOptionId;

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={submitted}
                      onClick={() =>
                        setSelectedAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                      }
                      className={`rounded-lg border p-3.5 text-left transition-colors cursor-pointer disabled:cursor-default ${
                        showCorrect
                          ? 'border-emerald-500/60 bg-emerald-500/12 text-emerald-100'
                          : showWrong
                            ? 'border-red-500/60 bg-red-500/12 text-red-100'
                            : isPicked
                              ? 'border-sky-400/60 bg-sky-500/12 text-slate-100'
                              : 'border-[#233040] bg-[#0A0E13] text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <div className="text-xs font-semibold">{opt.label}</div>
                      <div className="mt-1 text-xs leading-relaxed text-slate-400">
                        {opt.detail}
                      </div>
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`flex items-start gap-2.5 rounded-lg border p-3 text-xs leading-relaxed ${
                    isCorrect
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                      : 'border-amber-500/35 bg-amber-500/10 text-amber-200'
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" />
                  )}
                  <span>{q.explanation}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#1E2A38] pt-5">
        <div className="text-sm text-slate-300 tabular-nums">
          {submitted
            ? `Score: ${correctCount} / ${totalQuestions} ${passed ? '— Checkpoint passed!' : '— Review feedback and try again.'}`
            : `${answeredCount} / ${totalQuestions} answered`}
        </div>

        <div className="flex items-center gap-3">
          {submitted && (
            <button
              type="button"
              onClick={handleRetry}
              className="rounded-lg border border-[#233040] bg-[#0A0E13] px-4 py-2 text-xs font-medium text-slate-200 hover:border-slate-500 cursor-pointer"
            >
              Retry Quiz
            </button>
          )}
          {!submitted && (
            <button
              type="button"
              disabled={answeredCount < totalQuestions}
              onClick={handleSubmit}
              className="rounded-lg bg-emerald-500 px-5 py-2 text-xs font-semibold text-[#062016] hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              Submit Answers
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
