import React, { useState, useEffect, useCallback } from 'react';
import {
  Dices, Copy, Check, RefreshCw, Download, Star, Trash2, Sparkles
} from 'lucide-react';
import { saveAs } from 'file-saver';
import { copyToClipboard } from '../../utils/formatters';
import { useLanguage } from '../../contexts/LanguageContext';

type NameCategory = 'korean' | 'english' | 'nickname' | 'brand';
type GenderFilter = 'all' | 'male' | 'female';

const KO_SURNAMES = [
  '김', '이', '박', '최', '정', '강', '조', '윤', '장', '임',
  '한', '오', '서', '신', '권', '황', '안', '송', '전', '홍',
  '유', '고', '문', '양', '손', '배', '백', '허', '남', '심',
];

const KO_MALE_NAMES = [
  '도윤', '서준', '하준', '은우', '시우', '지호', '예준', '선우', '민준', '주원',
  '현우', '건우', '우진', '유준', '준서', '연우', '도현', '정우', '승현', '태양',
  '지훈', '준혁', '성민', '재현', '민재', '수현', '지성', '찬영', '현준', '시현',
];

const KO_FEMALE_NAMES = [
  '서아', '이서', '하윤', '지안', '서윤', '하은', '지우', '수아', '아윤', '채원',
  '지유', '다은', '예은', '소율', '수빈', '윤서', '지원', '민서', '유나', '예린',
  '시은', '은서', '채은', '소윤', '나연', '아린', '주아', '가은', '연서', '하린',
];

const EN_MALE_FIRST = [
  'Liam', 'Noah', 'Oliver', 'Elijah', 'James', 'Lucas', 'Mason', 'Ethan', 'Logan', 'Leo',
  'Julian', 'Theo', 'Caleb', 'Nathan', 'Owen', 'Ryan', 'Daniel', 'henry', 'Sebastian', 'Miles',
];

const EN_FEMALE_FIRST = [
  'Olivia', 'Emma', 'Ava', 'Sophia', 'Mia', 'Luna', 'Chloe', 'Aria', 'Ella', 'Grace',
  'Nora', 'Hazel', 'Lily', 'Zoe', 'Hannah', 'Stella', 'Claire', 'Maya', 'Ruby', 'Alice',
];

const EN_LAST = [
  'Smith', 'Johnson', 'Miller', 'Brown', 'Davis', 'Wilson', 'Moore', 'Taylor', 'Anderson', 'Thomas',
  'Clark', 'Lewis', 'Walker', 'Hall', 'Allen', 'Young', 'King', 'Wright', 'Scott', 'Green',
  'Baker', 'Adams', 'Carter', 'Mitchell', 'Parker', 'Evans', 'Edwards', 'Collins', 'Stewart', 'Morgan',
];

const NICK_ADJ_EN = [
  'Silent', 'Neon', 'Swift', 'Crimson', 'Cosmic', 'Pixel', 'Shadow', 'Frost', 'Golden', 'Velvet',
  'Hyper', 'Lucky', 'Mystic', 'Solar', 'Cyber', 'Lunar', 'Brave', 'Chill', 'Wild', 'Crystal',
];

const NICK_NOUN_EN = [
  'Fox', 'Wolf', 'Byte', 'Spark', 'Hawk', 'Panda', 'Tiger', 'Wave', 'Cloud', 'Knight',
  'Ghost', 'Comet', 'Lynx', 'Otter', 'Blade', 'Star', 'Echo', 'Nova', 'Raven', 'Drift',
];

const NICK_ADJ_KO = [
  '조용한', '푸른', '반짝이는', '신비한', '빠른', '졸린', '용감한', '행운의', '따뜻한', '시원한',
  '달빛', '새벽', '은하수', '무지개', '작은', '단단한', '느긋한', '명랑한', '고요한', '유쾌한',
];

const NICK_NOUN_KO = [
  '여우', '고양이', '수달', '별똥별', '구름', '도토리', '펭귄', '다람쥐', '부엉이', '고래',
  '토끼', '나비', '바람', '파도', '모래', '참새', '호랑이', '판다', '사슴', '해달',
];

const BRAND_PREFIX = [
  'Nova', 'Lumi', 'Aero', 'Velo', 'Sync', 'Core', 'Pure', 'Peak', 'Flow', 'Grid',
  'Pulse', 'Spark', 'Nex', 'Meta', 'Cloud', 'Pixel', 'Zen', 'Arc', 'Mint', 'Orbit',
];

const BRAND_SUFFIX = [
  'Lab', 'Desk', 'Hub', 'Works', 'Base', 'Craft', 'Studio', 'Wave', 'Forge', 'Sphere',
  'Space', 'Deck', 'Box', 'Link', 'Mind', 'Pulse', 'Shift', 'Stack', 'Nest', 'Point',
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export const RandomNameGeneratorPanel: React.FC = () => {
  const { lang } = useLanguage();
  const L = (ko: string, en: string) => (lang === 'en' ? en : ko);

  const [category, setCategory] = useState<NameCategory>('korean');
  const [gender, setGender] = useState<GenderFilter>('all');
  const [count, setCount] = useState<number>(10);
  const [includeNumber, setIncludeNumber] = useState<boolean>(false);
  const [nickLang, setNickLang] = useState<'ko' | 'en'>('ko');
  const [names, setNames] = useState<string[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState<boolean>(false);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('alldesk_saved_names');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('alldesk_saved_names', JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  const generateOne = useCallback((): string => {
    if (category === 'korean') {
      const pool =
        gender === 'male'
          ? KO_MALE_NAMES
          : gender === 'female'
          ? KO_FEMALE_NAMES
          : [...KO_MALE_NAMES, ...KO_FEMALE_NAMES];
      return `${pick(KO_SURNAMES)}${pick(pool)}`;
    }
    if (category === 'english') {
      const pool =
        gender === 'male'
          ? EN_MALE_FIRST
          : gender === 'female'
          ? EN_FEMALE_FIRST
          : [...EN_MALE_FIRST, ...EN_FEMALE_FIRST];
      const first = pick(pool);
      const capFirst = first.charAt(0).toUpperCase() + first.slice(1);
      return `${capFirst} ${pick(EN_LAST)}`;
    }
    if (category === 'nickname') {
      const base =
        nickLang === 'ko'
          ? `${pick(NICK_ADJ_KO)} ${pick(NICK_NOUN_KO)}`
          : `${pick(NICK_ADJ_EN)}${pick(NICK_NOUN_EN)}`;
      if (includeNumber) {
        const num = Math.floor(10 + Math.random() * 90);
        return nickLang === 'ko' ? `${base}${num}` : `${base}_${num}`;
      }
      return base;
    }
    // brand
    return `${pick(BRAND_PREFIX)}${pick(BRAND_SUFFIX)}`;
  }, [category, gender, includeNumber, nickLang]);

  const handleGenerate = useCallback(() => {
    const result = new Set<string>();
    let attempts = 0;
    while (result.size < count && attempts < count * 15) {
      result.add(generateOne());
      attempts++;
    }
    setNames(Array.from(result));
  }, [count, generateOne]);

  useEffect(() => {
    handleGenerate();
  }, [handleGenerate]);

  const handleCopyOne = async (idx: number, val: string) => {
    const ok = await copyToClipboard(val);
    if (ok) {
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx((prev) => (prev === idx ? null : prev)), 1500);
    }
  };

  const handleCopyAll = async () => {
    if (names.length === 0) return;
    const ok = await copyToClipboard(names.join('\n'));
    if (ok) {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 1800);
    }
  };

  const handleDownloadTxt = () => {
    if (names.length === 0) return;
    const blob = new Blob([names.join('\n')], { type: 'text/plain;charset=utf-8' });
    saveAs(blob, `random_names_${category}.txt`);
  };

  const toggleFavorite = (val: string) => {
    setFavorites((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [val, ...prev]
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Controls (5 Cols) */}
      <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-[#1f1f1f] border border-[#e9e9e7] dark:border-[#2f2f2f] shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-[#f0f0ee] dark:border-[#2a2a2a] pb-3">
          <div className="flex items-center gap-2">
            <Dices className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            <h3 className="font-bold text-sm text-[#37352f] dark:text-white">
              {L('이름 생성 옵션', 'Name Generator Options')}
            </h3>
          </div>
          <span className="text-[11px] font-mono text-[#787774]">{count}{L('개', '')}</span>
        </div>

        {/* Category Selector */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-[#37352f] dark:text-[#e3e2e0] block">
            {L('이름 유형', 'Category')}
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'korean' as NameCategory, label: L('🇰🇷 한국 이름', '🇰🇷 Korean') },
              { id: 'english' as NameCategory, label: L('🇺🇸 영어 이름', '🇺🇸 English') },
              { id: 'nickname' as NameCategory, label: L('🎮 닉네임 / ID', '🎮 Nickname') },
              { id: 'brand' as NameCategory, label: L('🚀 브랜드 / 프로젝트', '🚀 Brand / App') },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCategory(item.id)}
                className={`px-3 py-2 rounded-xl text-xs font-bold border transition text-left ${
                  category === item.id
                    ? 'bg-black dark:bg-white text-white dark:text-black border-transparent shadow-xs'
                    : 'bg-[#f7f6f3] dark:bg-[#282828] text-[#787774] border-[#e9e9e7] dark:border-[#333] hover:text-black dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Gender Filter (for Korean / English) */}
        {(category === 'korean' || category === 'english') && (
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#37352f] dark:text-[#e3e2e0] block">
              {L('성별 스타일', 'Gender Style')}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'all' as GenderFilter, label: L('전체', 'All') },
                { id: 'male' as GenderFilter, label: L('남성', 'Male') },
                { id: 'female' as GenderFilter, label: L('여성', 'Female') },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGender(g.id)}
                  className={`py-1.5 rounded-lg text-xs font-semibold border transition ${
                    gender === g.id
                      ? 'bg-violet-600 text-white border-transparent'
                      : 'bg-[#f7f6f3] dark:bg-[#282828] text-[#787774] border-[#e9e9e7] dark:border-[#333]'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Nickname Options */}
        {category === 'nickname' && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#37352f] dark:text-[#e3e2e0] block">
                {L('닉네임 언어', 'Nickname Language')}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setNickLang('ko')}
                  className={`py-1.5 rounded-lg text-xs font-semibold border transition ${
                    nickLang === 'ko'
                      ? 'bg-violet-600 text-white border-transparent'
                      : 'bg-[#f7f6f3] dark:bg-[#282828] text-[#787774] border-[#e9e9e7] dark:border-[#333]'
                  }`}
                >
                  {L('한글 감성', 'Korean')}
                </button>
                <button
                  type="button"
                  onClick={() => setNickLang('en')}
                  className={`py-1.5 rounded-lg text-xs font-semibold border transition ${
                    nickLang === 'en'
                      ? 'bg-violet-600 text-white border-transparent'
                      : 'bg-[#f7f6f3] dark:bg-[#282828] text-[#787774] border-[#e9e9e7] dark:border-[#333]'
                  }`}
                >
                  {L('영문 게이밍', 'English')}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer text-xs text-[#37352f] dark:text-[#d3d3d3]">
              <input
                type="checkbox"
                checked={includeNumber}
                onChange={(e) => setIncludeNumber(e.target.checked)}
                className="rounded accent-violet-600"
              />
              <span>{L('뒤에 랜덤 숫자 붙이기 (예: _42)', 'Append random number (e.g. _42)')}</span>
            </label>
          </div>
        )}

        {/* Count Selector */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#37352f] dark:text-[#e3e2e0]">
              {L('생성 개수', 'Count')}
            </span>
            <div className="flex gap-1">
              {[1, 5, 10, 20].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setCount(n)}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold transition ${
                    count === n
                      ? 'bg-black dark:bg-white text-white dark:text-black'
                      : 'bg-[#f7f6f3] dark:bg-[#282828] text-[#787774]'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <input
            type="range"
            min={1}
            max={30}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-full accent-violet-600 cursor-pointer"
          />
        </div>

        {/* Generate Button */}
        <button
          type="button"
          onClick={handleGenerate}
          className="w-full py-2.5 rounded-xl bg-black dark:bg-white text-white dark:text-black font-bold text-xs flex items-center justify-center gap-2 hover:opacity-90 shadow-sm transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{L('새 이름 뽑기', 'Generate New Names')}</span>
        </button>
      </div>

      {/* Right: Results & Favorites (7 Cols) */}
      <div className="lg:col-span-7 space-y-5">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1f1f1f] border border-[#e9e9e7] dark:border-[#2f2f2f] shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0f0ee] dark:border-[#2a2a2a] pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              <h3 className="font-bold text-sm text-[#37352f] dark:text-white">
                {L('생성 결과', 'Generated Names')} ({names.length})
              </h3>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopyAll}
                className="px-2.5 py-1 rounded-lg bg-[#f7f6f3] dark:bg-[#282828] hover:bg-[#efefed] dark:hover:bg-[#333] text-[11px] font-semibold flex items-center gap-1 transition"
              >
                {copiedAll ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                <span>{copiedAll ? L('복사됨', 'Copied') : L('전체 복사', 'Copy All')}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadTxt}
                className="px-2.5 py-1 rounded-lg bg-[#f7f6f3] dark:bg-[#282828] hover:bg-[#efefed] dark:hover:bg-[#333] text-[11px] font-semibold flex items-center gap-1 transition"
              >
                <Download className="w-3 h-3" />
                <span>TXT</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {names.map((val, idx) => {
              const isFav = favorites.includes(val);
              return (
                <div
                  key={`${val}-${idx}`}
                  className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#faf9f6] dark:bg-[#252525] border border-[#e9e9e7] dark:border-[#333] hover:border-violet-400 dark:hover:border-violet-600 transition group"
                >
                  <button
                    type="button"
                    onClick={() => handleCopyOne(idx, val)}
                    className="flex-1 text-left text-sm font-bold text-[#37352f] dark:text-white truncate"
                    title={L('클릭해서 복사', 'Click to copy')}
                  >
                    {val}
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleFavorite(val)}
                      className={`p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 transition ${
                        isFav ? 'text-amber-500' : 'text-[#9b9a97]'
                      }`}
                      title={L('즐겨찾기 저장', 'Save favorite')}
                    >
                      <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyOne(idx, val)}
                      className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 text-[#787774] transition"
                      title={L('복사', 'Copy')}
                    >
                      {copiedIdx === idx ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Saved Favorites */}
        {favorites.length > 0 && (
          <div className="p-5 rounded-2xl bg-white dark:bg-[#1f1f1f] border border-[#e9e9e7] dark:border-[#2f2f2f] shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500 fill-current" />
                <h4 className="font-bold text-xs text-[#37352f] dark:text-white">
                  {L('저장한 이름', 'Saved Favorites')} ({favorites.length})
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setFavorites([])}
                className="text-[11px] text-[#787774] hover:text-rose-500 flex items-center gap-1 transition"
              >
                <Trash2 className="w-3 h-3" />
                <span>{L('비우기', 'Clear')}</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {favorites.map((fav) => (
                <button
                  key={fav}
                  type="button"
                  onClick={() => copyToClipboard(fav)}
                  className="px-3 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs font-semibold text-amber-900 dark:text-amber-200 flex items-center gap-1.5 hover:opacity-80 transition"
                >
                  <span>{fav}</span>
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(fav);
                    }}
                    className="text-amber-600/70 hover:text-rose-500 ml-0.5"
                  >
                    ×
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
