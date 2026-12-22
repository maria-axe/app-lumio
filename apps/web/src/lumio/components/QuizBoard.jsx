import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { sendQuiz } from '../lib/api.js';
import {
  canListen,
  canSpeak,
  createRecognition,
  getSpeakingTarget,
  playCorrect,
  playWrong,
  playWin,
  speak,
  stopSpeaking,
} from '../lib/sound.js';
import { matchSpeech } from '../lib/speechMatch.js';
import { XP_PER_CORRECT, XP_ROUND_BONUS } from '../contexts/ProgressContext.jsx';
import { useOnboarding } from '../contexts/OnboardingContext.jsx';
import { useProgress } from '../contexts/ProgressContext.jsx';
import { useLevels } from '../contexts/LevelsContext.jsx';
import { useNavigation } from '../contexts/NavigationContext.jsx';
import { usePreferences } from '../contexts/PreferencesContext.jsx';
import { ROUND_STATUS, useQuizRound } from '../lib/useQuizRound.js';
import {
  ErrorState,
  Feedback,
  LoadingState,
  MascotBubble,
  Options,
  RoundProgress,
  RoundResult,
} from './BoardUi.jsx';

const ROUND_SIZE = 5;
const EMPTY_ARRAY = [];

export default function QuizBoard({ subject: initialSubject, clearSignal = 0 }) {
  const onboarding = useOnboarding();
  const preferences = usePreferences();
  const navigation = useNavigation();
  const levels = useLevels();
  const ui = useMemo(
    () => ({ ...preferences, ...navigation, ...levels }),
    [preferences, navigation, levels]
  );
  const progress = useProgress();

  const subject = initialSubject;
  const level = ui.level(subject);
  const subjectMeta = ui.subject(subject);
  const audioSupported = canSpeak();
  const isListening = subjectMeta.type !== 'general';

  const { state, dispatch } = useQuizRound();
  const { data, selected, checked, current, answered, score, roundXp, xpGain, error, status } =
    state;
  const loading = status === ROUND_STATUS.LOADING;
  const finished = status === ROUND_STATUS.FINISHED;

  const question = data?.question || '';
  const audio = data?.audio || '';
  const options = data?.options ?? EMPTY_ARRAY;
  const correctIndex = Number.isInteger(data?.correctIndex) ? data.correctIndex : -1;
  const translation = data?.translation || '';
  const explanation = data?.explanation || '';

  const [transcript, setTranscript] = useState('');
  const [speechResult, setSpeechResult] = useState(null);
  const [speechError, setSpeechError] = useState('');
  const [speechAttempted, setSpeechAttempted] = useState(false);
  const [listening, setListening] = useState(false);

  const askedRef = useRef([]);
  const controllerRef = useRef(null);
  const recognitionRef = useRef(null);
  const transcriptRef = useRef('');
  const startedRef = useRef(false);
  const startRoundRef = useRef(null);
  const levelRef = useRef(level);
  const subjectRef = useRef(subject);

  const speakingTarget = getSpeakingTarget(question);
  const speechMatch = useMemo(
    () => matchSpeech(transcript, speakingTarget),
    [speakingTarget, transcript]
  );
  const isSpeakingQuestion = Boolean(speakingTarget);
  const speechMatchedCount = speechMatch.words.filter((word) => word.matched).length;
  const speechWordCount = speechMatch.words.length;
  const speechPercent = Math.round(speechMatch.score * 100);
  const showSpeechMatch =
    isSpeakingQuestion && speechWordCount > 0 && (listening || speechAttempted);
  const speechWordClass = (matched) => {
    if (matched) return 'text-duo-green dark:text-duo-green-dark';
    if (!listening && speechAttempted) return 'text-duo-red dark:text-red-400';
    return 'text-duo-text dark:text-duo-text-dark';
  };
  const isCorrect = isSpeakingQuestion ? speechResult === true : selected === correctIndex;
  const accuracy = Math.round((score / ROUND_SIZE) * 100);

  const speakAudio = useCallback(
    (text = audio) => {
      if (!isListening || !text || !audioSupported) return;
      speak(text, subjectMeta.speechLang || 'en-US', ui.sound);
    },
    [audio, audioSupported, isListening, subjectMeta.speechLang, ui.sound]
  );

  const stopRecognition = useCallback(() => {
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    if (!recognition) return;
    recognition.onstart = null;
    recognition.onresult = null;
    recognition.onerror = null;
    recognition.onend = null;
    try {
      recognition.abort();
    } catch {
      // Reconhecimento já encerrado.
    }
    setListening(false);
  }, []);

  const loadQuestion = useCallback(async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    dispatch({ type: 'START_LOADING' });
    transcriptRef.current = '';
    setTranscript('');
    setSpeechResult(null);
    setSpeechError('');
    setSpeechAttempted(false);
    stopSpeaking();
    stopRecognition();

    try {
      const payload = await sendQuiz({
        level,
        subject,
        asked: askedRef.current.slice(-20),
        profile: onboarding.profile,
        signal: controller.signal,
      });
      if (controllerRef.current !== controller) return;

      dispatch({
        type: 'LOAD_SUCCESS',
        data: {
          question: payload.question || '',
          audio: payload.audio || '',
          options: Array.isArray(payload.options) ? payload.options : [],
          correctIndex: Number.isInteger(payload.correctIndex) ? payload.correctIndex : -1,
          translation: payload.translation || '',
          explanation: payload.explanation || '',
        },
      });
      if (payload.question) {
        askedRef.current = [...askedRef.current, payload.question].slice(-20);
      }
      if (isListening && payload.audio) speakAudio(payload.audio);
    } catch (err) {
      if (err?.name === 'AbortError' || controllerRef.current !== controller) return;
      dispatch({ type: 'LOAD_ERROR', error: err.message || 'Erro ao gerar desafio' });
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }
    }
  }, [dispatch, isListening, level, onboarding.profile, speakAudio, stopRecognition, subject]);

  const startRound = useCallback(() => {
    dispatch({ type: 'RESET' });
    loadQuestion();
  }, [dispatch, loadQuestion]);
  startRoundRef.current = startRound;

  useEffect(() => {
    startedRef.current = true;
    startRoundRef.current?.();
  }, []);

  useEffect(() => {
    if (clearSignal > 0) {
      askedRef.current = [];
      startRoundRef.current?.();
    }
  }, [clearSignal]);

  useEffect(() => {
    if (levelRef.current !== level) {
      levelRef.current = level;
      if (startedRef.current) startRound();
    }
  }, [level, startRound]);

  useEffect(() => {
    if (subjectRef.current !== subject) {
      subjectRef.current = subject;
      askedRef.current = [];
      stopSpeaking();
      if (startedRef.current) startRound();
    }
  }, [subject, startRound]);

  useEffect(
    () => () => {
      controllerRef.current?.abort();
      stopSpeaking();
      stopRecognition();
    },
    [stopRecognition]
  );

  const finishAnswer = useCallback(
    (correct) => {
      dispatch({ type: 'CHECK_ANSWER', correct, xp: XP_PER_CORRECT });
      stopSpeaking();
      stopRecognition();
      if (correct) {
        progress.addXp(subject, XP_PER_CORRECT);
        playCorrect(ui.sound);
      } else {
        playWrong(ui.sound);
      }
    },
    [dispatch, progress, stopRecognition, subject, ui.sound]
  );

  const check = () => {
    if (checked || loading) return;
    if (isSpeakingQuestion ? speechResult === null : selected === null) return;
    finishAnswer(isCorrect);
  };

  const startListening = useCallback(() => {
    if (!isSpeakingQuestion || !canListen() || listening || checked || loading) return;

    stopRecognition();
    transcriptRef.current = '';
    setTranscript('');
    setSpeechResult(null);
    setSpeechError('');
    setSpeechAttempted(false);

    const recognition = createRecognition(subjectMeta.speechLang || 'en-US');
    if (!recognition) return;

    recognition.interimResults = true;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => {
      if (recognitionRef.current !== recognition) return;

      recognitionRef.current = null;
      setListening(false);

      const heard = transcriptRef.current.trim();
      if (heard) {
        const match = matchSpeech(heard, speakingTarget);
        setSpeechResult(match.passed);
        setSpeechAttempted(true);
      }
    };
    recognition.onerror = (event) => {
      if (event.error === 'no-speech') {
        setSpeechError('Não ouvi nada. Tente falar mais perto do microfone.');
      } else if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setSpeechError('Permita o uso do microfone para fazer este exercício.');
      } else {
        setSpeechError('Não consegui captar sua fala. Tente novamente.');
      }
    };
    recognition.onresult = (event) => {
      if (recognitionRef.current !== recognition) return;

      const results = Array.from(event.results);
      const heard = results
        .map((result) => result[0]?.transcript ?? '')
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();

      transcriptRef.current = heard;
      setTranscript(heard);

      if (!results.some((result) => result.isFinal)) return;

      const match = matchSpeech(heard, speakingTarget);
      setSpeechResult(match.passed);
      setSpeechAttempted(true);
      finishAnswer(match.passed);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setListening(false);
      setSpeechError('Não foi possível iniciar o microfone. Tente novamente.');
    }
  }, [
    checked,
    finishAnswer,
    isSpeakingQuestion,
    listening,
    loading,
    speakingTarget,
    stopRecognition,
    subjectMeta.speechLang,
  ]);

  const next = async () => {
    if (finished) return;
    if (current >= ROUND_SIZE) {
      dispatch({ type: 'FINISH_ROUND', bonusXp: XP_ROUND_BONUS });
      progress.addXp(subject, XP_ROUND_BONUS);
      progress.registerPractice(subject);
      playWin(ui.sound);
      return;
    }
    await loadQuestion();
  };

  return (
    <div className="flex flex-col min-h-0 flex-1">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-3 sm:px-5 py-3 border-b-2 border-duo-border dark:border-duo-border-dark">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-duo-blue/15 border-2 border-duo-blue/30 flex items-center justify-center overflow-hidden shrink-0">
            <img src={onboarding.mascot} alt="" width="36" height="36" className="w-7 h-7 mascot" />
          </div>
          <div className="min-w-0">
            <p className="font-extrabold leading-tight">Idiomas · {subjectMeta.label}</p>
            <p className="text-xs font-semibold text-duo-text/75 dark:text-duo-text-dark/65">
              Nível: {level}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto min-w-0">
          {isListening && (
            <div className="relative flex-1 sm:flex-none min-w-[7rem]">
              <select
                value={level}
                onChange={(event) => ui.setLevel(subject, event.target.value)}
                aria-label="Nível"
                className="w-full sm:w-auto appearance-none bg-white dark:bg-duo-surface-dark border-2 border-duo-border dark:border-duo-border-dark rounded-xl px-2.5 py-1.5 pr-7 text-xs font-extrabold uppercase tracking-wide"
              >
                {ui.levelOptions.map((option) => (
                  <option key={option.id} value={option.id} disabled={!option.allowed}>
                    {option.label}
                  </option>
                ))}
              </select>
              <svg
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </div>
          )}
          {isListening && (
            <div className="flex items-center gap-1 p-1 rounded-xl border-2 border-duo-border dark:border-duo-border-dark bg-white/60 dark:bg-duo-surface-dark/60">
              {ui.subjects.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => ui.setBoardSubject(ui.activeBoard, item.id)}
                  title={item.label}
                  aria-label={item.label}
                  aria-pressed={subject === item.id}
                  disabled={item.type === 'general'}
                  className={`min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 flex items-center justify-center gap-1 px-2 py-1.5 sm:px-1.5 sm:py-1 rounded-lg border border-transparent hover:border-duo-blue/40 transition disabled:opacity-40 ${
                    subject === item.id ? 'bg-duo-blue/15 border-duo-blue/50' : ''
                  }`}
                >
                  <span>{item.flag || ''}</span>
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={ui.closeBoard}
            title="Voltar aos quadros"
            aria-label="Voltar aos quadros"
            className="btn-3d icon-btn w-9 h-9 flex items-center justify-center rounded-xl border-2 border-duo-border dark:border-duo-border-dark text-duo-text dark:text-duo-text-dark hover:text-duo-red hover:border-duo-red/60"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <RoundProgress
        subject={subject}
        current={current}
        answered={answered}
        total={ROUND_SIZE}
        label={subjectMeta.label}
      />

      <div className="flex-1 overflow-y-auto scroll-area px-4 sm:px-5 py-4 bg-[#FCFCFC] dark:bg-duo-bg-dark transition-colors">
        <div className="mx-auto w-full max-w-3xl h-full flex flex-col">
          {loading && (
            <LoadingState
              mascot={onboarding.mascot}
              title="Gerando desafio..."
              hint="O mascote está preparando uma pergunta."
            />
          )}

          {!loading && error && <ErrorState error={error} onRetry={loadQuestion} />}

          {!loading && !error && finished && (
            <RoundResult
              score={score}
              total={ROUND_SIZE}
              roundXp={roundXp}
              subject={subject}
              accuracy={accuracy}
              onRestart={startRound}
              showConfetti={score === ROUND_SIZE || progress.subjectGoalReached(subject)}
            />
          )}

          {!loading && !error && !finished && question && (
            <div className="space-y-4">
              <MascotBubble mascot={onboarding.mascot}>{question}</MascotBubble>

              {audio && (
                <button
                  type="button"
                  onClick={() => speakAudio()}
                  disabled={!audioSupported}
                  data-action="speak"
                  title={
                    audioSupported ? 'Ouvir novamente' : 'Áudio não disponível neste navegador'
                  }
                  aria-label="Ouvir a frase"
                  className="btn-action w-full flex items-center justify-center gap-3 rounded-2xl bg-duo-blue text-white dark:bg-duo-blue-dark dark:text-slate-950 border-b-4 border-duo-blue-dark dark:border-duo-border-dark px-6 py-4 hover:brightness-105 active:border-b-0 active:translate-y-1 transition disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:brightness-100 disabled:active:translate-y-0"
                >
                  <svg
                    className="w-6 h-6"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M11 5 6 9H2v6h4l5 4V5Z" />
                    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                    <path d="M18.5 5.5a9 9 0 0 0 0 13" />
                  </svg>
                  <span className="font-extrabold uppercase tracking-wide text-sm">
                    {audioSupported ? 'Ouvir' : 'Áudio indisponível'}
                  </span>
                </button>
              )}

              {isSpeakingQuestion ? (
                <div className="space-y-3">
                  <p className="text-sm font-bold text-duo-text/60 dark:text-duo-text-dark/60">
                    Diga a frase acima com naturalidade. Pequenos deslizes são tolerados.
                  </p>
                  {showSpeechMatch && (
                    <div className="rounded-2xl border-2 border-duo-border dark:border-duo-border-dark bg-white dark:bg-duo-surface-dark p-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-extrabold uppercase tracking-wide text-duo-text/75 dark:text-duo-text-dark/65">
                          Sua pronúncia
                        </p>
                        <p className="text-xs font-extrabold text-duo-text/75 dark:text-duo-text-dark/65">
                          {speechMatchedCount}/{speechWordCount}
                        </p>
                      </div>
                      <p className="mt-2 text-base sm:text-lg font-extrabold leading-relaxed break-words">
                        {speechMatch.words.map((word, index) => (
                          <span
                            key={`${word.text}-${index}`}
                            className={speechWordClass(word.matched)}
                          >
                            {word.text}
                            {index < speechWordCount - 1 ? ' ' : ''}
                          </span>
                        ))}
                      </p>
                      <p className="mt-2 text-xs sm:text-sm font-bold text-duo-text/60 dark:text-duo-text-dark/60">
                        {listening
                          ? `Reconhecendo: ${speechMatchedCount} de ${speechWordCount} palavras.`
                          : `Você acertou ${speechMatchedCount} de ${speechWordCount} palavras (${speechPercent}%).`}
                      </p>
                      <p className="sr-only" aria-live="polite">
                        {!listening && speechAttempted
                          ? `Resultado da fala: você acertou ${speechMatchedCount} de ${speechWordCount} palavras, ${speechPercent} por cento.`
                          : ''}
                      </p>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={startListening}
                    disabled={!canListen() || listening || checked || loading}
                    data-action="speak-answer"
                    aria-label="Falar a frase"
                    className="btn-action w-full flex items-center justify-center gap-3 rounded-2xl bg-duo-blue text-white dark:bg-duo-blue-dark dark:text-slate-950 border-b-4 border-duo-blue-dark dark:border-duo-border-dark px-6 py-4 hover:brightness-105 active:border-b-0 active:translate-y-1 transition disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:brightness-100 disabled:active:translate-y-0"
                  >
                    <svg
                      className="w-6 h-6"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect x="9" y="2" width="6" height="12" rx="3" />
                      <path d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8" />
                    </svg>
                    <span className="font-extrabold uppercase tracking-wide text-sm">
                      {listening
                        ? 'Ouvindo...'
                        : canListen()
                          ? 'Falar frase'
                          : 'Microfone indisponível'}
                    </span>
                  </button>
                  {speechError && (
                    <p className="text-sm font-bold text-duo-red" role="alert">
                      {speechError}
                    </p>
                  )}
                  {transcript && (
                    <p className="text-sm font-semibold text-duo-text/70 dark:text-duo-text-dark/70">
                      Você disse:{' '}
                      <strong className="text-duo-text dark:text-duo-text-dark">
                        “{transcript}”
                      </strong>
                    </p>
                  )}
                </div>
              ) : (
                <Options
                  options={options}
                  selected={selected}
                  checked={checked}
                  correctIndex={correctIndex}
                  onChoose={(index) => {
                    if (loading || checked) return;
                    dispatch({ type: 'SELECT_OPTION', index });
                  }}
                />
              )}
            </div>
          )}
        </div>
      </div>

      {!loading && !error && !finished && question && (
        <Feedback
          checked={checked}
          isCorrect={isCorrect}
          explanation={explanation}
          noteLabel={isSpeakingQuestion ? 'Você disse' : 'Tradução'}
          note={isSpeakingQuestion ? transcript : translation}
          xpGain={xpGain}
          checkDisabled={isSpeakingQuestion ? speechResult === null : selected === null}
          onCheck={check}
          onNext={next}
          nextLabel={current >= ROUND_SIZE ? 'Ver resultado' : 'Continuar'}
        />
      )}
    </div>
  );
}
