import { DIALOG_SUBJECTS } from './services/dialogos.js';
import { SUBJECTS, resolveLevel, resolveSubject } from './prompts.js';
import { cleanList } from './services/student-context.js';
import { hasAiKey, missingAiKeyError } from './services/ai-keys.js';
import { generateReply, GeminiError } from './services/gemini.js';
import { generateQuiz, QuizError } from './services/quiz.js';
import { generateMaterias, MateriasError } from './services/materias.js';
import { generateCuriosidade, CuriosidadesError } from './services/curiosidades.js';
import { generateDialogo, DialogosError } from './services/dialogos.js';
import { generatePlacement, gradePlacement, PlacementError } from './services/placement.js';

export class ApiHttpError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'ApiHttpError';
    this.status = status;
  }
}

function clean(value, max = 80) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').slice(0, max) : '';
}

function requireAiKey(env) {
  if (!hasAiKey(env)) throw new ApiHttpError(500, missingAiKeyError());
}

function asObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

export async function handleChat(body, { env = process.env, signal } = {}) {
  const data = asObject(body);
  const { messages } = data;
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new ApiHttpError(400, 'messages array required');
  }
  requireAiKey(env);

  try {
    const reply = await generateReply({
      messages,
      level: resolveLevel(data.level, data.profile),
      subject: resolveSubject(data.subject),
      profile: data.profile,
      apiKey: env.GEMINI_API_KEY,
      signal,
      env,
    });
    return { reply };
  } catch (error) {
    if (error instanceof GeminiError) throw new ApiHttpError(502, 'AI request failed');
    throw error;
  }
}

export async function handleQuiz(body, { env = process.env, signal } = {}) {
  const data = asObject(body);
  requireAiKey(env);
  try {
    return await generateQuiz({
      level: resolveLevel(data.level, data.profile),
      subject: resolveSubject(data.subject),
      asked: cleanList(data.asked, 20, 160),
      profile: data.profile,
      apiKey: env.GEMINI_API_KEY,
      signal,
      env,
    });
  } catch (error) {
    if (error instanceof QuizError) throw new ApiHttpError(502, 'AI request failed');
    throw error;
  }
}

export async function handleMaterias(body, { env = process.env, signal } = {}) {
  const data = asObject(body);
  requireAiKey(env);
  try {
    return await generateMaterias({
      subject: data.subject,
      asked: cleanList(data.asked, 20, 160),
      profile: data.profile,
      apiKey: env.GEMINI_API_KEY,
      signal,
      env,
    });
  } catch (error) {
    if (error instanceof MateriasError) throw new ApiHttpError(502, 'AI request failed');
    throw error;
  }
}

export async function handleCuriosidades(body, { env = process.env, signal } = {}) {
  const data = asObject(body);
  requireAiKey(env);
  try {
    return await generateCuriosidade({
      asked: cleanList(data.asked ?? data.seen, 20, 160),
      profile: data.profile,
      apiKey: env.GEMINI_API_KEY,
      signal,
      env,
    });
  } catch (error) {
    if (error instanceof CuriosidadesError) throw new ApiHttpError(502, 'AI request failed');
    throw error;
  }
}

export async function handleDialogos(body, { env = process.env, signal } = {}) {
  const data = asObject(body);
  requireAiKey(env);
  try {
    const subject = Object.hasOwn(DIALOG_SUBJECTS, data.subject) ? data.subject : 'english';
    const level = resolveLevel(clean(data.level, 20) || 'B1', data.profile);
    return await generateDialogo({
      subject,
      level,
      used: cleanList(data.used ?? data.asked, 12, 80),
      profile: data.profile,
      apiKey: env.GEMINI_API_KEY,
      signal,
      env,
    });
  } catch (error) {
    if (error instanceof DialogosError) throw new ApiHttpError(502, 'AI request failed');
    throw error;
  }
}

export async function handlePlacementStart(body, { env = process.env, signal } = {}) {
  const data = asObject(body);
  requireAiKey(env);
  if (!Object.hasOwn(SUBJECTS, data.subject)) {
    throw new ApiHttpError(400, 'valid subject required');
  }
  try {
    return await generatePlacement({
      subject: data.subject,
      profile: data.profile,
      apiKey: env.GEMINI_API_KEY,
      signal,
      env,
    });
  } catch (error) {
    if (error instanceof PlacementError) {
      throw new ApiHttpError(error.status || 502, error.message);
    }
    throw new ApiHttpError(502, 'AI request failed');
  }
}

export async function handlePlacementFinish(body, { env = process.env } = {}) {
  const data = asObject(body);
  try {
    return await gradePlacement({ token: data.token, answers: data.answers, env });
  } catch (error) {
    if (error instanceof PlacementError) {
      throw new ApiHttpError(error.status || 400, error.message);
    }
    throw error;
  }
}
