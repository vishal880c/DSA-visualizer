import React, { useState } from 'react';
import {
  Bot,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  MessageSquarePlus,
  MessagesSquare,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { Dsa5000Detail, Dsa5000DiscussionPost } from '../../types/dsa5000';

interface AiDiscussResponse {
  title?: string;
  simpleExplanation?: string;
  complexityBreakdown?: string;
  javaExplanation?: string;
  pythonExplanation?: string;
  error?: string;
}

interface Dsa5000DiscussPanelProps {
  detail: Dsa5000Detail;
  userDiscussions: Dsa5000DiscussionPost[];
  onAddDiscussion: (post: Omit<Dsa5000DiscussionPost, 'id' | 'createdAt'>) => void;
  onDeleteDiscussion: (postId: string) => void;
  preferredLang: 'java' | 'cpp' | 'python' | 'js';
}

const APPROACH_TAGS = ['Optimal Approach', 'Alternative Idea', 'Edge Case', 'Complexity Question', 'Dry Run Note'];

const QUICK_AI_PROMPTS = [
  'Walk through the optimal intuition step by step.',
  'Why does brute force fail on large constraints?',
  'What tricky edge cases do interviewers test here?',
  'Explain space optimization or alternative ways to solve this.',
];

export const Dsa5000DiscussPanel: React.FC<Dsa5000DiscussPanelProps> = ({
  detail,
  userDiscussions,
  onAddDiscussion,
  onDeleteDiscussion,
  preferredLang,
}) => {
  const { summary } = detail;
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [approachTag, setApproachTag] = useState(APPROACH_TAGS[0]);
  const [openFollowUps, setOpenFollowUps] = useState<Record<number, boolean>>({ 0: true });

  // AI Tutor discussion state
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiDiscussResponse | null>(null);

  const allDiscussions = [...userDiscussions, ...detail.starterDiscussions];

  const handleSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedBody = body.trim();
    if (!trimmedBody) return;
    onAddDiscussion({
      author: 'You',
      role: 'Learner',
      title: title.trim() || `${approachTag} · Q#${summary.number}`,
      body: trimmedBody,
      approachTag,
    });
    setTitle('');
    setBody('');
  };

  const handleAskAi = async (customPrompt?: string) => {
    const prompt = (customPrompt ?? aiQuestion).trim();
    if (!prompt || aiLoading) return;
    if (customPrompt) setAiQuestion(customPrompt);
    setAiLoading(true);
    setAiError(null);

    try {
      const resp = await fetch('/api/ai/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'custom',
          module: `DSA 5000 · ${summary.category}`,
          operation: `#${summary.number} ${summary.title}`,
          stepDescription: `${detail.description.slice(0, 320)} | Answer: ${detail.answerSummary.slice(0, 140)}`,
          dataState: `Pattern: ${summary.pattern} | Time: ${summary.timeComplexity} | Space: ${summary.spaceComplexity}`,
          preferredLanguage: preferredLang === 'python' ? 'python' : 'java',
          question: prompt.slice(0, 480),
        }),
      });
      const text = await resp.text();
      const parsed = text ? (JSON.parse(text) as AiDiscussResponse) : {};
      if (!resp.ok) {
        setAiError(parsed.error || `Unable to generate discussion reply (${resp.status}).`);
      } else {
        setAiResult(parsed);
      }
    } catch {
      setAiError('Network error while contacting solution discussion assistant.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Answer Executive Summary */}
      <section className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
            <Lightbulb className="w-4 h-4" />
            Verified Answer &amp; Core Strategy
          </span>
          <span className="text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
            {summary.timeComplexity.split('—')[0].trim()} · {summary.spaceComplexity.split('—')[0].trim()}
          </span>
        </div>
        <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
          {detail.answerSummary}
        </p>
      </section>

      {/* Interactive AI Solution Discussion */}
      <section className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Discuss This Solution with AI Mentor
            </h3>
          </div>
          <span className="text-[11px] font-medium text-cyan-700 dark:text-cyan-300">
            Interactive Q&amp;A
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {QUICK_AI_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => void handleAskAi(q)}
              disabled={aiLoading}
              className="min-h-[34px] text-left px-2.5 py-1.5 rounded-lg text-xs border border-cyan-500/30 bg-white dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 hover:border-cyan-500 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={aiQuestion}
            onChange={(e) => setAiQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void handleAskAi();
              }
            }}
            placeholder="Ask about an edge case, alternative approach, or dry run step..."
            className="flex-1 min-h-[42px] px-3 py-2 rounded-lg text-base sm:text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
          />
          <button
            type="button"
            onClick={() => void handleAskAi()}
            disabled={aiLoading || !aiQuestion.trim()}
            className="min-h-[42px] px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white inline-flex items-center justify-center gap-1.5 disabled:opacity-50 shrink-0 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {aiLoading ? 'Discussing...' : 'Discuss Solution'}
          </button>
        </div>

        {aiError && (
          <p className="text-xs text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
            {aiError}
          </p>
        )}

        {aiResult && (
          <div className="anim-scale-in rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#070b1a] p-3.5 space-y-2.5 text-xs">
            {aiResult.title && (
              <p className="font-bold text-slate-900 dark:text-white">{aiResult.title}</p>
            )}
            {aiResult.simpleExplanation && (
              <p className="text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                {aiResult.simpleExplanation}
              </p>
            )}
            {aiResult.complexityBreakdown && (
              <div className="rounded-lg bg-slate-100 dark:bg-slate-900 px-3 py-2 text-slate-700 dark:text-slate-300 font-mono text-[11px]">
                {aiResult.complexityBreakdown}
              </div>
            )}
            {(aiResult.javaExplanation || aiResult.pythonExplanation) && (
              <div className="pt-1 border-t border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 whitespace-pre-line">
                {preferredLang === 'python'
                  ? aiResult.pythonExplanation || aiResult.javaExplanation
                  : aiResult.javaExplanation || aiResult.pythonExplanation}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Step-by-Step Dry Run Table */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#070b1a] p-4 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Step-by-Step Dry Run Trace
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-3 font-semibold whitespace-nowrap">Step</th>
                <th className="py-2 pr-3 font-semibold">State</th>
                <th className="py-2 font-semibold">Action / Reasoning</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {detail.dryRunTrace.map((row) => (
                <tr key={row.step}>
                  <td className="py-2.5 pr-3 font-mono font-semibold text-cyan-600 dark:text-cyan-400 tabular-nums whitespace-nowrap">
                    #{row.step}
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-slate-800 dark:text-slate-200">
                    {row.state}
                  </td>
                  <td className="py-2.5 text-slate-600 dark:text-slate-300">{row.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Approaches Comparison Table */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#070b1a] p-4 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Approach Trade-Off Comparison
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-3 font-semibold">Approach</th>
                <th className="py-2 pr-3 font-semibold whitespace-nowrap">Time</th>
                <th className="py-2 pr-3 font-semibold whitespace-nowrap">Space</th>
                <th className="py-2 font-semibold">Trade-Off</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {detail.approachesComparison.map((item) => (
                <tr key={item.name}>
                  <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">
                    {item.name}
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-emerald-700 dark:text-emerald-300 tabular-nums whitespace-nowrap">
                    {item.time}
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-sky-700 dark:text-sky-300 tabular-nums whitespace-nowrap">
                    {item.space}
                  </td>
                  <td className="py-2.5 text-slate-600 dark:text-slate-300">{item.tradeoff}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interviewer Follow-up Q&As */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#070b1a] p-4 space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Interviewer Follow-Up Discussion
        </h3>
        <div className="space-y-2">
          {detail.interviewerFollowUps.map((item, idx) => {
            const isOpen = Boolean(openFollowUps[idx]);
            return (
              <div
                key={item.question}
                className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFollowUps((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                  className="w-full min-h-[42px] px-3 py-2.5 text-left flex items-center justify-between gap-2 bg-slate-50/80 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
                >
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                    Q{idx + 1}. {item.question}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="anim-fade-up px-3 py-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-white dark:bg-[#070b1a]">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Community & Personal Solution Discussion Board */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#070b1a] p-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MessagesSquare className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Solution Discussion Thread ({allDiscussions.length})
            </h3>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Share intuition, alternate code, or tricky edge cases
          </span>
        </div>

        <form onSubmit={handleSubmitPost} className="space-y-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Discussion headline (optional)"
              className="flex-1 min-h-[40px] px-3 py-1.5 rounded-lg text-base sm:text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
            />
            <select
              value={approachTag}
              onChange={(e) => setApproachTag(e.target.value)}
              className="min-h-[40px] px-3 py-1.5 rounded-lg text-base sm:text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
            >
              {APPROACH_TAGS.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          </div>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
            placeholder="Write your solution explanation, alternative logic, or question to discuss..."
            className="w-full px-3 py-2 rounded-lg text-base sm:text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!body.trim()}
              className="min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white inline-flex items-center gap-1.5 disabled:opacity-50 transition-colors"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" />
              Post Discussion
              <Send className="w-3 h-3" />
            </button>
          </div>
        </form>

        <div className="space-y-2.5">
          {allDiscussions.map((post, idx) => {
            const isOwned = post.author === 'You';
            return (
              <article
                key={post.id}
                style={{ '--stagger': idx } as React.CSSProperties}
                className="anim-stagger rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 p-3.5 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {post.title}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25">
                        {post.approachTag}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {post.author} · {post.role} · {post.createdAt}
                    </p>
                  </div>
                  {isOwned && (
                    <button
                      type="button"
                      onClick={() => onDeleteDiscussion(post.id)}
                      aria-label="Delete discussion note"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                  {post.body}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
