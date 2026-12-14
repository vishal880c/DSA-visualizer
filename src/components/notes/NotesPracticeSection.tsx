import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Award,
  Code2,
} from 'lucide-react';
import type { NoteTopic } from '../../types/notes';

interface NotesPracticeSectionProps {
  topic: NoteTopic;
  savedScore?: { answered: number; correct: number };
  onSaveMcqScore: (topicId: string, answered: number, correct: number) => void;
}

export const NotesPracticeSection: React.FC<NotesPracticeSectionProps> = ({
  topic,
  savedScore,
  onSaveMcqScore,
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [openConceptual, setOpenConceptual] = useState<Record<string, boolean>>({});
  const [openCoding, setOpenCoding] = useState<Record<string, boolean>>({});
  const [codeLang, setCodeLang] = useState<'java' | 'python'>('java');

  useEffect(() => {
    setSelectedAnswers({});
    setOpenConceptual({});
    setOpenCoding({});
  }, [topic.id]);

  const handleChooseOption = (qId: string, optIdx: number) => {
    if (selectedAnswers[qId] !== undefined) return;
    const updated = { ...selectedAnswers, [qId]: optIdx };
    setSelectedAnswers(updated);

    const totalAnswered = Object.keys(updated).length;
    const totalCorrect = topic.practice.mcqs.reduce(
      (acc, q) => acc + (updated[q.id] === q.correctIndex ? 1 : 0),
      0,
    );
    onSaveMcqScore(topic.id, totalAnswered, totalCorrect);
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
  };

  const currentAnswered = Object.keys(selectedAnswers).length;
  const currentCorrect = topic.practice.mcqs.reduce(
    (acc, q) => acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0),
    0,
  );

  return (
    <section id="section-practice" className="space-y-8 pt-6 border-t border-slate-200 dark:border-slate-800/90">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
            Practice &amp; Revision
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Test your understanding with 5 MCQs, 3 conceptual checks, and 2 coding problems.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="inline-flex items-center gap-1.5 font-mono tabular-nums text-cyan-600 dark:text-cyan-400">
            <Award className="w-4 h-4" />
            {currentAnswered > 0
              ? `Score: ${currentCorrect}/${topic.practice.mcqs.length}`
              : savedScore && savedScore.answered > 0
                ? `Best Attempt: ${savedScore.correct}/${topic.practice.mcqs.length}`
                : `0/${topic.practice.mcqs.length} answered`}
          </div>
          {currentAnswered > 0 && (
            <button
              type="button"
              onClick={handleResetQuiz}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Quiz
            </button>
          )}
        </div>
      </div>

      {/* 5 MCQs */}
      <div className="space-y-4">
        <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
          1. Multiple Choice Questions (5)
        </h3>
        <div className="space-y-4">
          {topic.practice.mcqs.map((q, qIdx) => {
            const chosen = selectedAnswers[q.id];
            const answered = chosen !== undefined;
            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24]/90 p-4 space-y-3"
              >
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                  {qIdx + 1}. {q.question}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isCorrect = optIdx === q.correctIndex;
                    const isSelected = chosen === optIdx;
                    let cls =
                      'border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:border-cyan-500/60';
                    if (answered) {
                      if (isCorrect) {
                        cls = 'border-emerald-500/70 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300';
                      } else if (isSelected) {
                        cls = 'border-rose-500/70 bg-rose-500/12 text-rose-700 dark:text-rose-300';
                      } else {
                        cls = 'border-slate-200 dark:border-slate-800 opacity-55 text-slate-500 dark:text-slate-400';
                      }
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={answered}
                        onClick={() => handleChooseOption(q.id, optIdx)}
                        className={`text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors flex items-center justify-between gap-2 ${cls}`}
                      >
                        <span>{opt}</span>
                        {answered && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                        {answered && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                {answered && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 pt-1 leading-relaxed">
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">Explanation: </span>
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 3 Conceptual Questions */}
      <div className="space-y-3">
        <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
          2. Conceptual Questions (3)
        </h3>
        <div className="space-y-2.5">
          {topic.practice.conceptual.map((c, idx) => {
            const open = Boolean(openConceptual[c.id]);
            return (
              <div
                key={c.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24]/90 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenConceptual((p) => ({ ...p, [c.id]: !p[c.id] }))}
                  className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors"
                >
                  <span>
                    Q{idx + 1}. {c.question}
                  </span>
                  {open ? <ChevronUp className="w-4 h-4 shrink-0 text-cyan-400" /> : <ChevronDown className="w-4 h-4 shrink-0 text-slate-400" />}
                </button>
                {open && (
                  <div className="px-4 pb-3.5 pt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/80">
                    {c.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 2 Coding Practice Problems */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
            3. Coding Practice Problems (2)
          </h3>
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-100 dark:bg-slate-900 text-xs">
            <button
              type="button"
              onClick={() => setCodeLang('java')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                codeLang === 'java' ? 'bg-cyan-600 text-white' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Java
            </button>
            <button
              type="button"
              onClick={() => setCodeLang('python')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                codeLang === 'python' ? 'bg-cyan-600 text-white' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Python
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {topic.practice.coding.map((prob, idx) => {
            const open = Boolean(openCoding[prob.id]);
            return (
              <div
                key={prob.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24]/90 p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Problem {idx + 1}: {prob.title}
                  </h4>
                  <span className="text-xs font-mono text-purple-600 dark:text-purple-400">
                    {prob.complexity}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {prob.prompt}
                </p>
                <button
                  type="button"
                  onClick={() => setOpenCoding((p) => ({ ...p, [prob.id]: !p[prob.id] }))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 text-xs font-medium transition-colors"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  {open ? 'Hide Approach & Solution' : 'Reveal Approach & Solution'}
                </button>

                {open && (
                  <div className="space-y-2.5 pt-2">
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      <span className="font-semibold text-cyan-600 dark:text-cyan-400">Approach: </span>
                      {prob.approach}
                    </p>
                    <pre className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-200 p-3 overflow-x-auto text-xs font-mono leading-relaxed">
                      <code>{codeLang === 'java' ? prob.solutionJava : prob.solutionPython}</code>
                    </pre>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Revision Summary */}
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-950/15 p-5 space-y-2.5">
        <h3 className="font-display font-semibold text-base text-emerald-700 dark:text-emerald-300">
          Quick Revision Summary
        </h3>
        <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 list-disc pl-5 leading-relaxed">
          {topic.practice.revisionSummary.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
};
