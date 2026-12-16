import { HttpError, json, readJson } from './http.js';
import {
  handleChat,
  handleQuiz,
  handleMaterias,
  handleCuriosidades,
  handleDialogos,
  handlePlacementStart,
  handlePlacementFinish,
  ApiHttpError,
} from '../server/api-handlers.js';

export async function handleApi(request, env) {
  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }

  let body;
  try {
    body = await readJson(request);
  } catch (error) {
    if (error instanceof HttpError) return json({ error: error.message }, error.status);
    throw error;
  }

  try {
    switch (new URL(request.url).pathname) {
      case '/api/chat':
        return json(await handleChat(body, { env, signal: request.signal }));
      case '/api/quiz':
        return json(await handleQuiz(body, { env, signal: request.signal }));
      case '/api/materias':
        return json(await handleMaterias(body, { env, signal: request.signal }));
      case '/api/curiosidades':
        return json(await handleCuriosidades(body, { env, signal: request.signal }));
      case '/api/dialogos':
        return json(await handleDialogos(body, { env, signal: request.signal }));
      case '/api/placement/start':
        return json(await handlePlacementStart(body, { env, signal: request.signal }));
      case '/api/placement/finish':
        return json(await handlePlacementFinish(body, { env }));
      default:
        return json({ error: 'Not found' }, 404);
    }
  } catch (error) {
    if (error instanceof ApiHttpError) {
      return json({ error: error.message }, error.status);
    }
    throw error;
  }
}
