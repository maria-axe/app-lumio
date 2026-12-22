let activeAuthHeaders = {
  'x-user-role': 'ADMIN',
  'x-user-plan': 'PRO',
  'x-user-id': 'demo-owner',
};

export function setActiveAuthHeaders(headers) {
  activeAuthHeaders = { ...activeAuthHeaders, ...headers };
}

function friendlyHttpError(status, fallbackMessage) {
  if (status === 402) {
    return 'Seus créditos de IA acabaram. Recarregue na Central de Governança para continuar.';
  }
  if (status === 403) {
    return 'Você não tem permissão para usar este recurso no plano ou perfil atual.';
  }
  if (status === 429) {
    return 'Muitas solicitações em sequência. Aguarde alguns segundos e tente novamente.';
  }
  if (status === 502 || status === 503 || status === 504) {
    return 'Não foi possível conectar ao servidor de IA. Verifique se a API está ativa e tente novamente.';
  }
  if (status >= 500) {
    return 'O servidor encontrou um erro inesperado. Tente novamente em instantes.';
  }
  return fallbackMessage;
}

async function readErrorMessage(response, fallbackMessage) {
  const data = await response.json().catch(() => ({}));
  return data.error || data.message || friendlyHttpError(response.status, fallbackMessage);
}

async function safeFetch(url, options) {
  try {
    return await fetch(url, options);
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    throw new Error(
      'Sem conexão com o servidor de estudos. Verifique sua internet ou se a API está ativa.'
    );
  }
}

async function post(path, body, fallbackMessage, signal) {
  const response = await safeFetch(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...activeAuthHeaders,
    },
    body: JSON.stringify(body),
    signal,
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response, fallbackMessage));
  }
  return response.json().catch(() => ({}));
}

export async function sendChat({ messages, level, subject = 'english', profile, signal }) {
  const data = await post(
    '/api/chat',
    { messages, level, subject, profile },
    'Erro no servidor',
    signal,
  );
  return data.reply;
}

export async function streamChat({
  messages,
  level,
  subject = 'english',
  profile,
  signal,
  onToken,
}) {
  const response = await safeFetch('/api/chat/stream', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...activeAuthHeaders,
    },
    body: JSON.stringify({ messages, level, subject, profile }),
    signal,
  });

  if (!response.ok || !response.body) {
    throw new Error(
      await readErrorMessage(
        response,
        'Não foi possível iniciar a conversa com a IA. Tente novamente em instantes.'
      )
    );
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullReply = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const events = buffer.split('\n\n');
    buffer = events.pop() ?? '';

    for (const rawEvent of events) {
      const dataLine = rawEvent
        .split('\n')
        .find((line) => line.startsWith('data: '));
      if (!dataLine) continue;

      const parsed = JSON.parse(dataLine.slice(6));
      if (parsed.type === 'token') {
        fullReply += parsed.token;
        onToken?.(fullReply, parsed.token);
      } else if (parsed.type === 'done') {
        fullReply = parsed.reply ?? fullReply;
      } else if (parsed.type === 'error') {
        throw new Error(parsed.error || 'Erro ao gerar resposta');
      }
    }
  }

  return fullReply;
}

export async function sendQuiz({ level, subject = 'english', asked = [], profile, signal }) {
  return post('/api/quiz', { level, subject, asked, profile }, 'Erro ao gerar desafio', signal);
}

export async function sendMaterias({ subject, asked = [], profile, signal }) {
  return post('/api/materias', { subject, asked, profile }, 'Erro ao gerar exercício', signal);
}

export async function sendCuriosidade({ asked = [], profile, signal }) {
  return post('/api/curiosidades', { asked, profile }, 'Erro ao gerar curiosidade', signal);
}

export async function sendDialogo({ subject, level, used = [], profile, signal }) {
  return post('/api/dialogos', { subject, level, used, profile }, 'Erro ao gerar diálogo', signal);
}

export async function startPlacement({ subject, profile, signal }) {
  return post('/api/placement/start', { subject, profile }, 'Erro ao gerar teste de nível', signal);
}

export async function finishPlacement({ token, answers, signal }) {
  return post('/api/placement/finish', { token, answers }, 'Erro ao calcular nível', signal);
}
