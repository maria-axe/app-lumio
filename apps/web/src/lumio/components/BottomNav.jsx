import { useEffect, useState } from 'react';
import { useNavigation } from '../contexts/NavigationContext.jsx';
import { boardLabel } from '../lib/constants.js';
import { BoardIcon, CloseIcon, HomeIcon } from './Icons.jsx';

const CATEGORIES = [
  { id: 'home', label: 'Início', icon: 'home', kinds: null },
  { id: 'idiomas', label: 'Idiomas', icon: 'chat', kinds: ['chat', 'quiz', 'dialogos'] },
  { id: 'jogos', label: 'Jogos', icon: 'memoria', kinds: ['memoria', 'caca-palavras'] },
  { id: 'estudo', label: 'Estudo', icon: 'materias', kinds: ['materias', 'curiosidades'] },
];

function TabButton({ active, expanded, label, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      aria-expanded={expanded}
      aria-label={label}
      className={`group relative flex min-w-0 min-h-[52px] flex-1 flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-xs font-semibold leading-tight transition-[background-color,color,transform] duration-150 ease-out active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue ${
        active
          ? 'bg-duo-blue/12 text-duo-blue dark:bg-duo-blue-dark/15 dark:text-duo-blue-dark'
          : 'text-duo-text/85 dark:text-duo-text-dark/80 hover:text-duo-blue dark:hover:text-duo-blue-dark'
      }`}
    >
      <span
        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-all duration-200 ease-out ${
          active
            ? 'border-duo-blue/40 dark:border-duo-blue-dark/45 bg-duo-blue/12 dark:bg-duo-blue-dark/15 scale-110 shadow-[0_8px_18px_-10px_rgba(28,176,246,0.7)]'
            : 'border-transparent bg-duo-bg/70 dark:bg-white/[0.05] scale-100 group-hover:bg-duo-blue/[0.06] dark:group-hover:bg-duo-blue-dark/[0.10] group-hover:border-duo-blue/20'
        }`}
      >
        <span className={`transition-transform duration-200 ${active ? '-translate-y-px' : ''}`}>
          {children}
        </span>
      </span>
      <span className="truncate leading-none">{label}</span>
      <span
        aria-hidden="true"
        className={`absolute bottom-1 h-1 w-1 rounded-full bg-duo-blue dark:bg-duo-blue-dark transition-all duration-200 ${
          active ? 'opacity-100 scale-100' : 'opacity-0 scale-0'
        }`}
      />
    </button>
  );
}

export default function BottomNav() {
  const nav = useNavigation();
  const [openCategory, setOpenCategory] = useState(null);
  const [displayedCategoryId, setDisplayedCategoryId] = useState(null);

  useEffect(() => {
    setOpenCategory(null);
  }, [nav.route, nav.activeBoard?.id]);

  useEffect(() => {
    if (openCategory) {
      setDisplayedCategoryId(openCategory);
      return undefined;
    }
    const timer = window.setTimeout(() => setDisplayedCategoryId(null), 220);
    return () => window.clearTimeout(timer);
  }, [openCategory]);

  const activeCategoryId = (() => {
    if (nav.route === 'home') return 'home';
    const kind = nav.activeBoard?.kind;
    return CATEGORIES.find((c) => c.kinds?.includes(kind))?.id || null;
  })();

  const displayedCat = CATEGORIES.find((c) => c.id === displayedCategoryId);
  const displayedBoards = displayedCat?.kinds
    ? nav.boards.filter((b) => displayedCat.kinds.includes(b.kind))
    : [];
  const isOpen = Boolean(openCategory && displayedCat?.kinds);

  const handleCategory = (category) => {
    if (category.id === 'home') {
      setOpenCategory(null);
      nav.goHome();
      return;
    }
    setOpenCategory((current) => (current === category.id ? null : category.id));
  };

  return (
    <>
      {isOpen && (
        <button
          type="button"
          onClick={() => setOpenCategory(null)}
          aria-label="Fechar menu de categorias"
          className="md:hidden fixed inset-0 z-40 bg-slate-950/35 backdrop-blur-[2px]"
        />
      )}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-50">
      <div
        aria-hidden={!isOpen}
        className={`grid transition-[grid-template-rows,opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen
            ? 'grid-rows-[1fr] opacity-100 translate-y-0'
            : 'grid-rows-[0fr] opacity-0 translate-y-3 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden">
          <div
            style={{ backgroundColor: 'rgb(var(--lumio-accent-bright-rgb) / 0.14)' }}
            className="border-t border-duo-blue/25 dark:border-duo-blue-dark/25 bg-white/80 dark:bg-duo-bg-dark/85 backdrop-blur-md px-3 py-3 shadow-[0_-10px_28px_-16px_rgba(15,23,42,0.22)] transition-colors duration-300"
          >
            <div className="mx-auto max-w-6xl">
              <div className="flex items-center justify-between gap-2 mb-2 px-1">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-duo-text/85 dark:text-duo-text-dark/75">
                  {displayedCat?.label || 'Atividades'}
                </p>
                <button
                  type="button"
                  onClick={() => setOpenCategory(null)}
                  aria-label="Fechar menu"
                  tabIndex={isOpen ? 0 : -1}
                  className="w-11 h-11 inline-flex items-center justify-center rounded-lg border border-duo-border dark:border-duo-border-dark bg-duo-bg/70 dark:bg-white/[0.05] text-duo-text/80 dark:text-duo-text-dark/75 hover:text-duo-blue hover:border-duo-blue/40 active:scale-95 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue"
                >
                  <CloseIcon className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {displayedBoards.map((board, index) => {
                  const active = nav.activeBoard?.id === board.id;
                  return (
                    <button
                      key={board.id}
                      type="button"
                      tabIndex={isOpen ? 0 : -1}
                      onClick={() => {
                        nav.openBoard(board);
                        setOpenCategory(null);
                      }}
                      aria-current={active ? 'page' : undefined}
                      style={{ animationDelay: `${index * 35}ms` }}
                      className={`animate-[menuItemIn_220ms_ease-out_both] flex items-center gap-3 rounded-xl border px-3 py-3 text-left transition-[border-color,background-color,color,transform] duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue ${
                        active
                          ? 'border-duo-blue/50 dark:border-duo-blue-dark/50 bg-duo-blue/12 dark:bg-duo-blue-dark/15 text-duo-blue dark:text-duo-blue-dark'
                          : 'border-duo-border dark:border-duo-border-dark bg-duo-bg/90 dark:bg-white/[0.05] text-duo-text dark:text-duo-text-dark hover:border-duo-blue/50 hover:bg-duo-blue/[0.05]'
                      }`}
                    >
                      <span className={`shrink-0 ${active ? 'text-duo-blue dark:text-duo-blue-dark' : 'text-duo-text/80 dark:text-duo-text-dark/70'}`}>
                        <BoardIcon kind={board.kind} className="w-5 h-5" />
                      </span>
                      <span className="min-w-0 text-sm font-semibold truncate">
                        {boardLabel(board.kind)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <nav
        className="border-t border-duo-blue/20 dark:border-duo-blue-dark/25 bg-white/80 dark:bg-duo-bg-dark/85 backdrop-blur-md shadow-[0_-4px_16px_-12px_rgba(15,23,42,0.18)] transition-colors duration-300"
        aria-label="Navegação principal"
        style={{
          paddingBottom: 'env(safe-area-inset-bottom)',
          backgroundColor: 'rgb(var(--lumio-accent-bright-rgb) / 0.12)',
        }}
      >
        <div className="mx-auto flex max-w-6xl items-stretch px-2 py-1">
          {CATEGORIES.map((category) => {
            const active = activeCategoryId === category.id || openCategory === category.id;
            return (
              <TabButton
                key={category.id}
                active={active}
                expanded={category.kinds ? openCategory === category.id : undefined}
                label={category.label}
                onClick={() => handleCategory(category)}
              >
                {category.icon === 'home' ? (
                  <HomeIcon className="w-5 h-5" />
                ) : (
                  <BoardIcon kind={category.icon} className="w-5 h-5" />
                )}
              </TabButton>
            );
          })}
        </div>
      </nav>
    </div>
    </>
  );
}
