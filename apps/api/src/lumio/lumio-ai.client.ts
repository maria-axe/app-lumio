import { createHmac } from 'node:crypto';

export interface ChatInput {
  messages?: Array<{ role?: string; content?: string }>;
  level?: string;
  subject?: string;
  profile?: { name?: string; age?: number; objective?: string; schooling?: string };
}

function extractJson(raw: string): unknown {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?/i, '')
    .replace(/```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

export async function generateLlmText(
  systemPrompt: string,
  userPrompt: string,
  expectJson = false,
): Promise<{ text: string; provider: string }> {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    try {
      const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: {
            temperature: 0.7,
            ...(expectJson ? { responseMimeType: 'application/json' } : {}),
          },
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) return { text, provider: model };
      }
    } catch {
      // fallback to Groq or deterministic local response
    }
  }

  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    try {
      const model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.7,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          ...(expectJson ? { response_format: { type: 'json_object' } } : {}),
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const text = data.choices?.[0]?.message?.content?.trim();
        if (text) return { text, provider: model };
      }
    } catch {
      // fallback to deterministic local response
    }
  }

  return { text: '', provider: 'lumio-local-fallback' };
}

export async function runNativeChat(body: ChatInput): Promise<{ reply: string; model: string }> {
  const subject = body.subject || 'english';
  const level = body.level || 'A2';
  const messages = Array.isArray(body.messages) ? body.messages : [];
  const lastMsg = messages[messages.length - 1]?.content?.trim() || 'Hello!';
  const studentName = body.profile?.name?.trim() || 'estudante';

  const systemPrompt = `Você é o Lumi, tutor amigável da plataforma Lumio.
Idioma-alvo: ${subject}. Nível CEFR do aluno (${studentName}): ${level}.
Responda primeiro de forma natural no idioma-alvo (1 a 3 frases curtas adequadas ao nível ${level}) e, se houver erro gramatical na última mensagem do aluno, dê uma dica rápida e gentil em PT-BR ao final.`;

  const conversationText = messages
    .slice(-8)
    .map((m) => `${m.role === 'assistant' ? 'Lumi' : studentName}: ${m.content ?? ''}`)
    .join('\n');

  const { text, provider } = await generateLlmText(systemPrompt, conversationText || lastMsg, false);
  if (text) {
    return { reply: text, model: provider };
  }

  const fallbackBySubject: Record<string, string> = {
    spanish: `¡Hola ${studentName}! Qué bueno practicar español contigo (${level}). Sobre "${lastMsg}", intenta usar una frase completa hoy — ¿qué te gustaría aprender ahora?`,
    french: `Bonjour ${studentName} ! Ravi de pratiquer le français avec toi (${level}). À propos de "${lastMsg}", essayons une petite phrase ensemble !`,
    english: `Hi ${studentName}! Great to practice English (${level}) with you. Regarding "${lastMsg}", try answering with a complete sentence — what are you studying today?`,
  };
  return {
    reply: fallbackBySubject[subject] ?? fallbackBySubject.english,
    model: provider,
  };
}

export async function runNativeQuiz(body: {
  level?: string;
  subject?: string;
  asked?: string[];
}): Promise<Record<string, unknown>> {
  const subject = body.subject || 'english';
  const level = body.level || 'A2';
  const asked = Array.isArray(body.asked) ? body.asked.join(' | ') : '';

  const systemPrompt = `Gere 1 questão de idioma (${subject}, nível ${level}) em JSON puro:
{"question":"...","audio":"frase curta no idioma-alvo para listening","options":["A","B","C","D"],"correctIndex":0,"translation":"tradução em PT-BR","explanation":"explicação curta em PT-BR"}.
Não repita: ${asked || 'nenhuma'}.`;

  const { text } = await generateLlmText(systemPrompt, `Crie 1 desafio inédito de ${subject} (${level}).`, true);
  if (text) {
    try {
      const parsed = extractJson(text) as Record<string, unknown>;
      if (parsed && typeof parsed.question === 'string' && Array.isArray(parsed.options)) {
        return parsed;
      }
    } catch {
      // use fallback below
    }
  }

  return {
    question: `(${level}) Complete a frase: "She ___ studying TypeScript right now."`,
    audio: 'She is studying TypeScript right now.',
    options: ['is', 'are', 'am', 'be'],
    correctIndex: 0,
    translation: 'Ela está estudando TypeScript agora.',
    explanation: 'Com "she" no Present Continuous usamos "is" + verbo com -ing.',
  };
}

export async function runNativeMaterias(body: {
  subject?: string;
  asked?: string[];
}): Promise<Record<string, unknown>> {
  const subject = body.subject || 'portugues';
  const asked = Array.isArray(body.asked) ? body.asked.join(' | ') : '';

  const systemPrompt = `Gere 1 questão escolar de ${subject} em PT-BR em JSON puro:
{"question":"...","options":["A","B","C","D"],"correctIndex":0,"explanation":"explicação clara em PT-BR"}.
Evite repetir: ${asked || 'nenhuma'}.`;

  const { text } = await generateLlmText(systemPrompt, `Crie 1 questão de ${subject}.`, true);
  if (text) {
    try {
      const parsed = extractJson(text) as Record<string, unknown>;
      if (parsed && typeof parsed.question === 'string' && Array.isArray(parsed.options)) {
        return parsed;
      }
    } catch {
      // use fallback below
    }
  }

  return {
    question: `[${subject.toUpperCase()}] Em "Assistimos ao filme ontem", por que usamos "ao"?`,
    options: [
      'Porque o verbo assistir (ver) exige preposição "a"',
      'Porque filme é palavra feminina',
      'Porque está no passado perfeito',
      'É apenas opcional na língua portuguesa',
    ],
    correctIndex: 0,
    explanation: 'O verbo "assistir" no sentido de presenciar/ver é transitivo indireto e pede a preposição "a".',
  };
}

export async function runNativeCuriosidades(body: {
  asked?: string[];
}): Promise<Record<string, unknown>> {
  const asked = Array.isArray(body.asked) ? body.asked.join(' | ') : '';
  const systemPrompt = `Gere 1 curiosidade de cultura geral em PT-BR no formato JSON:
{"category":"Ciência|História|Tecnologia|Espaço","question":"...","options":["A","B","C","D"],"correctIndex":0,"explanation":"curiosidade explicada em PT-BR"}.
Não repita: ${asked || 'nenhuma'}.`;

  const { text } = await generateLlmText(systemPrompt, 'Crie 1 pergunta curiosa e educativa.', true);
  if (text) {
    try {
      const parsed = extractJson(text) as Record<string, unknown>;
      if (parsed && typeof parsed.question === 'string' && Array.isArray(parsed.options)) {
        return parsed;
      }
    } catch {
      // use fallback below
    }
  }

  return {
    category: 'Tecnologia',
    question: 'Por que erros em software são chamados de "bugs"?',
    options: [
      'Uma mariposa real causou falha no computador Harvard Mark II em 1947',
      'Foi o nome do primeiro compilador criado nos anos 60',
      'Significa Binary User Glitch em inglês',
      'Era o apelido do criador da linguagem C',
    ],
    correctIndex: 0,
    explanation: 'Em 1947, Grace Hopper e sua equipe encontraram uma mariposa presa em um relé do Mark II e registraram o "primeiro caso real de bug encontrado".',
  };
}

export async function runNativeDialogos(body: {
  subject?: string;
  level?: string;
  used?: string[];
}): Promise<Record<string, unknown>> {
  const subject = body.subject || 'english';
  const level = body.level || 'A2';
  const used = Array.isArray(body.used) ? body.used.join(' | ') : '';

  const systemPrompt = `Gere 1 diálogo curto de compreensão em ${subject} (nível ${level}) em JSON puro:
{"title":"título curto","speakers":["Ana","Lucas"],"turns":[{"speaker":"Ana","text":"...","translation":"..."}],"questions":[{"question":"pergunta em PT-BR","options":["A","B","C","D"],"correctIndex":0,"explanation":"..."}]}.
Evite títulos: ${used || 'nenhum'}.`;

  const { text } = await generateLlmText(systemPrompt, `Crie 1 diálogo de 4 falas e 2 perguntas em ${subject} (${level}).`, true);
  if (text) {
    try {
      const parsed = extractJson(text) as Record<string, unknown>;
      if (parsed && Array.isArray(parsed.turns) && Array.isArray(parsed.questions)) {
        return parsed;
      }
    } catch {
      // use fallback below
    }
  }

  return {
    title: 'Coffee & Study Plan',
    speakers: ['Ana', 'Lucas'],
    turns: [
      { speaker: 'Ana', text: 'Hey Lucas, are you ready for the tech interview tomorrow?', translation: 'Oi Lucas, você está pronto para a entrevista técnica amanhã?' },
      { speaker: 'Lucas', text: 'Almost! I am reviewing NestJS and PostgreSQL locks tonight.', translation: 'Quase! Estou revisando NestJS e locks no PostgreSQL hoje à noite.' },
    ],
    questions: [
      {
        question: 'O que Lucas está revisando para a entrevista?',
        options: ['NestJS e locks no PostgreSQL', 'Apenas CSS básico', 'Receitas de café', 'Design gráfico'],
        correctIndex: 0,
        explanation: 'Lucas respondeu: "I am reviewing NestJS and PostgreSQL locks tonight."',
      },
    ],
  };
}

const PLACEMENT_SECRET = process.env.PLACEMENT_SECRET || 'lumio-placement-hmac-secret';

export function runNativePlacementStart(body: { subject?: string }) {
  const subject = body.subject || 'english';
  const questions = [
    { id: 1, level: 'A1', question: 'Complete: "I ___ a student."', options: ['am', 'is', 'are', 'be'], correctIndex: 0 },
    { id: 2, level: 'A2', question: 'Yesterday, I ___ to the library.', options: ['went', 'go', 'going', 'gone'], correctIndex: 0 },
    { id: 3, level: 'B1', question: 'She has lived here ___ 2021.', options: ['since', 'for', 'from', 'at'], correctIndex: 0 },
    { id: 4, level: 'B2', question: 'If I ___ more time, I would learn French too.', options: ['had', 'have', 'will have', 'having'], correctIndex: 0 },
  ];
  const answerKey = questions.map((q) => q.correctIndex);
  const payloadB64 = Buffer.from(JSON.stringify({ subject, answerKey })).toString('base64url');
  const sig = createHmac('sha256', PLACEMENT_SECRET).update(payloadB64).digest('base64url');

  return {
    subject,
    total: questions.length,
    token: `${payloadB64}.${sig}`,
    questions: questions.map(({ correctIndex: _c, ...rest }) => rest),
  };
}

export function runNativePlacementFinish(body: { token?: string; answers?: number[] }) {
  const token = body.token || '';
  const [payloadB64, sig] = token.split('.');
  let subject = 'english';
  let answerKey = [0, 0, 0, 0];

  if (payloadB64 && sig) {
    const expected = createHmac('sha256', PLACEMENT_SECRET).update(payloadB64).digest('base64url');
    if (expected === sig) {
      const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
        subject?: string;
        answerKey?: number[];
      };
      subject = decoded.subject || subject;
      answerKey = Array.isArray(decoded.answerKey) ? decoded.answerKey : answerKey;
    }
  }

  const answers = Array.isArray(body.answers) ? body.answers : [];
  const score = answerKey.reduce((acc, expected, idx) => (answers[idx] === expected ? acc + 1 : acc), 0);
  const levels = ['A1', 'A2', 'B1', 'B2'];
  const level = levels[Math.min(levels.length - 1, score)] || 'A1';

  return {
    subject,
    score,
    total: answerKey.length,
    level,
    version: 1,
  };
}
