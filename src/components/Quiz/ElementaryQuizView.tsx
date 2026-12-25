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
  Loader2,
} from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { saveAs } from 'file-saver';
import { NotionPageHeader } from '../NotionLayout/NotionPageHeader';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  QuizSubject,
  GradeBand,
  QuizQuestion,
  generateQuizSet,
  STATIC_QUESTION_BANK,
} from '../../data/elementaryQuizData';
import { fetchWeeglooQuizQuestions } from '../../lib/weegloo';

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
  const [pdfExporting, setPdfExporting] = useState<boolean>(false);
  const [remoteQuestions, setRemoteQuestions] = useState<Omit<QuizQuestion, 'id'>[]>([]);
  const [cloudSynced, setCloudSynced] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    fetchWeeglooQuizQuestions()
      .then((items) => {
        if (!active || items.length === 0) return;
        setRemoteQuestions(items);
        setCloudSynced(true);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const buildNewSet = useCallback(() => {
    if (subject !== 'math' && remoteQuestions.length > 0) {
      const combinedPool = [...remoteQuestions, ...STATIC_QUESTION_BANK];
      const exact = combinedPool.filter((q) => q.subject === subject && q.grade === grade);
      const fallback = combinedPool.filter((q) => q.subject === subject && q.grade !== grade);
      const dedup = new Map<string, Omit<QuizQuestion, 'id'>>();
      [...exact, ...fallback].forEach((q) => {
        if (!dedup.has(q.question)) dedup.set(q.question, q);
      });
      const picked = Array.from(dedup.values()).slice(0, count).map((q, idx) => ({
        ...q,
        id: `${subject}-wg-${idx}-${Date.now()}`,
      }));
      setQuestions(picked);
    } else {
      const next = generateQuizSet(subject, grade, count);
      setQuestions(next);
    }
    setUserAnswers({});
    setSubmitted(false);
  }, [subject, grade, count, remoteQuestions]);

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
                .map((c, ci) => `<div>(${ci + 1}) ${c}</div>`)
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

  const handleDownloadPdf = async () => {
    if (questions.length === 0 || pdfExporting) return;
    setPdfExporting(true);
    try {
      // A4 at ~150 DPI (1240 x 1754) for crisp Korean & math rendering
      const W = 1240;
      const H = 1754;
      const PAD_X = 84;
      const MAX_W = W - PAD_X * 2;
      const FONT = '"Pretendard", "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';

      const pages: HTMLCanvasElement[] = [];
      const createPage = (pageTitle: string, subTitle: string) => {
        const c = document.createElement('canvas');
        c.width = W;
        c.height = H;
        const ctx = c.getContext('2d')!;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, W, H);

        ctx.fillStyle = '#6b7280';
        ctx.font = `600 20px ${FONT}`;
        ctx.fillText('AllDesk 초등 과목별 문제 출제기', PAD_X, 74);

        ctx.fillStyle = '#111827';
        ctx.font = `800 36px ${FONT}`;
        ctx.fillText(pageTitle, PAD_X, 122);

        ctx.fillStyle = '#374151';
        ctx.font = `500 22px ${FONT}`;
        ctx.textAlign = 'right';
        ctx.fillText(subTitle, W - PAD_X, 122);
        ctx.textAlign = 'left';

        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(PAD_X, 146);
        ctx.lineTo(W - PAD_X, 146);
        ctx.stroke();

        pages.push(c);
        return { c, ctx, y: 192 };
      };

      const wrapText = (ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] => {
        const lines: string[] = [];
        let cur = '';
        for (const ch of text) {
          const test = cur + ch;
          if (ctx.measureText(test).width > maxW && cur.length > 0) {
            lines.push(cur);
            cur = ch;
          } else {
            cur = test;
          }
        }
        if (cur) lines.push(cur);
        return lines;
      };

      // 1. Question Pages
      let cur = createPage(
        `${currentSubjectMeta.nameKo} (${grade}학년) 단원 평가`,
        '이름: ____________   점수: _____ / 100'
      );

      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        cur.ctx.font = `700 26px ${FONT}`;
        const qLines = wrapText(cur.ctx, `${i + 1}. ${q.question}`, MAX_W - 36);
        const choiceRows = q.choices ? Math.ceil(q.choices.length / 2) : 1;
        const boxH = 34 + qLines.length * 36 + choiceRows * 38 + 24;

        if (cur.y + boxH > H - 70) {
          cur = createPage(
            `${currentSubjectMeta.nameKo} (${grade}학년) 단원 평가 (계속)`,
            `Page ${pages.length + 1}`
          );
        }

        // Card border
        cur.ctx.fillStyle = '#fafafa';
        cur.ctx.strokeStyle = '#e5e7eb';
        cur.ctx.lineWidth = 2;
        cur.ctx.beginPath();
        cur.ctx.roundRect(PAD_X, cur.y, MAX_W, boxH, 14);
        cur.ctx.fill();
        cur.ctx.stroke();

        // Question text
        let ty = cur.y + 42;
        cur.ctx.fillStyle = '#111827';
        cur.ctx.font = `700 26px ${FONT}`;
        for (const line of qLines) {
          cur.ctx.fillText(line, PAD_X + 24, ty);
          ty += 36;
        }

        // Choices (2 columns)
        if (q.choices) {
          cur.ctx.font = `500 22px ${FONT}`;
          cur.ctx.fillStyle = '#374151';
          const colW = (MAX_W - 48) / 2;
          q.choices.forEach((choice, ci) => {
            const col = ci % 2;
            const row = Math.floor(ci / 2);
            const cx = PAD_X + 28 + col * colW;
            const cy = ty + 14 + row * 38;
            const label = `(${ci + 1}) ${choice}`;
            const clipped =
              cur.ctx.measureText(label).width > colW - 14
                ? label.slice(0, 26) + '…'
                : label;
            cur.ctx.fillText(clipped, cx, cy);
          });
        }

        cur.y += boxH + 20;
      }

      // 2. Answer Key Page(s)
      cur = createPage(
        `정답 및 해설 — ${currentSubjectMeta.nameKo} (${grade}학년)`,
        'AllDesk Answer Key'
      );

      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        cur.ctx.font = `500 22px ${FONT}`;
        const expLines = wrapText(cur.ctx, `${i + 1}번 정답: ${q.answer}  —  ${q.explanation}`, MAX_W - 36);
        const rowH = 26 + expLines.length * 32;

        if (cur.y + rowH > H - 70) {
          cur = createPage(
            `정답 및 해설 (계속)`,
            `Page ${pages.length + 1}`
          );
        }

        cur.ctx.fillStyle = '#111827';
        cur.ctx.font = `600 22px ${FONT}`;
        let ty = cur.y + 24;
        for (const line of expLines) {
          cur.ctx.fillText(line, PAD_X + 12, ty);
          ty += 32;
        }
        cur.y += rowH + 10;
      }

      // Build real A4 PDF with pdf-lib
      const pdfDoc = await PDFDocument.create();
      for (const canvas of pages) {
        const pngDataUrl = canvas.toDataURL('image/png');
        const pngBytes = await fetch(pngDataUrl).then((r) => r.arrayBuffer());
        const pngImage = await pdfDoc.embedPng(pngBytes);
        const pdfPage = pdfDoc.addPage([595.28, 841.89]); // A4 in pt
        pdfPage.drawImage(pngImage, {
          x: 0,
          y: 0,
          width: 595.28,
          height: 841.89,
        });
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      saveAs(blob, `AllDesk_${subject}_${grade}.pdf`);
    } catch (err: any) {
      alert(L('PDF 생성 중 오류가 발생했습니다: ', 'PDF generation failed: ') + (err?.message || err));
    } finally {
      setPdfExporting(false);
    }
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
          ...(cloudSynced ? [{ label: L('☁️ Weegloo 문제은행 연동', '☁️ Weegloo Bank Live') }] : []),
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
              onClick={handleDownloadPdf}
              disabled={pdfExporting}
              className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1 transition"
              title={L('A4 PDF 시험지 다운로드 (정답지 포함)', 'Download A4 PDF Worksheet')}
            >
              {pdfExporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              <span>PDF</span>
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
                onClick={handleDownloadPdf}
                disabled={pdfExporting}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5"
              >
                {pdfExporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                <span>{L('PDF 저장', 'Save PDF')}</span>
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
