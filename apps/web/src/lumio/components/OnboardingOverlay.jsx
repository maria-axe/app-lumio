import { useEffect, useRef } from 'react';
import { useOnboarding } from '../contexts/OnboardingContext.jsx';
import LumiAvatar from './LumiAvatar.jsx';
import { useNavigation } from '../contexts/NavigationContext.jsx';
import { boardClass, boardDescription, boardLabel } from '../lib/constants.js';
import { useFocusTrap } from '../lib/useFocusTrap.js';
import { primaryButton } from './BoardUi.jsx';
import { BoardIcon, CloseIcon } from './Icons.jsx';

const STEP_LABELS = ['Seu perfil', 'Avatar', 'Quadro', 'Praticar'];
const DISPLAY_STEPS = [1, 2, 3];

export default function OnboardingOverlay() {
  const onboarding = useOnboarding();
  const ui = useNavigation();
  const firstFieldRef = useRef(null);
  const dialogRef = useFocusTrap(
    onboarding.visible,
    onboarding.isEditing ? onboarding.close : undefined
  );

  useEffect(() => {
    if (!onboarding.visible) return;
    if (onboarding.step === 1) firstFieldRef.current?.focus();
    else dialogRef.current?.focus();
  }, [onboarding.visible, onboarding.step, dialogRef]);

  if (!onboarding.visible) return null;

  const { step, form, isEditing } = onboarding;

  const optionClass = (selected) =>
    selected
      ? 'border-duo-blue bg-duo-blue/10 text-duo-blue dark:text-duo-blue-dark'
      : 'border-duo-border dark:border-duo-border-dark hover:border-duo-blue/50 text-duo-text/85 dark:text-duo-text-dark/80';

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6 bg-slate-950/40 dark:bg-black/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Editar perfil' : 'Configuração inicial'}
    >
      <div className="w-full max-w-2xl max-h-[94vh] overflow-y-auto scroll-area rounded-2xl border border-duo-border dark:border-duo-border-dark bg-white dark:bg-duo-surface-dark shadow-2xl">
        <div className="relative px-5 sm:px-6 py-4 border-b border-duo-border dark:border-duo-border-dark bg-duo-bg/70 dark:bg-white/[0.03]">
          {isEditing && (
            <button
              type="button"
              onClick={onboarding.close}
              title="Fechar edição de perfil"
              aria-label="Fechar edição de perfil"
              className="btn-3d icon-btn absolute right-4 top-4 z-10 w-11 h-11 md:w-9 md:h-9 flex items-center justify-center rounded-xl border-2 border-duo-border dark:border-duo-border-dark bg-white dark:bg-duo-surface-dark hover:border-duo-blue hover:text-duo-blue transition-colors"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
          )}
          <div
            className={`hidden sm:flex items-center justify-between gap-2 ${isEditing ? 'pr-10' : ''}`}
          >
            <StepLabel index={1} current={step} label="1. Seu perfil" />
            <StepBar value={(step - 1) * 33.333} />
            <StepLabel index={2} current={step} label="2. Avatar" />
            <StepBar value={(step - 2) * 50} />
            <StepLabel index={3} current={step} label="3. Quadro" />
            <StepBar value={(step - 3) * 100} />
            <StepLabel index={4} current={step} label="4. Praticar" />
          </div>
          <div className={`sm:hidden ${isEditing ? 'pr-10' : ''}`}>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-extrabold uppercase tracking-wide text-duo-blue dark:text-duo-blue-dark">
                Etapa {step} de 4
              </span>
              <span className="text-xs font-bold uppercase tracking-wide text-duo-text/75 dark:text-duo-text-dark/65">
                {STEP_LABELS[step - 1]}
              </span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-duo-border dark:bg-duo-border-dark overflow-hidden">
              <div
                className="h-full rounded-full bg-duo-blue dark:bg-duo-blue-dark transition-[width] duration-500"
                style={{ width: `${step * 25}%` }}
              />
            </div>
          </div>
        </div>

        {step === 1 && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              onboarding.submit();
            }}
            className="p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center gap-3.5">
              <LumiAvatar
                avatar={form.avatar}
                alt=""
                className="w-14 h-14 shrink-0 rounded-xl"
              />
              <div className="min-w-0">
                <h1 className="font-semibold text-xl sm:text-2xl leading-tight text-duo-text dark:text-duo-text-dark">
                  Configure seu perfil
                </h1>
                <p className="text-sm font-medium text-duo-text/75 dark:text-duo-text-dark/65 leading-snug">
                  Essas informações personalizam o nível e o conteúdo das atividades.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <FieldLabel>Nome</FieldLabel>
                <input
                  ref={firstFieldRef}
                  type="text"
                  maxLength={60}
                  autoComplete="given-name"
                  placeholder="Como podemos chamar você?"
                  value={form.name}
                  onChange={(event) => onboarding.updateForm({ name: event.target.value })}
                  className={inputClass}
                />
              </label>
              <label className="block">
                <FieldLabel>Idade</FieldLabel>
                <input
                  type="number"
                  min="3"
                  max="100"
                  placeholder="Ex.: 10"
                  value={form.age ?? ''}
                  onChange={(event) => {
                    const raw = event.target.value;
                    onboarding.updateForm({
                      age: raw === '' ? '' : Number(raw),
                    });
                    onboarding.updateSchoolingSuggestion();
                  }}
                  className={inputClass}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <FieldLabel>Objetivo no app</FieldLabel>
                <select
                  value={form.objective}
                  onChange={(event) => onboarding.updateForm({ objective: event.target.value })}
                  className={`${inputClass} select-arrow appearance-none pr-10`} aria-label="Objetivo no app"
                >
                  {onboarding.objectives.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <FieldLabel>
                  Escolaridade{' '}
                  <span className="font-medium normal-case tracking-normal text-duo-text/70 dark:text-duo-text-dark/60">
                    (sugerida pela idade)
                  </span>
                </FieldLabel>
                <select
                  value={form.schooling}
                  onChange={(event) =>
                    onboarding.updateForm({ schooling: event.target.value, schoolingTouched: true })
                  }
                  className={`${inputClass} select-arrow appearance-none pr-10`}
                  aria-label="Escolaridade"
                >
                  {onboarding.schoolingOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <fieldset>
              <legend className="text-xs font-bold uppercase tracking-wide text-duo-text/75 dark:text-duo-text-dark/65 mb-2">
                Temas de interesse{' '}
                <span className="font-medium normal-case tracking-normal text-duo-text/70 dark:text-duo-text-dark/60">
                  (até 5, opcional)
                </span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {onboarding.interestOptions.map((interest) => {
                  const selected = form.interests.includes(interest.id);
                  return (
                    <button
                      key={interest.id}
                      type="button"
                      onClick={() => onboarding.toggleInterest(interest.id)}
                      aria-pressed={selected}
                      className={`min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors ${optionClass(selected)}`}
                    >
                      {interest.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {onboarding.error && (
              <div
                role="alert"
                className="rounded-2xl border-2 border-duo-red/40 bg-duo-red/10 text-duo-red dark:text-red-400 px-4 py-3 text-sm font-extrabold"
              >
                {onboarding.error}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <button type="submit" className={`${primaryButton} sm:flex-1`}>
                {isEditing ? 'Continuar edição' : 'Continuar'}
              </button>
              {isEditing && (
                <button type="button" onClick={onboarding.save} className={secondaryButton}>
                  Salvar alterações
                </button>
              )}
            </div>
          </form>
        )}

        {step === 2 && (
          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-4">
              <LumiAvatar
                avatar={form.avatar}
                alt="Prévia do avatar"
                className="w-32 h-32 sm:w-36 sm:h-36 shrink-0 rounded-2xl shadow-md"
              />
              <div className="min-w-0">
                <h1 className="font-semibold text-xl sm:text-2xl leading-tight text-duo-text dark:text-duo-text-dark">
                  Personalize seu avatar
                </h1>
                <p className="text-sm font-medium text-duo-text/75 dark:text-duo-text-dark/65 leading-snug mt-0.5">
                  Escolha a cor do Lumi, a roupa e os acessórios como preferir.
                </p>
              </div>
            </div>

            {onboarding.avatarOptions.map((group) => (
              <fieldset key={group.id}>
                <legend className="text-xs font-bold uppercase tracking-wide text-duo-text/75 dark:text-duo-text-dark/65 mb-2">
                  {group.label}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {group.options.map((option) => {
                    const selected = form.avatar[group.id] === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => onboarding.setAvatar(group.id, option.id)}
                        aria-pressed={selected}
                        className={`inline-flex items-center gap-2 min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors ${optionClass(selected)}`}
                      >
                        {option.swatch && (
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0 ring-1 ring-black/15"
                            style={{ backgroundColor: option.swatch }}
                            aria-hidden="true"
                          />
                        )}
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}

            <div className="flex flex-col sm:flex-row gap-3">
              <button type="button" onClick={onboarding.backToProfile} className={secondaryButton}>
                Voltar
              </button>
              {isEditing && (
                <button type="button" onClick={onboarding.save} className={secondaryButton}>
                  Salvar alterações
                </button>
              )}
              <button
                type="button"
                onClick={onboarding.confirmAvatar}
                className={`${primaryButton} flex-1`}
              >
                {isEditing ? 'Continuar edição' : 'Continuar'}
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="p-5 sm:p-6 space-y-4">
            <div>
              <h1 className="font-semibold text-xl sm:text-2xl leading-tight text-duo-text dark:text-duo-text-dark">
                Qual quadro vamos começar?
              </h1>
              <p className="text-sm font-semibold text-duo-text/75 dark:text-duo-text-dark/65">
                Você poderá trocar depois.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ui.boards.map((board) => (
                <button
                  key={board.id}
                  type="button"
                  onClick={() => {
                    onboarding.choose();
                    ui.openBoard(board);
                  }}
                  className={`flex items-center gap-3 text-left rounded-2xl border-2 border-duo-border dark:border-duo-border-dark bg-duo-bg dark:bg-duo-bg-dark p-4 board-hover ${boardClass(board.kind)}`}
                >
                  <span className="w-10 h-10 shrink-0 rounded-xl border-2 flex items-center justify-center board-icon">
                    <BoardIcon kind={board.kind} />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-extrabold">{boardLabel(board.kind)}</span>
                    <span className="block text-xs font-semibold text-duo-text/75 dark:text-duo-text-dark/65">
                      {boardDescription(board.kind)}
                    </span>
                  </span>
                </button>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button type="button" onClick={onboarding.backToAvatar} className={secondaryButton}>
                Voltar
              </button>
              <button
                type="button"
                onClick={onboarding.choose}
                className={`${secondaryButton} flex-1`}
              >
                {isEditing ? 'Salvar e ir para o início' : 'Escolher depois'}
              </button>
            </div>
          </div>
        )}

        {DISPLAY_STEPS.includes(step) && (
          <div className="px-5 sm:px-6 pb-5 text-center text-xs font-extrabold uppercase tracking-wide text-duo-text/70 dark:text-duo-text-dark/55">
            Etapa {step} de 4
          </div>
        )}
      </div>
    </div>
  );
}

const inputClass =
  'w-full rounded-2xl border-2 border-duo-border dark:border-duo-border-dark bg-duo-bg dark:bg-duo-bg-dark px-4 py-3 text-sm font-bold focus:border-duo-blue';

const secondaryButton =
  'w-full sm:w-auto rounded-2xl border-2 border-duo-border dark:border-duo-border-dark px-6 py-3 text-sm font-extrabold hover:border-duo-blue transition-colors';

function FieldLabel({ children }) {
  return (
    <span className="block text-xs font-bold uppercase tracking-wide text-duo-text/75 dark:text-duo-text-dark/65 mb-1">
      {children}
    </span>
  );
}

function StepLabel({ index, current, label }) {
  return (
    <span
      className={`text-xs font-extrabold uppercase tracking-wide ${
        current >= index ? 'text-duo-blue dark:text-duo-blue-dark' : 'text-duo-text/65 dark:text-duo-text-dark/65'
      }`}
    >
      {label}
    </span>
  );
}

function StepBar({ value }) {
  return (
    <span className="flex-1 h-1 rounded-full bg-duo-border dark:bg-duo-border-dark overflow-hidden">
      <span
        className="block h-full bg-duo-blue dark:bg-duo-blue-dark transition-[width] duration-500"
        style={{ width: `${value}%` }}
      />
    </span>
  );
}
