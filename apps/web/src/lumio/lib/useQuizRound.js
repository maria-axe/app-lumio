import { useReducer } from 'react';

export const ROUND_STATUS = {
  IDLE: 'idle',
  LOADING: 'loading',
  READY: 'ready',
  ERROR: 'error',
  FINISHED: 'finished',
};

export const initialQuizRoundState = {
  status: ROUND_STATUS.IDLE,
  error: '',
  data: null,
  selected: null,
  checked: false,
  current: 0,
  answered: 0,
  score: 0,
  roundXp: 0,
  xpGain: 0,
};

/**
 * Máquina de estados compartilhada pelo ciclo de uma rodada.
 * Cada ação representa uma transição explícita, evitando combinações
 * impossíveis entre flags independentes (ex.: loading + finished).
 */
export function quizRoundReducer(state, action) {
  switch (action.type) {
    case 'START_LOADING':
      return {
        ...state,
        status: ROUND_STATUS.LOADING,
        error: '',
        data: null,
        selected: null,
        checked: false,
        xpGain: 0,
      };
    case 'LOAD_SUCCESS': {
      const current = Number.isInteger(action.current) ? action.current : state.current + 1;
      return {
        ...state,
        status: ROUND_STATUS.READY,
        error: '',
        data: action.data ?? null,
        selected: null,
        checked: false,
        xpGain: 0,
        current,
      };
    }
    case 'LOAD_ERROR':
      return {
        ...state,
        status: ROUND_STATUS.ERROR,
        error: action.error || 'Erro ao carregar',
        data: null,
      };
    case 'SELECT_OPTION':
      if (state.checked || state.status !== ROUND_STATUS.READY) return state;
      return { ...state, selected: action.index };
    case 'CHECK_ANSWER': {
      if (state.checked || state.status === ROUND_STATUS.FINISHED) return state;
      const correct = Boolean(action.correct);
      const xp = Number.isFinite(action.xp) ? action.xp : 0;
      return {
        ...state,
        checked: true,
        answered: state.answered + 1,
        score: state.score + (correct ? 1 : 0),
        roundXp: state.roundXp + (correct ? xp : 0),
        xpGain: correct ? xp : 0,
      };
    }
    case 'NEXT_QUESTION':
      return {
        ...state,
        current: state.current + 1,
        selected: null,
        checked: false,
        xpGain: 0,
      };
    case 'FINISH_ROUND': {
      const bonusXp = Number.isFinite(action.bonusXp) ? action.bonusXp : 0;
      return { ...state, status: ROUND_STATUS.FINISHED, roundXp: state.roundXp + bonusXp };
    }
    case 'RESET':
      return { ...initialQuizRoundState };
    default:
      return state;
  }
}

export function useQuizRound() {
  const [state, dispatch] = useReducer(quizRoundReducer, initialQuizRoundState);
  return { state, dispatch };
}
