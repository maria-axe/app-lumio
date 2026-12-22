import { useEffect } from 'react';
import { useOnboarding } from '../contexts/OnboardingContext.jsx';
import { usePlacement } from '../contexts/PlacementContext.jsx';
import { useNavigation } from '../contexts/NavigationContext.jsx';
import { isLanguageBoard } from '../lib/placement.js';
import { useFocusTrap } from '../lib/useFocusTrap.js';
import { Announce, SkeletonLines, primaryButton } from './BoardUi.jsx';
import { WarningIcon } from './Icons.jsx';

export default function PlacementGate() {
  const ui = useNavigation();
  const onboarding = useOnboarding();
  const placement = usePlacement();
  const {
    visible: placementVisible,
    phase: placementPhase,
    boardId: placementBoardId,
    dismissed: placementDismissed,
    isDone: isPlacementDone,
    close: closePlacement,
    clearDismissed: clearPlacementDismissed,
    openFor: openPlacementFor,
  } = placement;

  const handleEscape = () => {
    if (placement.phase === 'result') placement.close();
    else placement.cancel();
  };
  const panelRef = useFocusTrap(placement.visible && !onboarding.visible, handleEscape);

  const activeId = ui.activeBoard?.id;
  const activeSubject = ui.activeBoard?.subject;

  useEffect(() => {
    if (onboarding.visible) {
      if (placementVisible) closePlacement();
      return;
    }

    if (ui.route !== 'board' || !activeId || !isLanguageBoard(activeId)) {
      if (placementVisible) closePlacement();
      if (placementDismissed) clearPlacementDismissed();
      return;
    }

    if (isPlacementDone(activeSubject)) {
      if (placementVisible && placementPhase !== 'result') closePlacement();
      return;
    }

    if (placementDismissed?.boardId === activeId && placementDismissed?.subject === activeSubject) {
      return;
    }

    if (!placementVisible || placementBoardId !== activeId) {
      openPlacementFor(activeId, activeSubject);
    }
  }, [
    activeId,
    activeSubject,
    onboarding.visible,
    placementBoardId,
    placementDismissed,
    placementPhase,
    placementVisible,
    closePlacement,
    clearPlacementDismissed,
    isPlacementDone,
    openPlacementFor,
    ui.route,
  ]);

  useEffect(() => {
    if (placementVisible && !onboarding.visible) panelRef.current?.focus();
  }, [placementVisible, placementPhase, onboarding.visible, panelRef]);

  if (!placement.visible || onboarding.visible) return null;

  const currentQuestion = placement.test?.questions?.[placement.index];
  const currentAnswer = placement.answers?.[placement.index];
  const answeredAll =
    placement.answers.length > 0 && placement.answers.every((answer) => answer !== null);
  const alreadyTested = placement.isDone(placement.subject);
  const announcement =
    placementPhase === 'result' && placement.result
      ? `Nível ${placement.result.level} definido. ${placement.result.score} de ${placement.result.total} acertos.`
      : '';

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/30 dark:bg-black/60 backdrop-blur-[2px] p-3 sm:p-5"
      role="presentation"
    >
      <section
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Teste de nivelamento"
        className="w-full max-w-lg max-h-full overflow-y-auto scroll-area rounded-3xl border border-duo-border dark:border-duo-border-dark bg-white dark:bg-duo-surface-dark shadow-[0_24px_80px_-12px_rgba(15,23,42,0.35)]"
      >
        <Announce message={announcement} />
        <header className="flex items-center gap-3 px-4 sm:px-5 py-4 border-b border-duo-border dark:border-duo-border-dark bg-duo-blue/[0.05] dark:bg-transparent">
          <img
            src={onboarding.mascot}
            alt=""
            width="44"
            height="44"
            className="w-11 h-11 mascot shrink-0"
          />
          <div className="min-w-0">
            <h2 className="font-extrabold text-base leading-tight">Teste de nivelamento</h2>
            <p className="text-xs font-semibold text-duo-text/75 dark:text-duo-text-dark/65">
              {placement.subject ? ui.subject(placement.subject).label : 'Escolha um idioma'}
            </p>
          </div>
        </header>

        <div className="px-4 sm:px-5 py-5">
          {placement.phase === 'language' && (
            <div className="space-y-5">
              <div>
                <p className="font-extrabold">Qual idioma você quer praticar?</p>
                <p className="mt-1 text-sm font-semibold text-duo-text/75 dark:text-duo-text-dark/65">
                  {alreadyTested
                    ? 'Você já fez o teste deste idioma. Pode entrar direto.'
                    : 'Vamos aplicar um teste rápido para definir seu nível.'}
                </p>
                <p className="mt-1 text-xs font-semibold text-duo-text/60 dark:text-duo-text-dark/55">
                  Teste gerado por IA. O nível é uma estimativa.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2" role="group" aria-label="Idioma">
                {ui.subjects.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => placement.selectSubject(item.id)}
                    aria-pressed={placement.subject === item.id}
                    className={`flex flex-col items-center gap-1 rounded-2xl border-2 px-2 py-3 text-xs font-extrabold transition ${
                      placement.subject === item.id
                        ? 'border-duo-blue bg-duo-blue/10 text-duo-blue dark:border-duo-blue-dark dark:bg-duo-blue-dark/15 dark:text-duo-blue-dark'
                        : 'border-duo-border dark:border-duo-border-dark hover:border-duo-blue/60 dark:hover:border-duo-blue-dark/60'
                    }`}
                  >
                    <span className="text-xl leading-none" aria-hidden="true">
                      {item.flag}
                    </span>
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={placement.cancel}
                  className="btn-3d flex-1 rounded-2xl border-2 border-duo-border dark:border-duo-border-dark px-4 py-3 text-xs font-extrabold uppercase tracking-wide"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={placement.begin}
                  disabled={!placement.subject}
                  className={`${primaryButton} flex-1`}
                >
                  Continuar
                </button>
              </div>
            </div>
          )}

          {placement.phase === 'loading' && (
            <div className="py-10 flex flex-col items-center gap-3 text-center" role="status">
              <img
                src={onboarding.mascot}
                alt=""
                width="56"
                height="56"
                className="w-14 h-14 mascot mascot-loading"
              />
              <p className="font-extrabold">
                {placement.test ? 'Calculando seu nível...' : 'Preparando teste...'}
              </p>
              <p className="text-xs font-semibold text-duo-text/75 dark:text-duo-text-dark/65">
                Isso leva alguns segundos.
              </p>
              <SkeletonLines rows={3} className="w-full max-w-sm pt-1 text-left" />
            </div>
          )}

          {placement.phase === 'test' && currentQuestion && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wide text-duo-text/75 dark:text-duo-text-dark/65">
                  <span>
                    Pergunta {placement.index + 1}/{placement.test.questions.length}
                  </span>
                  <span>{ui.subject(placement.subject).label}</span>
                </div>
                <div className="h-3 rounded-full bg-duo-border dark:bg-duo-border-dark overflow-hidden">
                  <div
                    className="h-full rounded-full bg-duo-blue dark:bg-duo-blue-dark transition-[width] duration-300"
                    style={{
                      width: `${((placement.index + 1) / placement.test.questions.length) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <p className="rounded-2xl border border-duo-border dark:border-duo-border-dark bg-duo-bg/80 dark:bg-duo-bg-dark px-4 py-4 text-sm font-bold leading-relaxed text-duo-text dark:text-duo-text-dark">
                {currentQuestion.question}
              </p>

              <div className="space-y-2">
                {currentQuestion.options.map((option, optionIndex) => (
                  <button
                    key={optionIndex}
                    type="button"
                    onClick={() => placement.chooseAnswer(optionIndex)}
                    aria-pressed={currentAnswer === optionIndex}
                    className={`w-full flex items-center gap-3 rounded-2xl border-2 px-3 py-3 text-left text-sm font-bold transition ${
                      currentAnswer === optionIndex
                        ? 'border-duo-blue bg-duo-blue/10 text-duo-blue dark:border-duo-blue-dark dark:bg-duo-blue-dark/15 dark:text-duo-blue-dark'
                        : 'border-duo-border dark:border-duo-border-dark bg-white dark:bg-duo-surface-dark hover:border-duo-blue/60 dark:hover:border-duo-blue-dark/60'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center text-xs font-extrabold shrink-0 ${
                        currentAnswer === optionIndex
                          ? 'border-duo-blue bg-duo-blue text-white dark:border-duo-blue-dark dark:bg-duo-blue-dark dark:text-slate-950'
                          : 'border-duo-border dark:border-duo-border-dark text-duo-text/60 dark:text-duo-text-dark/60'
                      }`}
                    >
                      {optionIndex + 1}
                    </span>
                    {option}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={placement.previous}
                  disabled={placement.index === 0}
                  className="btn-3d rounded-2xl border-2 border-duo-border dark:border-duo-border-dark px-4 py-3 text-xs font-extrabold uppercase tracking-wide disabled:opacity-40"
                >
                  Anterior
                </button>
                <button
                  type="button"
                  onClick={placement.next}
                  disabled={
                    currentAnswer === null ||
                    (placement.index === placement.test.questions.length - 1 && !answeredAll)
                  }
                  className={primaryButton}
                >
                  {placement.index === placement.test.questions.length - 1
                    ? 'Ver resultado'
                    : 'Próxima'}
                </button>
              </div>
            </div>
          )}

          {placement.phase === 'result' && placement.result && (
            <div className="py-6 flex flex-col items-center gap-4 text-center">
              <div className="w-16 h-16 rounded-2xl border-2 border-duo-green dark:border-emerald-500 bg-duo-green/10 flex items-center justify-center text-2xl font-extrabold text-duo-green dark:text-emerald-400">
                {placement.result.level}
              </div>
              <div>
                <p className="font-extrabold text-lg">Nível definido!</p>
                <p className="mt-1 text-sm font-semibold text-duo-text/75 dark:text-duo-text-dark/65">
                  Você acertou {placement.result.score} de {placement.result.total} perguntas.
                </p>
              </div>
              <button type="button" onClick={placement.close} className={primaryButton}>
                Começar prática
              </button>
            </div>
          )}

          {placement.phase === 'error' && (
            <div className="space-y-4">
              <div
                className="flex items-start gap-2 rounded-2xl border-2 border-duo-red/40 bg-duo-red/10 px-4 py-3 text-sm font-extrabold text-duo-red dark:text-red-400"
                role="alert"
              >
                <WarningIcon className="w-5 h-5 shrink-0" />
                <span>{placement.error}</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={placement.cancel}
                  className="btn-3d flex-1 rounded-2xl border-2 border-duo-border dark:border-duo-border-dark px-4 py-3 text-xs font-extrabold uppercase tracking-wide"
                >
                  Cancelar
                </button>
                <button type="button" onClick={placement.retry} className={primaryButton}>
                  Tentar novamente
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
