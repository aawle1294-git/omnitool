import React, { useState, useEffect, useCallback } from 'react';
import {
  Search, Download, Copy, Check, Loader2, Sparkles,
  Key, ExternalLink, RefreshCw, AlertCircle
} from 'lucide-react';
import { saveAs } from 'file-saver';
import { useLanguage } from '../../contexts/LanguageContext';

export interface GifItem {
  id: string;
  title: string;
  url: string;
  previewUrl: string;
  width: number;
  height: number;
  sizeBytes?: number;
  source: 'wikimedia' | 'klipy' | 'giphy';
  sourcePage?: string;
}

interface GifSearchPanelProps {
  onSendToPetPet?: (gifUrl: string) => void;
}

type SearchSource = 'wikimedia' | 'klipy' | 'giphy';

const KO_TO_EN_MAP: Record<string, string> = {
  '고양이': 'cat',
  '강아지': 'dog',
  '개': 'dog',
  '하트': 'heart',
  '사랑': 'love',
  '축하': 'party',
  '파티': 'party',
  '폭죽': 'fireworks',
  '우주': 'space',
  '춤': 'dance',
  '댄스': 'dance',
  '웃음': 'laugh',
  '박수': 'applause',
  '코딩': 'coding',
  '게임': 'game',
  '슬픔': 'sad',
  '화남': 'angry',
  '행복': 'happy',
  '감사': 'thank you',
  '별': 'star',
  '불': 'fire',
  '물': 'water',
};

const QUICK_TAGS = [
  { ko: '고양이', en: 'cat', query: 'cat' },
  { ko: '강아지', en: 'dog', query: 'dog' },
  { ko: '파티', en: 'party', query: 'party' },
  { ko: '하트', en: 'heart', query: 'heart' },
  { ko: '폭죽', en: 'fireworks', query: 'fireworks' },
  { ko: '우주', en: 'space', query: 'space' },
  { ko: '춤', en: 'dance', query: 'dance' },
];

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function normalizeQuery(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return 'cat';
  if (KO_TO_EN_MAP[trimmed]) return KO_TO_EN_MAP[trimmed];
  // Replace known Korean words inside multi-word queries
  let mapped = trimmed;
  for (const [ko, en] of Object.entries(KO_TO_EN_MAP)) {
    if (mapped.includes(ko)) {
      mapped = mapped.split(ko).join(en);
    }
  }
  return mapped;
}

export const GifSearchPanel: React.FC<GifSearchPanelProps> = ({ onSendToPetPet }) => {
  const { lang } = useLanguage();
  const L = (ko: string, en: string) => (lang === 'en' ? en : ko);

  const [source, setSource] = useState<SearchSource>('wikimedia');
  const [klipyKey, setKlipyKey] = useState<string>(() => {
    try {
      return localStorage.getItem('alldesk_klipy_key') || '';
    } catch {
      return '';
    }
  });
  const [giphyKey, setGiphyKey] = useState<string>(() => {
    try {
      return localStorage.getItem('alldesk_giphy_key') || '';
    } catch {
      return '';
    }
  });
  const [showKeyInput, setShowKeyInput] = useState(false);

  const [query, setQuery] = useState<string>('cat');
  const [results, setResults] = useState<GifItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [offset, setOffset] = useState<number>(0);
  const [klipyPos, setKlipyPos] = useState<string>('');
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const searchWikimedia = async (q: string, nextOffset: number, append: boolean) => {
    const cleanQ = normalizeQuery(q);
    const params = new URLSearchParams({
      action: 'query',
      generator: 'search',
      gsrsearch: `filetype:bitmap ${cleanQ} gif`,
      gsrnamespace: '6',
      gsrlimit: '16',
      gsroffset: String(nextOffset),
      prop: 'imageinfo',
      iiprop: 'url|mime|size',
      format: 'json',
      origin: '*',
    });

    const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params.toString()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    const pages = data?.query?.pages ? Object.values(data.query.pages) as any[] : [];
    const items: GifItem[] = pages
      .filter((p) => p.imageinfo?.[0]?.mime === 'image/gif' && p.imageinfo?.[0]?.url)
      .map((p) => {
        const info = p.imageinfo[0];
        return {
          id: `wm-${p.pageid}`,
          title: String(p.title || '').replace(/^File:/i, '').replace(/\.gif$/i, ''),
          url: info.url,
          previewUrl: info.url,
          width: info.width || 0,
          height: info.height || 0,
          sizeBytes: info.size,
          source: 'wikimedia',
          sourcePage: info.descriptionurl,
        };
      });

    const nextCont = data?.continue?.gsroffset;
    setHasMore(typeof nextCont === 'number');
    setOffset(typeof nextCont === 'number' ? nextCont : nextOffset + 16);
    setResults((prev) => (append ? [...prev, ...items] : items));
  };

  const searchGiphy = async (q: string, nextOffset: number, append: boolean) => {
    const cleanQ = normalizeQuery(q);
    let data: any;

    if (giphyKey.trim()) {
      const params = new URLSearchParams({
        api_key: giphyKey.trim(),
        q: cleanQ,
        limit: '16',
        offset: String(nextOffset),
        rating: 'g',
        lang: lang === 'en' ? 'en' : 'ko',
      });
      const res = await fetch(`https://api.giphy.com/v1/gifs/search?${params.toString()}`);
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          throw new Error(L('Giphy API 키가 올바르지 않습니다.', 'Invalid Giphy API key.'));
        }
        throw new Error(`HTTP ${res.status}`);
      }
      data = await res.json();
    } else {
      // Use server-side Worker proxy so users don't need an API key
      const params = new URLSearchParams({
        source: 'giphy',
        q: cleanQ,
        offset: String(nextOffset),
      });
      const res = await fetch(`/api/gif-search?${params.toString()}`);
      const contentType = res.headers.get('content-type') || '';
      if (res.status === 503 || res.status === 404 || !contentType.includes('application/json')) {
        throw new Error(
          L(
            '서버에 GIPHY_API_KEY가 아직 등록되지 않았습니다. (Cloudflare Pages 설정 또는 상단 API 키 입력 필요)',
            'GIPHY_API_KEY is not configured on the server yet. (Add it in Cloudflare Pages Settings or enter a personal key above.)'
          )
        );
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      data = await res.json();
    }

    const list = Array.isArray(data?.data) ? data.data : [];
    const items: GifItem[] = list.map((g: any) => {
      const orig = g.images?.original || {};
      const fixed = g.images?.fixed_width || orig;
      return {
        id: `gh-${g.id}`,
        title: g.title || 'GIF',
        url: orig.url || fixed.url,
        previewUrl: fixed.url || orig.url,
        width: Number(orig.width || fixed.width || 0),
        height: Number(orig.height || fixed.height || 0),
        sizeBytes: Number(orig.size || 0) || undefined,
        source: 'giphy',
        sourcePage: g.url,
      };
    });

    const pagination = data?.pagination;
    const nextOff = nextOffset + items.length;
    setHasMore(pagination ? nextOff < pagination.total_count : items.length === 16);
    setOffset(nextOff);
    setResults((prev) => (append ? [...prev, ...items] : items));
  };

  const searchKlipy = async (q: string, nextPos: string, append: boolean) => {
    const cleanQ = q.trim() || 'cat';
    let data: any;

    if (klipyKey.trim()) {
      const params = new URLSearchParams({
        key: klipyKey.trim(),
        client_key: 'alldesk',
        q: cleanQ,
        limit: '16',
        media_filter: 'gif,tinygif',
        locale: lang === 'en' ? 'en_US' : 'ko_KR',
      });
      if (nextPos) {
        params.set('pos', nextPos);
      }

      const res = await fetch(`https://api.klipy.com/v2/search?${params.toString()}`);
      if (!res.ok) {
        if (res.status === 400 || res.status === 401 || res.status === 403) {
          throw new Error(L('KLIPY API 키가 올바르지 않거나 만료되었습니다.', 'Invalid or unauthorized KLIPY API key.'));
        }
        throw new Error(`HTTP ${res.status}`);
      }
      data = await res.json();
    } else {
      // Use server-side Worker proxy so anyone can search KLIPY without entering a key
      const params = new URLSearchParams({
        source: 'klipy',
        q: cleanQ,
        locale: lang === 'en' ? 'en_US' : 'ko_KR',
      });
      if (nextPos) params.set('pos', nextPos);

      const res = await fetch(`/api/gif-search?${params.toString()}`);
      const contentType = res.headers.get('content-type') || '';
      if (res.status === 503 || res.status === 404 || !contentType.includes('application/json')) {
        throw new Error(
          L(
            '서버에 KLIPY_API_KEY가 아직 등록되지 않았습니다. (Cloudflare Pages 설정 또는 상단 API 키 입력 필요)',
            'KLIPY_API_KEY is not configured on the server yet. (Add it in Cloudflare Pages Settings or enter a personal key above.)'
          )
        );
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      data = await res.json();
    }

    const list = Array.isArray(data?.results) ? data.results : [];
    const items: GifItem[] = list
      .map((item: any) => {
        const gif = item.media_formats?.gif || {};
        const tiny = item.media_formats?.tinygif || gif;
        const dims = Array.isArray(gif.dims) ? gif.dims : [0, 0];
        return {
          id: `kl-${item.id}`,
          title: item.content_description || item.title || 'KLIPY GIF',
          url: gif.url || tiny.url,
          previewUrl: tiny.url || gif.url,
          width: Number(dims[0] || 0),
          height: Number(dims[1] || 0),
          sizeBytes: Number(gif.size || 0) || undefined,
          source: 'klipy' as const,
          sourcePage: item.itemurl,
        };
      })
      .filter((item: GifItem) => Boolean(item.url));

    const nextCursor = typeof data?.next === 'string' ? data.next : '';
    setKlipyPos(nextCursor);
    setHasMore(Boolean(nextCursor) && items.length > 0);
    setResults((prev) => (append ? [...prev, ...items] : items));
  };

  const runSearch = useCallback(
    async (searchTerm: string, nextOffset = 0, append = false, targetSource = source) => {
      setLoading(true);
      setError(null);
      try {
        if (targetSource === 'klipy') {
          await searchKlipy(searchTerm, append ? klipyPos : '', append);
        } else if (targetSource === 'giphy') {
          await searchGiphy(searchTerm, nextOffset, append);
        } else {
          await searchWikimedia(searchTerm, nextOffset, append);
        }
      } catch (err: any) {
        setError(err?.message || L('검색 중 오류가 발생했습니다.', 'Search failed.'));
        if (!append) setResults([]);
      } finally {
        setLoading(false);
      }
    },
    [source, klipyKey, klipyPos, giphyKey, lang]
  );

  useEffect(() => {
    runSearch('cat', 0, false, source);
  }, [source]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query, 0, false);
  };

  const handleSaveKlipyKey = (val: string) => {
    setKlipyKey(val);
    try {
      localStorage.setItem('alldesk_klipy_key', val);
    } catch {}
  };

  const handleSaveGiphyKey = (val: string) => {
    setGiphyKey(val);
    try {
      localStorage.setItem('alldesk_giphy_key', val);
    } catch {}
  };

  const handleCopyUrl = async (item: GifItem) => {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1800);
    } catch {
      window.prompt(L('GIF 주소를 복사하세요:', 'Copy GIF URL:'), item.url);
    }
  };

  const handleDownload = async (item: GifItem) => {
    setDownloadingId(item.id);
    try {
      const res = await fetch(item.url);
      if (!res.ok) throw new Error('Download blocked');
      const blob = await res.blob();
      const safeName = (item.title || 'animation').replace(/[^a-zA-Z0-9가-힣_-]+/g, '_').slice(0, 40);
      saveAs(blob, `${safeName}.gif`);
    } catch {
      window.open(item.url, '_blank', 'noopener,noreferrer');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Search Bar & Source Selector Card */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#1f1f1f] border border-[#e9e9e7] dark:border-[#2f2f2f] shadow-xs space-y-4">
        {/* Source Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSource('wikimedia')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition border ${
                source === 'wikimedia'
                  ? 'bg-black dark:bg-white text-white dark:text-black border-transparent shadow-xs'
                  : 'bg-[#f7f6f3] dark:bg-[#282828] text-[#787774] border-[#e9e9e7] dark:border-[#333] hover:text-black dark:hover:text-white'
              }`}
            >
              🌐 {L('무료 GIF 검색 (키 불필요)', 'Free GIF Search (No Key)')}
            </button>
            <button
              type="button"
              onClick={() => setSource('klipy')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition border ${
                source === 'klipy'
                  ? 'bg-blue-600 text-white border-transparent shadow-xs'
                  : 'bg-[#f7f6f3] dark:bg-[#282828] text-[#787774] border-[#e9e9e7] dark:border-[#333] hover:text-black dark:hover:text-white'
              }`}
            >
              🎬 KLIPY GIF
            </button>
            <button
              type="button"
              onClick={() => setSource('giphy')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition border ${
                source === 'giphy'
                  ? 'bg-violet-600 text-white border-transparent shadow-xs'
                  : 'bg-[#f7f6f3] dark:bg-[#282828] text-[#787774] border-[#e9e9e7] dark:border-[#333] hover:text-black dark:hover:text-white'
              }`}
            >
              ✨ Giphy {L('밈 검색', 'Memes')}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowKeyInput((v) => !v)}
            className="flex items-center gap-1.5 text-[11px] font-semibold text-[#787774] hover:text-[#37352f] dark:hover:text-white transition"
          >
            <Key className="w-3.5 h-3.5" />
            <span>{L('KLIPY / Giphy API 키 설정', 'API Key Settings')}</span>
          </button>
        </div>

        {/* Optional KLIPY & Giphy API Key Bar */}
        {showKeyInput && (
          <div className="p-3.5 rounded-xl bg-[#f7f6f3] dark:bg-[#252525] border border-[#e9e9e7] dark:border-[#333] space-y-3 text-xs">
            {/* KLIPY Key */}
            <div className="space-y-1.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="font-semibold text-[#37352f] dark:text-white">
                  {L('KLIPY API Key (선택 · 미입력 시 서버 기본 키 사용)', 'KLIPY API Key (Optional)')}
                </span>
                <a
                  href="https://partner.klipy.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <span>{L('KLIPY 파트너 키 발급', 'Get KLIPY key')}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={klipyKey}
                  onChange={(e) => handleSaveKlipyKey(e.target.value)}
                  placeholder={L('개인 KLIPY API 키를 입력하거나 비워두세요...', 'Optional KLIPY API key...')}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-white dark:bg-[#191919] border border-[#e9e9e7] dark:border-[#3a3a3a] text-xs outline-none focus:border-blue-500"
                />
                {source === 'klipy' && (
                  <button
                    type="button"
                    onClick={() => runSearch(query, 0, false, 'klipy')}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 transition"
                  >
                    {L('적용', 'Apply')}
                  </button>
                )}
              </div>
            </div>

            {/* Giphy Key */}
            <div className="space-y-1.5 pt-2 border-t border-[#e9e9e7] dark:border-[#333]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="font-semibold text-[#37352f] dark:text-white">
                  {L('Giphy API Key (브라우저에만 저장됨)', 'Giphy API Key (Saved locally)')}
                </span>
                <a
                  href="https://developers.giphy.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] text-violet-600 dark:text-violet-400 hover:underline"
                >
                  <span>{L('Giphy 무료 키 발급받기', 'Get free Giphy key')}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={giphyKey}
                  onChange={(e) => handleSaveGiphyKey(e.target.value)}
                  placeholder={L('Giphy API 키를 붙여넣으세요...', 'Paste your Giphy API key...')}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-white dark:bg-[#191919] border border-[#e9e9e7] dark:border-[#3a3a3a] text-xs outline-none focus:border-violet-500"
                />
                {source === 'giphy' && (
                  <button
                    type="button"
                    onClick={() => runSearch(query, 0, false, 'giphy')}
                    className="px-3 py-1.5 rounded-lg bg-violet-600 text-white font-bold text-xs hover:bg-violet-700 transition"
                  >
                    {L('적용', 'Apply')}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Search Input Form */}
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#9b9a97] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={L(
                '검색어를 입력하세요 (예: 고양이, party, fireworks, dance...)',
                'Search GIFs (e.g. cat, party, fireworks, dance...)'
              )}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#f7f6f3] dark:bg-[#252525] border border-[#e9e9e7] dark:border-[#333] text-sm text-[#37352f] dark:text-white outline-none focus:border-black dark:focus:border-white transition"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-black dark:bg-white text-white dark:text-black font-bold text-xs flex items-center gap-1.5 hover:opacity-90 disabled:opacity-50 transition shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>{L('검색', 'Search')}</span>
          </button>
        </form>

        {/* Quick Tags */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-[#787774] mr-1">{L('추천 검색어:', 'Popular:')}</span>
          {QUICK_TAGS.map((tag) => (
            <button
              key={tag.query}
              type="button"
              onClick={() => {
                setQuery(lang === 'en' ? tag.en : tag.ko);
                runSearch(tag.query, 0, false);
              }}
              className="px-2.5 py-1 rounded-full bg-[#f7f6f3] dark:bg-[#282828] hover:bg-[#efefed] dark:hover:bg-[#333] border border-[#e9e9e7] dark:border-[#333] text-[11px] font-medium text-[#37352f] dark:text-[#d3d3d3] transition"
            >
              #{L(tag.ko, tag.en)}
            </button>
          ))}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-center gap-2.5 text-xs text-rose-700 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Results Grid */}
      {results.length > 0 ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {results.map((item) => (
              <div
                key={item.id}
                className="group rounded-2xl bg-white dark:bg-[#1f1f1f] border border-[#e9e9e7] dark:border-[#2f2f2f] overflow-hidden shadow-xs hover:shadow-md transition flex flex-col"
              >
                <div className="relative aspect-square bg-[#f7f6f3] dark:bg-[#161616] flex items-center justify-center overflow-hidden">
                  <img
                    src={item.previewUrl}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-contain group-hover:scale-105 transition duration-300"
                  />
                  {item.width > 0 && (
                    <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-black/65 text-white text-[10px] font-mono backdrop-blur-xs">
                      {item.width}×{item.height}
                      {item.sizeBytes ? ` · ${formatBytes(item.sizeBytes)}` : ''}
                    </span>
                  )}
                </div>

                <div className="p-3 space-y-2.5 flex-1 flex flex-col justify-between">
                  <p className="text-[11px] font-semibold text-[#37352f] dark:text-[#e3e2e0] truncate" title={item.title}>
                    {item.title || 'GIF'}
                  </p>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleDownload(item)}
                      disabled={downloadingId === item.id}
                      className="flex-1 py-1.5 px-2 rounded-lg bg-[#f7f6f3] dark:bg-[#282828] hover:bg-[#efefed] dark:hover:bg-[#333] text-[11px] font-semibold text-[#37352f] dark:text-white flex items-center justify-center gap-1 transition"
                      title={L('GIF 다운로드', 'Download GIF')}
                    >
                      {downloadingId === item.id ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Download className="w-3 h-3" />
                      )}
                      <span>{L('저장', 'Save')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyUrl(item)}
                      className="py-1.5 px-2 rounded-lg bg-[#f7f6f3] dark:bg-[#282828] hover:bg-[#efefed] dark:hover:bg-[#333] text-[11px] font-semibold text-[#37352f] dark:text-white flex items-center justify-center gap-1 transition"
                      title={L('링크 복사', 'Copy URL')}
                    >
                      {copiedId === item.id ? (
                        <Check className="w-3 h-3 text-emerald-500" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>

                    {onSendToPetPet && (
                      <button
                        type="button"
                        onClick={() => onSendToPetPet(item.url)}
                        className="py-1.5 px-2 rounded-lg bg-violet-100 dark:bg-violet-950/60 hover:bg-violet-200 dark:hover:bg-violet-900/60 text-[11px] font-bold text-violet-700 dark:text-violet-300 flex items-center justify-center gap-1 transition"
                        title={L('PetPet 생성기로 보내기', 'Send to PetPet Generator')}
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>PetPet</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => runSearch(query, offset, true)}
                disabled={loading}
                className="px-5 py-2 rounded-xl bg-white dark:bg-[#1f1f1f] border border-[#e9e9e7] dark:border-[#2f2f2f] text-xs font-bold text-[#37352f] dark:text-white hover:bg-[#f7f6f3] dark:hover:bg-[#282828] flex items-center gap-2 transition"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                <span>{L('더 많은 GIF 불러오기', 'Load more GIFs')}</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        !loading &&
        !error && (
          <div className="p-12 rounded-2xl bg-white dark:bg-[#1f1f1f] border border-[#e9e9e7] dark:border-[#2f2f2f] text-center space-y-2">
            <p className="text-sm font-bold text-[#37352f] dark:text-white">
              {L('검색 결과가 없습니다', 'No GIFs found')}
            </p>
            <p className="text-xs text-[#787774]">
              {L('다른 영문 또는 한글 키워드로 검색해보세요.', 'Try searching with another keyword.')}
            </p>
          </div>
        )
      )}
    </div>
  );
};
