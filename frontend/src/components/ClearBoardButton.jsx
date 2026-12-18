export default function ClearBoardButton({ onClear }) {
  return (
    <button
      type="button"
      onClick={onClear}
      title="Limpar quadro"
      aria-label="Limpar quadro"
      className="h-11 md:h-9 min-w-11 md:min-w-0 px-3 inline-flex items-center justify-center rounded-lg border border-duo-border dark:border-duo-border-dark text-xs font-medium text-duo-text/75 dark:text-duo-text-dark/65 hover:text-duo-blue hover:border-duo-blue/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue transition-colors"
    >
      Limpar
    </button>
  );
}
