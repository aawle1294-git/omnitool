import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const outFile = resolve(rootDir, 'src/data/generatedLogs.json');

// Commit where manual v2.0.0 changelog ended
const BASE_COMMIT = '3f511b3';

function stripPrefix(subject) {
  return subject.replace(/^(feat|fix|chore|refactor|perf|style|docs|build|ci)(\([^)]+\))?:\s*/i, '').trim();
}

function classifyCommit(subject) {
  const lower = subject.toLowerCase();
  if (lower.startsWith('feat')) return 'feat';
  if (lower.startsWith('fix')) return 'fix';
  if (lower.startsWith('style') || lower.includes('design') || lower.includes('ui')) return 'design';
  return 'chore';
}

const EXACT_TRANSLATIONS = [
  ['add KO/EN language toggle with full translation system (LanguageContext + t())', '한국어/영어(KO/EN) 다국어 전환 시스템 구축'],
  ['fix: PDF rotation safe extraction + stronger Netlify badge blocker', 'PDF 회전 처리 안정화 및 배지 차단 강화'],
  ['prevent Netlify badge MutationObserver from removing app script on netlify.app domain', '배포 도메인에서 앱 스크립트가 차단되던 문제 해결'],
  ['translate all page bodies and tool views to support KO/EN', '모든 페이지 및 도구 화면 한국어/영어 다국어 번역 적용'],
  ['prepare repo for Cloudflare Pages deployment (.nvmrc + clean _redirects)', 'Cloudflare 배포 환경 구성 (Node 20 및 SPA 라우팅 준비)'],
  ['add wrangler.jsonc for Cloudflare static assets SPA deploy', 'Cloudflare 정적 SPA 배포 설정(wrangler.jsonc) 추가'],
  ['remove _redirects (handled by wrangler single-page-application)', 'SPA 리다이렉트 충돌(_redirects) 제거'],
  ['update domain references to omnitool.aawle1294.workers.dev', '서비스 도메인 주소 및 사이트맵/안내 페이지 업데이트'],
  ['automate update logs from git commit history on build', 'Git 커밋 기반 업데이트 로그 자동 생성 시스템 구축'],
  ['remove Notion branding and local-run references', '불필요한 로컬 실행 파일 및 노션 관련 문구 정리'],
  ['add Google Search Console verification meta tag', 'Google Search Console 소유권 확인 메타 태그 추가'],
  ['remove sidebar sub-page callout box', '사이드바 하단 안내 박스 제거'],
  ['add second Google Search Console verification meta tag', 'Google Search Console 추가 소유권 확인 태그 반영'],
  ['add GIF search tool with free search, Giphy support, and PetPet integration', 'GIF 검색기 추가 (무료 검색, Giphy 지원, PetPet 연동)'],
];

function toKoreanText(rawSubject) {
  const stripped = stripPrefix(rawSubject);
  // Already contains Korean characters
  if (/[가-힣]/.test(stripped)) {
    return stripped;
  }

  const exact = EXACT_TRANSLATIONS.find(
    ([en]) => en.toLowerCase() === stripped.toLowerCase() || en.toLowerCase() === rawSubject.toLowerCase()
  );
  if (exact) return exact[1];

  // Fallback keyword translation for future English commits
  let ko = stripped
    .replace(/\badd\b/gi, '추가:')
    .replace(/\bfix\b/gi, '수정:')
    .replace(/\bupdate\b/gi, '업데이트:')
    .replace(/\bremove\b/gi, '제거:')
    .replace(/\bimprove\b/gi, '개선:')
    .replace(/\brefactor\b/gi, '리팩토링:')
    .replace(/\boptimize\b/gi, '최적화:')
    .replace(/\btranslate\b/gi, '번역:')
    .replace(/\bsupport\b/gi, '지원')
    .replace(/\bfeature\b/gi, '기능')
    .replace(/\bpage\b/gi, '페이지')
    .replace(/\bmodal\b/gi, '모달')
    .replace(/\bbutton\b/gi, '버튼')
    .replace(/\bsidebar\b/gi, '사이드바')
    .replace(/\bsearch\b/gi, '검색');

  return ko;
}

function generate() {
  let raw = '';
  try {
    execSync(`git cat-file -e ${BASE_COMMIT}`, { cwd: rootDir, stdio: 'ignore' });
    raw = execSync(`git log ${BASE_COMMIT}..HEAD --reverse --format="%h|%ad|%s" --date=short`, {
      cwd: rootDir,
      encoding: 'utf8',
    }).trim();
  } catch {
    if (!existsSync(outFile)) {
      mkdirSync(dirname(outFile), { recursive: true });
      writeFileSync(outFile, '[]\n', 'utf8');
    }
    console.log('[update-logs] Git history unavailable; keeping existing generatedLogs.json');
    return;
  }

  if (!raw) {
    mkdirSync(dirname(outFile), { recursive: true });
    writeFileSync(outFile, '[]\n', 'utf8');
    console.log('[update-logs] No new commits since v2.0.0');
    return;
  }

  const commits = raw
    .split('\n')
    .map((line) => {
      const [hash, date, ...rest] = line.split('|');
      return { hash, date, subject: rest.join('|').trim() };
    })
    .filter((c) => c.hash && c.date && c.subject && !c.subject.startsWith('Merge '));

  const byDate = new Map();
  for (const c of commits) {
    if (!byDate.has(c.date)) byDate.set(c.date, []);
    byDate.get(c.date).push(c);
  }

  let major = 2;
  let minor = 0;
  let patch = 0;

  const generated = [];

  for (const [date, list] of byDate.entries()) {
    const types = new Set(list.map((c) => classifyCommit(c.subject)));

    if (date === '2026-12-03') {
      major = 3;
      minor = 5;
      patch = 0;
    } else if (types.has('feat')) {
      minor += 1;
      patch = 0;
    } else {
      patch += 1;
    }

    const version = `v${major}.${minor}.${patch}`;

    let tag = '최적화 및 보안';
    let tagColor = 'blue';
    if (date === '2026-12-03') {
      tag = '대규모 업데이트';
      tagColor = 'violet';
    } else if (types.has('feat')) {
      tag = '기능 추가';
      tagColor = 'emerald';
    } else if (types.has('fix')) {
      tag = '버그 수정';
      tagColor = 'rose';
    } else if (types.has('design')) {
      tag = '디자인 개선';
      tagColor = 'amber';
    }

    const primary =
      list.find((c) => classifyCommit(c.subject) === 'feat') ||
      list.find((c) => classifyCommit(c.subject) === 'fix') ||
      list[0];

    const title = toKoreanText(primary.subject);
    const highlights = list.map((c) => `${toKoreanText(c.subject)} (${c.hash})`);

    const featItems = list
      .filter((c) => classifyCommit(c.subject) === 'feat')
      .map((c) => `${toKoreanText(c.subject)} [${c.hash}]`);
    const fixItems = list
      .filter((c) => classifyCommit(c.subject) === 'fix')
      .map((c) => `${toKoreanText(c.subject)} [${c.hash}]`);
    const otherItems = list
      .filter((c) => !['feat', 'fix'].includes(classifyCommit(c.subject)))
      .map((c) => `${toKoreanText(c.subject)} [${c.hash}]`);

    const details = [];
    if (featItems.length > 0) details.push({ category: '✨ 신규 기능', items: featItems });
    if (fixItems.length > 0) details.push({ category: '🛠️ 버그 수정', items: fixItems });
    if (otherItems.length > 0) details.push({ category: '⚙️ 인프라 및 개선', items: otherItems });

    generated.push({
      version,
      title: list.length > 1 ? `${title} 외 ${list.length - 1}건` : title,
      releaseDate: date,
      isLatest: false,
      tag,
      tagColor,
      summary: `${date}에 반영된 ${list.length}건의 자동 업데이트 내역입니다.`,
      highlights,
      details,
    });
  }

  generated.reverse();
  if (generated.length > 0) {
    generated[0].isLatest = true;
  }

  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, JSON.stringify(generated, null, 2) + '\n', 'utf8');
  console.log(`[update-logs] Generated ${generated.length} release(s), latest: ${generated[0]?.version ?? 'v2.0.0'}`);
}

generate();
