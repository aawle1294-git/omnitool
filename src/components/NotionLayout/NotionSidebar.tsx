import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  PanelLeftClose,
  PanelLeft,
  Flame,
  FolderOpen,
  Home,
} from 'lucide-react';
import { ActiveTab } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';
import { CURRENT_VERSION } from '../../data/updateLogs';
import {
  SIDEBAR_FOLDER_TREE,
  TOP_POPULAR_TOOLS,
  SidebarFolderNode,
} from '../../data/toolCatalog';

interface NotionSidebarProps {
  activeTab: ActiveTab;
  activeSubTab?: string;
  setActiveTab: (tab: ActiveTab) => void;
  onSelectTool?: (tab: ActiveTab, subTab?: string) => void;
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  selectedAppsCount: number;
  onOpenWizard?: () => void;
  onOpenUpdateLog?: () => void;
}

export const NotionSidebar: React.FC<NotionSidebarProps> = ({
  activeTab,
  activeSubTab,
  setActiveTab,
  onSelectTool,
  isOpen,
  setIsOpen,
  darkMode,
  setDarkMode,
  selectedAppsCount,
  onOpenWizard,
  onOpenUpdateLog,
}) => {
  const { lang, setLang, t } = useLanguage();
  const isEn = lang === 'en';
  const L = (ko: string, en: string) => (isEn ? en : ko);

  const [showTop5, setShowTop5] = useState<boolean>(true);
  // Drill-down folder navigation stack ([] = root)
  const [folderPath, setFolderPath] = useState<SidebarFolderNode[]>([]);

  const handleNavigate = (tab: ActiveTab, subTab?: string) => {
    if (onSelectTool) {
      onSelectTool(tab, subTab);
    } else {
      setActiveTab(tab);
    }
    if (window.innerWidth < 768) {
      setIsOpen(false);
    }
  };

  const handleGoHome = () => {
    setFolderPath([]);
    handleNavigate('home');
  };

  const isNodeActive = (node: SidebarFolderNode): boolean => {
    if (!node.tab) return false;
    if (node.subTab) {
      return activeTab === node.tab && activeSubTab === node.subTab;
    }
    return activeTab === node.tab && !activeSubTab;
  };

  const currentFolder = folderPath.length > 0 ? folderPath[folderPath.length - 1] : null;
  const currentItems: SidebarFolderNode[] = currentFolder?.children ?? SIDEBAR_FOLDER_TREE;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 md:sticky h-screen transition-all duration-200 ease-in-out flex flex-col justify-between border-r border-[#e9e9e7] dark:border-[#2f2f2f] bg-[#f7f6f3] dark:bg-[#202020] text-[#37352f] dark:text-[#d3d3d3] select-none ${
          isOpen ? 'w-64 translate-x-0' : '-translate-x-full md:translate-x-0 md:w-14'
        }`}
      >
        <div className="overflow-y-auto no-scrollbar flex-1">
          {/* Top AllDesk Home Button Header */}
          <div className="flex items-center justify-between p-2.5 border-b border-[#e9e9e7] dark:border-[#2f2f2f] gap-1">
            {isOpen ? (
              <button
                type="button"
                onClick={handleGoHome}
                className={`flex-1 flex items-center gap-2.5 px-2 py-1.5 rounded-lg overflow-hidden text-left transition ${
                  activeTab === 'home'
                    ? 'bg-white dark:bg-[#2a2a2a] shadow-2xs border border-[#e3e2e0] dark:border-[#383838]'
                    : 'hover:bg-[#efefed] dark:hover:bg-[#2a2a2a]'
                }`}
                title={L('홈으로 이동', 'Go to Home')}
              >
                <div className="w-6 h-6 rounded bg-black dark:bg-white text-white dark:text-black flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                  A
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold truncate text-[#37352f] dark:text-white flex items-center gap-1">
                    <span>AllDesk</span>
                  </p>
                  <p className="text-[10px] text-[#787774] truncate">{L('홈으로 이동', 'Home Dashboard')}</p>
                </div>
                <Home className="w-3.5 h-3.5 text-[#9b9a97] shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleGoHome}
                className="w-8 h-8 rounded bg-black dark:bg-white text-white dark:text-black flex items-center justify-center font-bold text-xs cursor-pointer mx-auto shadow-2xs"
                title={L('홈으로 이동', 'Go to Home')}
              >
                A
              </button>
            )}

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-1.5 rounded-lg hover:bg-[#efefed] dark:hover:bg-[#2c2c2c] text-[#787774] transition hidden md:block shrink-0"
              title={isOpen ? t('sidebar.close') : t('sidebar.expand')}
            >
              {isOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* Quick Actions (Installer Wizard) */}
          {isOpen ? (
            <div className="px-3 pt-3">
              {onOpenWizard && (
                <button
                  onClick={onOpenWizard}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-black dark:bg-white text-white dark:text-black hover:opacity-90 shadow-sm transition group"
                >
                  <span className="flex items-center gap-1.5">
                    <span>⚡</span>
                    <span>{t('sidebar.wizard.btn')}</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 opacity-70 group-hover:translate-x-0.5 transition-transform" />
                </button>
              )}
            </div>
          ) : (
            <div className="py-3 flex flex-col items-center gap-2">
              {TOP_POPULAR_TOOLS.map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => handleNavigate(tool.tab, tool.subTab)}
                  className="p-2 rounded-lg text-sm hover:bg-[#efefed]/70 dark:hover:bg-[#282828] transition"
                  title={L(tool.nameKo, tool.nameEn)}
                >
                  {tool.icon}
                </button>
              ))}
            </div>
          )}

          {/* TOP 5 POPULAR TOOLS (Shown at Root) */}
          {isOpen && folderPath.length === 0 && (
            <div className="px-3 pt-4 space-y-1.5">
              <button
                type="button"
                onClick={() => setShowTop5((v) => !v)}
                className="w-full flex items-center justify-between px-1.5 text-[10px] font-bold text-[#9b9a97] uppercase tracking-wider hover:text-[#37352f] dark:hover:text-white transition"
              >
                <span className="flex items-center gap-1">
                  <Flame className="w-3 h-3 text-orange-500" />
                  <span>{L('인기 도구 TOP 5', 'Top 5 Tools')}</span>
                </span>
                {showTop5 ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              </button>

              {showTop5 && (
                <div className="space-y-0.5">
                  {TOP_POPULAR_TOOLS.map((tool, idx) => {
                    const isActive =
                      activeTab === tool.tab && (!tool.subTab || activeSubTab === tool.subTab);
                    return (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => handleNavigate(tool.tab, tool.subTab)}
                        className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-[11px] transition text-left ${
                          isActive
                            ? 'bg-black dark:bg-white text-white dark:text-black font-bold shadow-2xs'
                            : 'text-[#555] dark:text-[#bbb] hover:bg-[#efefed]/80 dark:hover:bg-[#282828]'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span className="text-[10px] font-mono font-bold text-orange-500 shrink-0">
                            {idx + 1}
                          </span>
                          <span className="text-xs shrink-0">{tool.icon}</span>
                          <span className="truncate">{L(tool.nameKo, tool.nameEn)}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* DRILL-DOWN FOLDER NAVIGATION */}
          {isOpen && (
            <div className="p-3 pt-4 space-y-2">
              {currentFolder ? (
                <div className="space-y-1.5">
                  {/* Back to parent folder button */}
                  <button
                    type="button"
                    onClick={() => setFolderPath((prev) => prev.slice(0, -1))}
                    className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-[#efefed] dark:bg-[#2a2a2a] hover:bg-[#e5e4e0] dark:hover:bg-[#333] text-xs font-bold text-[#37352f] dark:text-white transition"
                  >
                    <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {folderPath.length > 1
                        ? L(
                            folderPath[folderPath.length - 2].nameKo,
                            folderPath[folderPath.length - 2].nameEn
                          )
                        : L('상위 폴더', 'All Folders')}
                    </span>
                  </button>

                  {/* Breadcrumb trail */}
                  <div className="flex items-center flex-wrap gap-1 px-1.5 text-[10px] text-[#787774] font-mono">
                    <button
                      type="button"
                      onClick={() => setFolderPath([])}
                      className="hover:text-black dark:hover:text-white hover:underline"
                    >
                      {L('전체', 'Root')}
                    </button>
                    {folderPath.map((f, idx) => (
                      <React.Fragment key={f.id}>
                        <span>/</span>
                        <button
                          type="button"
                          onClick={() => setFolderPath(folderPath.slice(0, idx + 1))}
                          className={`hover:underline ${
                            idx === folderPath.length - 1
                              ? 'font-bold text-[#37352f] dark:text-white'
                              : ''
                          }`}
                        >
                          {L(f.nameKo, f.nameEn)}
                        </button>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between px-1.5">
                  <span className="text-[10px] font-bold text-[#9b9a97] tracking-wider uppercase flex items-center gap-1">
                    <FolderOpen className="w-3 h-3" />
                    <span>{L('상위 폴더', 'Folders')}</span>
                  </span>
                </div>
              )}

              {/* Current Folder Contents */}
              <nav className="space-y-1">
                {currentItems.map((node) => {
                  const isFolder = Boolean(node.children && node.children.length > 0);
                  const active = isNodeActive(node);

                  if (isFolder) {
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setFolderPath((prev) => [...prev, node])}
                        className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-[#37352f] dark:text-[#e3e2e0] bg-white/60 dark:bg-[#262626]/70 hover:bg-white dark:hover:bg-[#2c2c2c] border border-[#e9e9e7]/80 dark:border-[#303030] transition text-left group"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span className="text-sm shrink-0">{node.icon}</span>
                          <span className="truncate">{L(node.nameKo, node.nameEn)}</span>
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#9b9a97] group-hover:translate-x-0.5 transition-transform shrink-0" />
                      </button>
                    );
                  }

                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => node.tab && handleNavigate(node.tab, node.subTab)}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs transition text-left ${
                        active
                          ? 'bg-black dark:bg-white text-white dark:text-black font-bold shadow-2xs'
                          : 'text-[#555] dark:text-[#bbb] hover:text-[#37352f] dark:hover:text-white hover:bg-[#efefed]/80 dark:hover:bg-[#282828]'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span className="text-sm shrink-0">{node.icon}</span>
                        <span className="truncate">{L(node.nameKo, node.nameEn)}</span>
                      </span>
                      {node.tab === 'installer' && selectedAppsCount > 0 && (
                        <span className="px-1.5 py-0.2 text-[10px] rounded-full bg-violet-600 text-white font-bold shrink-0">
                          {selectedAppsCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          )}
        </div>

        {/* Bottom Workspace Footer */}
        {isOpen && (
          <div className="p-3 border-t border-[#e9e9e7] dark:border-[#2f2f2f] space-y-2">
            {/* Version + Update log */}
            <div className="flex items-center justify-between text-[11px] text-[#787774]">
              <button
                onClick={onOpenUpdateLog}
                className="flex items-center gap-1.5 hover:text-black dark:hover:text-white transition group py-0.5 px-1.5 rounded hover:bg-[#efefed] dark:hover:bg-[#2c2c2c] text-left"
                title={t('topbar.update.title')}
              >
                <span className="font-semibold text-[#37352f] dark:text-white">AllDesk {CURRENT_VERSION}</span>
                <span className="px-1.5 py-0.2 rounded-full bg-violet-600 text-white text-[9px] font-bold">
                  NEW
                </span>
              </button>
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="px-2 py-1 rounded hover:bg-[#efefed] dark:hover:bg-[#2c2c2c] transition"
              >
                {darkMode ? t('sidebar.light') : t('sidebar.dark')}
              </button>
            </div>

            {/* Language Toggle Row */}
            <div className="flex items-center justify-center gap-1">
              <button
                onClick={() => setLang('ko')}
                className={`flex-1 py-1 rounded text-[11px] font-bold transition ${
                  lang === 'ko'
                    ? 'bg-black dark:bg-white text-white dark:text-black'
                    : 'text-[#787774] hover:bg-[#efefed] dark:hover:bg-[#2c2c2c]'
                }`}
              >
                🇰🇷 KO
              </button>
              <button
                onClick={() => setLang('en')}
                className={`flex-1 py-1 rounded text-[11px] font-bold transition ${
                  lang === 'en'
                    ? 'bg-black dark:bg-white text-white dark:text-black'
                    : 'text-[#787774] hover:bg-[#efefed] dark:hover:bg-[#2c2c2c]'
                }`}
              >
                🇺🇸 EN
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};
