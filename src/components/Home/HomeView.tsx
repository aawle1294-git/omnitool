import React, { useState, useMemo, useRef } from 'react';
import {
  Sparkles,
  ArrowRight,
  Search,
  X,
  CornerDownLeft,
  Flame,
} from 'lucide-react';
import { ActiveTab } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';
import { CURRENT_VERSION } from '../../data/updateLogs';
import { TOOL_CATALOG, TOP_POPULAR_TOOLS, ToolCatalogItem } from '../../data/toolCatalog';

interface HomeViewProps {
  setActiveTab: (tab: ActiveTab) => void;
  onSelectTool?: (tab: ActiveTab, subTab?: string) => void;
  selectedApps: string[];
  setSelectedApps: React.Dispatch<React.SetStateAction<string[]>>;
  onOpenWizard: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  setActiveTab,
  onSelectTool,
  onOpenWizard,
}) => {
  const { lang } = useLanguage();
  const isEn = lang === 'en';
  const L = (ko: string, en: string) => (isEn ? en : ko);

  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const launchTool = (tool: ToolCatalogItem) => {
    if (onSelectTool) {
      onSelectTool(tool.tab, tool.subTab);
    } else {
      setActiveTab(tool.tab);
    }
  };

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const tokens = q.split(/\s+/).filter(Boolean);
    return TOOL_CATALOG.filter((item) => {
      const haystack = [
        item.nameKo,
        item.nameEn,
        item.descKo,
        item.descEn,
        item.pathKo,
        item.pathEn,
        ...item.keywords,
      ]
        .join(' ')
        .toLowerCase();
      return tokens.every((tok) => haystack.includes(tok));
    }).slice(0, 7);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (searchResults.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIdx((prev) => (prev + 1) % searchResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIdx((prev) => (prev - 1 + searchResults.length) % searchResults.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = searchResults[highlightIdx] || searchResults[0];
      if (target) launchTool(target);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchResults.length > 0) {
      launchTool(searchResults[highlightIdx] || searchResults[0]);
    }
  };

  const quickPrompts = [
    { icon: '🖼️', label: L('누끼 · 사진 편집', 'Photo Cutout'), query: '누끼' },
    { icon: '📉', label: L('용량 압축', 'Compress'), query: '압축' },
    { icon: '📄', label: L('PDF 주석 · 편집', 'PDF Edit'), query: 'pdf' },
    { icon: '🔍', label: L('GIF 검색', 'GIF Search'), query: 'gif 검색' },
    { icon: '🎲', label: L('랜덤 이름', 'Random Name'), query: '랜덤 이름' },
    { icon: '📦', label: L('프로그램 설치', 'Install Apps'), query: '설치' },
  ];

  return (
    <div className="space-y-10 pb-16">
      {/* 1. CHATGPT-STYLE HERO & SEARCH BAR */}
      <section className="pt-4 sm:pt-8 pb-2">
        <div className="max-w-2xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f7f6f3] dark:bg-[#232323] border border-[#e9e9e7] dark:border-[#333] text-[11px] font-semibold text-[#555] dark:text-[#ccc]">
            <span>⚡</span>
            <span>AllDesk {CURRENT_VERSION}</span>
            <span className="text-[#c4c3bf]">·</span>
            <span className="text-emerald-600 dark:text-emerald-400">
              {L('100% 브라우저 로컬 보안', '100% Browser-Local Privacy')}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#37352f] dark:text-white">
            {L('어떤 작업을 도와드릴까요?', 'What would you like to do today?')}
          </h1>

          <p className="text-xs sm:text-sm text-[#787774] dark:text-[#a0a0a0]">
            {L(
              '찾고 싶은 도구 이름이나 작업을 입력하면 바로 이동합니다.',
              'Type any tool name or task below to jump right in.'
            )}
          </p>

          {/* ChatGPT-style Prompt Input */}
          <div className="relative pt-2 text-left">
            <form
              onSubmit={handleSubmit}
              className={`relative flex items-center gap-2 p-2 pl-4 rounded-2xl bg-[#f7f6f3] dark:bg-[#242424] border transition-all shadow-sm ${
                focused
                  ? 'border-black dark:border-white ring-4 ring-black/5 dark:ring-white/10 bg-white dark:bg-[#262626]'
                  : 'border-[#e3e2e0] dark:border-[#343434] hover:border-[#c4c3bf] dark:hover:border-[#444]'
              }`}
            >
              <Search className="w-4 h-4 text-[#787774] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 160)}
                onKeyDown={handleKeyDown}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setHighlightIdx(0);
                }}
                placeholder={L(
                  '예: 이미지 압축, PDF 주석, GIF 검색, 랜덤 이름, QR 코드...',
                  'Try: compress image, PDF annotate, GIF search, random name, QR...'
                )}
                className="flex-1 bg-transparent text-sm text-[#37352f] dark:text-white placeholder:text-[#9b9a97] outline-none py-1.5"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  className="p-1.5 rounded-lg text-[#9b9a97] hover:text-[#37352f] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition"
                  title={L('지우기', 'Clear')}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="submit"
                disabled={searchResults.length === 0}
                className="p-2 rounded-xl bg-black dark:bg-white text-white dark:text-black disabled:opacity-30 hover:opacity-90 transition shrink-0"
                title={L('바로 이동 (Enter)', 'Go (Enter)')}
              >
                <CornerDownLeft className="w-4 h-4" />
              </button>
            </form>

            {/* Instant Search Results Panel */}
            {query.trim().length > 0 && (
              <div className="mt-2 rounded-2xl bg-white dark:bg-[#1f1f1f] border border-[#e9e9e7] dark:border-[#333] shadow-xl overflow-hidden divide-y divide-[#f0f0ee] dark:divide-[#2a2a2a]">
                {searchResults.length > 0 ? (
                  searchResults.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        launchTool(item);
                      }}
                      onMouseEnter={() => setHighlightIdx(idx)}
                      className={`w-full px-4 py-3 flex items-center justify-between gap-3 text-left transition ${
                        idx === highlightIdx
                          ? 'bg-[#f7f6f3] dark:bg-[#2a2a2a]'
                          : 'hover:bg-[#faf9f6] dark:hover:bg-[#252525]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-xl bg-[#f7f6f3] dark:bg-[#2b2b2b] border border-[#e9e9e7] dark:border-[#383838] flex items-center justify-center text-lg shrink-0">
                          {item.icon}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-[#37352f] dark:text-white">
                              {L(item.nameKo, item.nameEn)}
                            </span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#efefed] dark:bg-[#303030] text-[#787774] dark:text-[#aaa]">
                              {L(item.pathKo, item.pathEn)}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#787774] dark:text-[#9b9a97] truncate mt-0.5">
                            {L(item.descKo, item.descEn)}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#9b9a97] shrink-0" />
                    </button>
                  ))
                ) : (
                  <div className="px-4 py-6 text-center text-xs text-[#787774]">
                    {L(
                      `"${query}"에 해당하는 도구를 찾지 못했습니다. 다른 키워드로 검색해보세요.`,
                      `No tools found for "${query}". Try another keyword.`
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quick Suggestion Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {quickPrompts.map((chip) => (
              <button
                key={chip.query}
                type="button"
                onClick={() => {
                  setQuery(chip.query);
                  inputRef.current?.focus();
                }}
                className="px-3 py-1.5 rounded-full bg-white dark:bg-[#202020] border border-[#e9e9e7] dark:border-[#303030] hover:border-black dark:hover:border-white text-xs font-medium text-[#37352f] dark:text-[#d3d3d3] flex items-center gap-1.5 shadow-2xs transition"
              >
                <span>{chip.icon}</span>
                <span>{chip.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. TOP 5 POPULAR TOOLS */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-[#787774] uppercase tracking-wider flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-orange-500" />
            <span>{L('인기 도구 TOP 5', 'Top 5 Popular Tools')}</span>
          </h2>
          <button
            type="button"
            onClick={onOpenWizard}
            className="text-xs font-bold text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{L('설치 마법사 빠른 실행', 'Quick Launch Installer')}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {TOP_POPULAR_TOOLS.map((tool, idx) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => launchTool(tool)}
              className="p-4 rounded-xl border border-[#e9e9e7] dark:border-[#2f2f2f] bg-white dark:bg-[#1f1f1f] hover:border-black dark:hover:border-white transition text-left flex flex-col justify-between group shadow-2xs hover:shadow-sm"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xl">{tool.icon}</span>
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300">
                    TOP {idx + 1}
                  </span>
                </div>
                <p className="font-bold text-xs text-[#37352f] dark:text-white leading-snug">
                  {L(tool.nameKo, tool.nameEn)}
                </p>
                <p className="text-[10px] text-[#9b9a97] font-mono truncate">
                  {L(tool.pathKo, tool.pathEn)}
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-[#f0f0ee] dark:border-[#282828] flex items-center justify-between text-[11px] font-semibold text-[#787774] group-hover:text-black dark:group-hover:text-white">
                <span>{L('열기', 'Open')}</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
