import React, { useState, useEffect, useCallback } from 'react';
import {
  GraduationCap,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Download,
  Printer,
  FileText,
  Trophy,
  Eye,
  EyeOff,
} from 'lucide-react';
import { saveAs } from 'file-saver';
import { NotionPageHeader } from '../NotionLayout/NotionPageHeader';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  QuizSubject,
  GradeBand,
  QuizQuestion,
  generateQuizSet,
} from '../../data/elementaryQuizData';

const SUBJECTS: { id: QuizSubject; icon: string; nameKo: string; nameEn: string }[] = [
  { id: 'math', icon: '➕', nameKo: '수학 (연산)', nameEn: 'Math (Arithmetic)' },
  { id: 'korean', icon: '📖', nameKo: '국어', nameEn: 'Korean' },
  { id: 'english', icon: '🔤', nameKo: '영어', nameEn: 'English' },
  { id: 'social', icon: '🌍', nameKo: '사회', nameEn: 'Social Studies' },
  { id: 'science', icon: '🔬', nameKo: '과학', nameEn: 'Science' },
];

export const ElementaryQuizView: React.FC = () => {
  const { lang } = useLanguage();
  const isEn = lang === 'en';
  const L = (ko: string, en: string) => (isEn ? en : ko);

  const [subject, setSubject] = useState<QuizSubject>('math');
  const [grade, setGrade] = useState<GradeBand>('1-2');
  const [count, setCount] = useState<number>(8);
  const [mode, setMode] = useState<'solve' | 'sheet'>('solve');

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [showSheetAnswers, setShowSheetAnswers] = useState<boolean>(false);

  const buildNewSet = useCallback(() => {
    const next = generateQuizSet(subject, grade, count);
    setQuestions(next);
    setUserAnswers({});
    setSubmitted(false);
  }, [subject, grade, count]);

  useEffect(() => {
    buildNewSet();
  }, [buildNewSet]);

  const currentSubjectMeta = SUBJECTS.find((s) => s.id === subject) || SUBJECTS[0];

  const correctCount = questions.filter((q) => userAnswers[q.id] === q.answer).length;

  const buildWorksheetHtml = () => {
    const itemsHtml = questions
      .map(
        (q, i) => `
      <div style="margin-bottom:18px;padding:12px 14px;border:1px solid #e5e7eb;border-radius:10px;page-break-inside:avoid;">
        <div style="font-weight:700;font-size:14px;margin-bottom:8px;">${i + 1}. ${q.question}</div>
        ${
          q.choices
            ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:13px;">${q.choices
                .map((c, ci) => `<div>①②③④⑤"[${ci}] ? "" : ""} (${ci + 1}) ${c}</div>`)
                .join('')}</div>`
            : `<div style="height:26px;border-bottom:1px dashed #9ca3af;"></div>`
        }
      </div>`
      )
      .join('');

    const answersHtml = questions
      .map(
        (q, i) =>
          `<li style="margin-bottom:6px;font-size:13px;"><strong>${i + 1}번:</strong> ${q.answer} <span style="color:#6b7280;">(${q.explanation})</span></li>`
      )
      .join('');

    return `<!doctype html>
<html lang="ko">
<head><meta charset="utf-8"><title>AllDesk 초등 ${currentSubjectMeta.nameKo} 문제지</title></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:760px;margin:32px auto;padding:0 20px;color:#111827;">
  <div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #111827;padding-bottom:10px;margin-bottom:20px;">
    <div>
      <div style="font-size:11px;color:#6b7280;">AllDesk 초등 학습 문제 출제기</div>
      <h1 style="margin:4px 0 0 0;font-size:20px;">${currentSubjectMeta.icon} ${currentSubjectMeta.nameKo} (${grade}학년) 단원 평가</h1>
    </div>
    <div style="font-size:12px;">이름: ______________ &nbsp; 점수: _____ / 100</div>
  </div>
  ${itemsHtml}
  <div style="margin-top:36px;padding-top:16px;border-top:2px dashed #d1d5db;page-break-before:always;">
    <h2 style="font-size:16px;margin-bottom:10px;">✅ 정답 및 해설</h2>
    <ol style="padding-left:18px;margin:0;">${answersHtml}</ol>
  </div>
</body>
</html>`;
  };

  const handleDownloadHtml = () => {
    const html = buildWorksheetHtml().replace(/①②③④⑤"\[\d+\] \? "" : ""\} /g, '');
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    saveAs(blob, `AllDesk_${subject}_${grade}.html`);
  };

  const handleDownloadTxt = () => {
    const lines = [
      `[AllDesk 초등 ${currentSubjectMeta.nameKo} (${grade}학년) 문제지]`,
      '',
      ...questions.flatMap((q, i) => [
        `${i + 1}. ${q.question}`,
        ...(q.choices ? q.choices.map((c, ci) => `   (${ci + 1}) ${c}`) : ['   답: _________']),
        '',
      ]),
      '==============================',
      '[정답 및 해설]',
      ...questions.map((q, i) => `${i + 1}번: ${q.answer} — ${q.explanation}`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    saveAs(blob, `AllDesk_${subject}_${grade}.txt`);
  };

  return (
    <div className="space-y-6 pb-20">
      <NotionPageHeader
        icon="📝"
        title={L('초등 과목별 문제 출제기', 'Elementary Quiz & Worksheet Maker')}
        description={L(
          '수학 기초 연산(무한 랜덤 출제)과 국어·영어·사회·과학 핵심 문제은행으로 온라인으로 바로 풀거나 인쇄용 시험지를 내려받으세요.',
          'Generate unlimited elementary math drills plus Korean, English, Social Studies, and Science quizzes — solve online or export printable worksheets.'
        )}
        tags={[
          { label: L('수학 무한 연산 생성', 'Unlimited Math Drills') },
          { label: L('5대 과목 문제은행', '5 Core Subjects') },
          { label: L('즉시 채점 · 시험지 저장', 'Auto Grading & Print Export') },
        ]}
      />

      {/* Controls Card */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#1f1f1f] border border-[#e9e9e7] dark:border-[#2f2f2f] shadow-xs space-y-4">
        {/* Subject Pills */}
        <div className="flex flex-wrap gap-2">
          {SUBJECTS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSubject(s.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                subject === s.id
                  ? 'bg-black dark:bg-white text-white dark:text-black border-transparent shadow-xs'
                  : 'bg-[#f7f6f3] dark:bg-[#282828] text-[#787774] border-[#e9e9e7] dark:border-[#333] hover:text-black dark:hover:text-white'
              }`}
            >
              <span>{s.icon}</span>
              <span>{L(s.nameKo, s.nameEn)}</span>
            </button>
          ))}
        </div>

        {/* Grade, Count, Mode, Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#f0f0ee] dark:border-[#2a2a2a]">
          <div className="flex flex-wrap items-center gap-2">
            {/* Grade Band */}
            <div className="flex items-center gap-1 bg-[#f7f6f3] dark:bg-[#282828] p-1 rounded-xl border border-[#e9e9e7] dark:border-[#333]">
              {(['1-2', '3-4', '5-6'] as GradeBand[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGrade(g)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                    grade === g
                      ? 'bg-white dark:bg-[#191919] text-[#37352f] dark:text-white shadow-2xs'
                      : 'text-[#787774]'
                  }`}
                >
                  {g}{L('학년', ' Gr')}
                </button>
              ))}
            </div>

            {/* Count */}
            <div className="flex items-center gap-1 bg-[#f7f6f3] dark:bg-[#282828] p-1 rounded-xl border border-[#e9e9e7] dark:border-[#333]">
              {[5, 8, 10].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setCount(n)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                    count === n
                      ? 'bg-white dark:bg-[#191919] text-[#37352f] dark:text-white shadow-2xs'
                      : 'text-[#787774]'
                  }`}
                >
                  {n}{L('문제', 'Q')}
                </button>
              ))}
            </div>

            {/* Mode Switch */}
            <div className="flex items-center gap-1 bg-[#f7f6f3] dark:bg-[#282828] p-1 rounded-xl border border-[#e9e9e7] dark:border-[#333]">
              <button
                type="button"
                onClick={() => setMode('solve')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                  mode === 'solve'
                    ? 'bg-violet-600 text-white'
                    : 'text-[#787774]'
                }`}
              >
                {L('온라인 풀기', 'Solve Online')}
              </button>
              <button
                type="button"
                onClick={() => setMode('sheet')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                  mode === 'sheet'
                    ? 'bg-violet-600 text-white'
                    : 'text-[#787774]'
                }`}
              >
                {L('시험지 모드', 'Worksheet')}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={buildNewSet}
              className="px-3.5 py-2 rounded-xl bg-black dark:bg-white text-white dark:text-black font-bold text-xs flex items-center gap-1.5 hover:opacity-90 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{L('새 문제 출제', 'New Quiz')}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadHtml}
              className="px-3 py-2 rounded-xl bg-[#f7f6f3] dark:bg-[#282828] border border-[#e9e9e7] dark:border-[#333] text-xs font-bold flex items-center gap-1 hover:bg-[#efefed] dark:hover:bg-[#333] transition"
              title={L('인쇄용 HTML 시험지 저장', 'Save Printable HTML')}
            >
              <Printer className="w-3.5 h-3.5" />
              <span>HTML</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadTxt}
              className="px-3 py-2 rounded-xl bg-[#f7f6f3] dark:bg-[#282828] border border-[#e9e9e7] dark:border-[#333] text-xs font-bold flex items-center gap-1 hover:bg-[#efefed] dark:hover:bg-[#333] transition"
              title={L('텍스트 파일로 저장', 'Save TXT')}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>TXT</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mode 1: Interactive Solve Mode */}
      {mode === 'solve' ? (
        <div className="space-y-4">
          {submitted && (
            <div className="p-5 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white flex flex-wrap items-center justify-between gap-4 shadow-md">
              <div className="flex items-center gap-3">
                <Trophy className="w-8 h-8 text-amber-300 shrink-0" />
                <div>
                  <p className="text-xs opacity-85 font-semibold">
                    {currentSubjectMeta.nameKo} ({grade}학년) 채점 결과
                  </p>
                  <p className="text-xl font-extrabold">
                    {questions.length}문제 중 {correctCount}개 정답! (
                    {Math.round((correctCount / Math.max(1, questions.length)) * 100)}점)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={buildNewSet}
                className="px-4 py-2 rounded-xl bg-white text-black font-bold text-xs hover:opacity-90 transition"
              >
                {L('다른 문제 다시 풀기', 'Try New Set')}
              </button>
            </div>
          )}

          {questions.map((q, idx) => {
            const picked = userAnswers[q.id];
            const isCorrect = picked === q.answer;
            return (
              <div
                key={q.id}
                className="p-5 rounded-2xl bg-white dark:bg-[#1f1f1f] border border-[#e9e9e7] dark:border-[#2f2f2f] shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-bold text-[#37352f] dark:text-white leading-snug">
                    <span className="text-violet-600 dark:text-violet-400 font-mono mr-1.5">
                      Q{idx + 1}.
                    </span>
                    {q.question}
                  </h3>
                  {submitted && (
                    isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                    )
                  )}
                </div>

                {q.choices && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.choices.map((choice, cIdx) => {
                      const isSelected = picked === choice;
                      const isRightChoice = choice === q.answer;

                      let btnStyle =
                        'bg-[#faf9f6] dark:bg-[#262626] border-[#e9e9e7] dark:border-[#333] text-[#37352f] dark:text-[#e3e2e0] hover:border-black dark:hover:border-white';
                      if (submitted) {
                        if (isRightChoice) {
                          btnStyle =
                            'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-bold';
                        } else if (isSelected && !isRightChoice) {
                          btnStyle =
                            'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-800 dark:text-rose-200';
                        }
                      } else if (isSelected) {
                        btnStyle =
                          'bg-black dark:bg-white text-white dark:text-black border-transparent font-bold';
                      }

                      return (
                        <button
                          key={`${q.id}-${cIdx}`}
                          type="button"
                          disabled={submitted}
                          onClick={() =>
                            setUserAnswers((prev) => ({ ...prev, [q.id]: choice }))
                          }
                          className={`px-3.5 py-2.5 rounded-xl border text-xs text-left transition flex items-center gap-2 ${btnStyle}`}
                        >
                          <span className="font-mono opacity-70">{cIdx + 1})</span>
                          <span>{choice}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {submitted && (
                  <div className="p-3 rounded-xl bg-[#f7f6f3] dark:bg-[#252525] text-xs text-[#555] dark:text-[#bbb] leading-relaxed">
                    <strong className="text-[#37352f] dark:text-white mr-1.5">
                      {L('해설:', 'Explanation:')}
                    </strong>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}

          {!submitted && questions.length > 0 && (
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              className="w-full py-3 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2"
            >
              <GraduationCap className="w-4 h-4" />
              <span>
                {L('채점하기', 'Grade Quiz')} ({Object.keys(userAnswers).length} / {questions.length})
              </span>
            </button>
          )}
        </div>
      ) : (
        /* Mode 2: Printable Worksheet Preview */
        <div className="p-6 rounded-2xl bg-white dark:bg-[#1f1f1f] border border-[#e9e9e7] dark:border-[#2f2f2f] shadow-xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#37352f] dark:border-[#444] pb-3">
            <div>
              <p className="text-[11px] text-[#787774]">AllDesk 초등 단원 평가 시험지</p>
              <h2 className="text-lg font-extrabold text-[#37352f] dark:text-white">
                {currentSubjectMeta.icon} {currentSubjectMeta.nameKo} ({grade}학년)
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowSheetAnswers((v) => !v)}
                className="px-3 py-1.5 rounded-lg bg-[#f7f6f3] dark:bg-[#282828] border border-[#e9e9e7] dark:border-[#333] text-xs font-bold flex items-center gap-1.5"
              >
                {showSheetAnswers ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showSheetAnswers ? L('정답 숨기기', 'Hide Answers') : L('정답지 보기', 'Show Answers')}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadHtml}
                className="px-3 py-1.5 rounded-lg bg-black dark:bg-white text-white dark:text-black text-xs font-bold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{L('시험지 저장', 'Download')}</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {questions.map((q, i) => (
              <div
                key={q.id}
                className="p-4 rounded-xl bg-[#faf9f6] dark:bg-[#242424] border border-[#e9e9e7] dark:border-[#333] space-y-2"
              >
                <p className="text-sm font-bold text-[#37352f] dark:text-white">
                  {i + 1}. {q.question}
                </p>
                {q.choices && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-[#555] dark:text-[#ccc]">
                    {q.choices.map((c, ci) => (
                      <span key={ci}>({ci + 1}) {c}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {showSheetAnswers && (
            <div className="pt-4 border-t border-dashed border-[#d4d3cf] dark:border-[#444] space-y-2">
              <h3 className="text-sm font-extrabold text-[#37352f] dark:text-white">
                ✅ {L('정답 및 해설', 'Answer Key')}
              </h3>
              <ul className="space-y-1.5 text-xs text-[#555] dark:text-[#ccc]">
                {questions.map((q, i) => (
                  <li key={q.id}>
                    <strong className="text-[#37352f] dark:text-white">{i + 1}번: {q.answer}</strong> — {q.explanation}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
