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

function pickUnused<T>(pool: T[], used: string[] | undefined, getKey: (item: T) => string): T {
  const usedSet = new Set((used ?? []).map((u) => u.trim()));
  const fresh = pool.filter((item) => !usedSet.has(getKey(item).trim()));
  const candidates = fresh.length > 0 ? fresh : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export async function generateLlmText(
  systemPrompt: string,
  userPrompt: string,
  expectJson = false,
): Promise<{ text: string; provider: string }> {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    try {
      const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: {
            temperature: 0.8,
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
      } else {
        console.warn(`[LumioAI] Gemini HTTP ${res.status}`);
      }
    } catch (err) {
      console.warn('[LumioAI] Gemini error:', (err as Error).message);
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
          temperature: 0.8,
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
      } else {
        console.warn(`[LumioAI] Groq HTTP ${res.status}`);
      }
    } catch (err) {
      console.warn('[LumioAI] Groq error:', (err as Error).message);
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
  const askedList = Array.isArray(body.asked) ? body.asked : [];
  const asked = askedList.join(' | ');

  const systemPrompt = `Gere 1 questão INÉDITA de idioma (${subject}, nível ${level}) em JSON puro:
{"question":"...","audio":"frase curta no idioma-alvo para listening","options":["A","B","C","D"],"correctIndex":0,"translation":"tradução em PT-BR","explanation":"explicação curta em PT-BR"}.
NÃO repita nenhuma destas perguntas já feitas: ${asked || 'nenhuma'}.`;

  const { text } = await generateLlmText(
    systemPrompt,
    `Crie 1 desafio inédito de ${subject} (${level}) diferente de: ${asked || 'nenhum'}.`,
    true,
  );
  if (text) {
    try {
      const parsed = extractJson(text) as Record<string, unknown>;
      if (parsed && typeof parsed.question === 'string' && Array.isArray(parsed.options)) {
        return parsed;
      }
    } catch {
      // use rotating fallback pool below
    }
  }

  const quizPool = [
    {
      question: `(${level}) Complete a frase: "She ___ studying TypeScript right now."`,
      audio: 'She is studying TypeScript right now.',
      options: ['is', 'are', 'am', 'be'],
      correctIndex: 0,
      translation: 'Ela está estudando TypeScript agora.',
      explanation: 'Com "she" no Present Continuous usamos "is" + verbo com -ing.',
    },
    {
      question: `(${level}) Escolha a opção correta: "I have lived in Brazil ___ 2019."`,
      audio: 'I have lived in Brazil since 2019.',
      options: ['since', 'for', 'during', 'from'],
      correctIndex: 0,
      translation: 'Eu moro no Brasil desde 2019.',
      explanation: 'Usamos "since" para indicar um ponto específico de início no tempo.',
    },
    {
      question: `(${level}) Qual forma completa: "If it rains tomorrow, we ___ at home."`,
      audio: 'If it rains tomorrow, we will stay at home.',
      options: ['will stay', 'stayed', 'staying', 'would stayed'],
      correctIndex: 0,
      translation: 'Se chover amanhã, nós ficaremos em casa.',
      explanation: 'Na First Conditional usamos If + Present Simple, e "will + verbo" na segunda parte.',
    },
    {
      question: `(${level}) Complete: "They ___ to the cinema last night."`,
      audio: 'They went to the cinema last night.',
      options: ['went', 'go', 'gone', 'going'],
      correctIndex: 0,
      translation: 'Eles foram ao cinema ontem à noite.',
      explanation: '"Last night" indica passado concluído, então usamos o Simple Past "went".',
    },
    {
      question: `(${level}) Qual preposição está correta: "I am interested ___ learning NestJS."`,
      audio: 'I am interested in learning NestJS.',
      options: ['in', 'on', 'at', 'to'],
      correctIndex: 0,
      translation: 'Eu estou interessado em aprender NestJS.',
      explanation: 'O adjetivo "interested" sempre combina com a preposição "in".',
    },
    {
      question: `(${level}) Complete: "How ___ coffee do you drink every morning?"`,
      audio: 'How much coffee do you drink every morning?',
      options: ['much', 'many', 'few', 'a lot'],
      correctIndex: 0,
      translation: 'Quanto café você bebe toda manhã?',
      explanation: '"Coffee" é incontável em inglês, por isso usamos "How much".',
    },
  ];

  return pickUnused(quizPool, askedList, (item) => item.question);
}

export async function runNativeMaterias(body: {
  subject?: string;
  asked?: string[];
}): Promise<Record<string, unknown>> {
  const subject = body.subject || 'portugues';
  const askedList = Array.isArray(body.asked) ? body.asked : [];
  const asked = askedList.join(' | ');

  const systemPrompt = `Gere 1 questão escolar INÉDITA de ${subject} em PT-BR em JSON puro:
{"question":"...","options":["A","B","C","D"],"correctIndex":0,"explanation":"explicação clara em PT-BR"}.
NÃO repita nenhuma destas: ${asked || 'nenhuma'}.`;

  const { text } = await generateLlmText(systemPrompt, `Crie 1 questão inédita de ${subject}.`, true);
  if (text) {
    try {
      const parsed = extractJson(text) as Record<string, unknown>;
      if (parsed && typeof parsed.question === 'string' && Array.isArray(parsed.options)) {
        return parsed;
      }
    } catch {
      // use rotating fallback pool below
    }
  }

  const materiasPool = [
    {
      question: `[${subject.toUpperCase()}] Em "Assistimos ao filme ontem", por que usamos "ao"?`,
      options: [
        'Porque o verbo assistir (ver) exige preposição "a"',
        'Porque filme é palavra feminina',
        'Porque está no passado perfeito',
        'É apenas opcional na língua portuguesa',
      ],
      correctIndex: 0,
      explanation: 'O verbo "assistir" no sentido de presenciar/ver é transitivo indireto e pede a preposição "a".',
    },
    {
      question: `[${subject.toUpperCase()}] Qual é o resultado de 2⁵ + 3²?`,
      options: ['41', '35', '25', '19'],
      correctIndex: 0,
      explanation: '2⁵ = 32 e 3² = 9; somando os dois temos 32 + 9 = 41.',
    },
    {
      question: `[${subject.toUpperCase()}] Qual organela celular é responsável pela produção de energia (ATP)?`,
      options: ['Mitocôndria', 'Ribossomo', 'Complexo de Golgi', 'Lisossomo'],
      correctIndex: 0,
      explanation: 'A mitocôndria realiza a respiração celular e produz ATP para a célula.',
    },
    {
      question: `[${subject.toUpperCase()}] Em qual frase o uso da crase está CORRETO?`,
      options: [
        'Vou à escola todas as manhãs.',
        'Fui à pé até o mercado.',
        'Entreguei o livro à ele.',
        'Começaremos à estudar agora.',
      ],
      correctIndex: 0,
      explanation: 'Antes de substantivo feminino que aceita artigo ("a escola") + preposição "a" do verbo ir, ocorre crase ("à escola").',
    },
    {
      question: `[${subject.toUpperCase()}] Qual tratado dividiu as terras descobertas entre Portugal e Espanha em 1494?`,
      options: ['Tratado de Tordesilhas', 'Tratado de Madrid', 'Tratado de Utrecht', 'Tratado de Methuen'],
      correctIndex: 0,
      explanation: 'O Tratado de Tordesilhas (1494) traçou um meridiano a 370 léguas a oeste de Cabo Verde.',
    },
  ];

  return pickUnused(materiasPool, askedList, (item) => item.question);
}

export async function runNativeCuriosidades(body: {
  asked?: string[];
}): Promise<Record<string, unknown>> {
  const askedList = Array.isArray(body.asked) ? body.asked : [];
  const asked = askedList.join(' | ');
  const systemPrompt = `Gere 1 curiosidade INÉDITA de cultura geral em PT-BR no formato JSON:
{"category":"Ciência|História|Tecnologia|Espaço","question":"...","options":["A","B","C","D"],"correctIndex":0,"explanation":"curiosidade explicada em PT-BR"}.
NÃO repita nenhuma destas: ${asked || 'nenhuma'}.`;

  const { text } = await generateLlmText(systemPrompt, 'Crie 1 pergunta curiosa e educativa inédita.', true);
  if (text) {
    try {
      const parsed = extractJson(text) as Record<string, unknown>;
      if (parsed && typeof parsed.question === 'string' && Array.isArray(parsed.options)) {
        return parsed;
      }
    } catch {
      // use rotating fallback pool below
    }
  }

  const curiosidadesPool = [
    {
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
    },
    {
      category: 'Espaço',
      question: 'Quanto tempo a luz do Sol leva para chegar até a Terra?',
      options: ['Cerca de 8 minutos e 20 segundos', 'Menos de 1 segundo', 'Cerca de 2 horas', 'Exatamente 24 horas'],
      correctIndex: 0,
      explanation: 'A luz percorre ~150 milhões de km a 300.000 km/s, levando aproximadamente 8 minutos e 20 segundos.',
    },
    {
      category: 'Ciência',
      question: 'Qual é o único metal líquido à temperatura ambiente padrão?',
      options: ['Mercúrio', 'Alumínio', 'Chumbo', 'Titânio'],
      correctIndex: 0,
      explanation: 'O mercúrio (Hg) tem ponto de fusão de -38,8 °C, sendo líquido em temperatura ambiente.',
    },
    {
      category: 'História',
      question: 'Quem é considerada a primeira programadora da história?',
      options: ['Ada Lovelace', 'Marie Curie', 'Margaret Hamilton', 'Hedy Lamarr'],
      correctIndex: 0,
      explanation: 'Em 1843, Ada Lovelace escreveu o primeiro algoritmo destinado a ser processado pela Máquina Analítica de Charles Babbage.',
    },
    {
      category: 'Ciência',
      question: 'Por que os vaga-lumes conseguem brilhar no escuro?',
      options: [
        'Por bioluminescência (reação da luciferina com oxigênio)',
        'Porque absorvem luz solar como placas solares',
        'Por eletricidade estática nas asas',
        'Por causa do calor corporal acima de 60 °C',
      ],
      correctIndex: 0,
      explanation: 'A enzima luciferase oxida a luciferina liberando luz fria com quase 100% de eficiência energética!',
    },
  ];

  return pickUnused(curiosidadesPool, askedList, (item) => item.question);
}

export async function runNativeDialogos(body: {
  subject?: string;
  level?: string;
  used?: string[];
}): Promise<Record<string, unknown>> {
  const subject = body.subject || 'english';
  const level = body.level || 'A2';
  const usedList = Array.isArray(body.used) ? body.used : [];
  const used = usedList.join(' | ');

  const systemPrompt = `Gere 1 diálogo curto INÉDITO de compreensão em ${subject} (nível ${level}) em JSON puro:
{"title":"título curto","speakers":["Ana","Lucas"],"turns":[{"speaker":"Ana","text":"...","translation":"..."}],"questions":[{"question":"pergunta em PT-BR","options":["A","B","C","D"],"correctIndex":0,"explanation":"..."}]}.
Evite estes títulos já usados: ${used || 'nenhum'}.`;

  const { text } = await generateLlmText(systemPrompt, `Crie 1 diálogo de 4 falas e 2 perguntas em ${subject} (${level}).`, true);
  if (text) {
    try {
      const parsed = extractJson(text) as Record<string, unknown>;
      if (parsed && Array.isArray(parsed.turns) && Array.isArray(parsed.questions)) {
        return parsed;
      }
    } catch {
      // use rotating fallback pool below
    }
  }

  const dialogosPool = [
    {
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
    },
    {
      title: 'At the Airport Gate',
      speakers: ['Clara', 'Attendant'],
      turns: [
        { speaker: 'Clara', text: 'Excuse me, is flight 402 to London still on time?', translation: 'Com licença, o voo 402 para Londres ainda está no horário?' },
        { speaker: 'Attendant', text: 'Yes, boarding starts at gate 12 in twenty minutes.', translation: 'Sim, o embarque começa no portão 12 em vinte minutos.' },
      ],
      questions: [
        {
          question: 'Em qual portão o embarque vai começar?',
          options: ['Portão 12', 'Portão 4', 'Portão 20', 'O voo foi cancelado'],
          correctIndex: 0,
          explanation: 'O atendente disse: "boarding starts at gate 12 in twenty minutes."',
        },
      ],
    },
    {
      title: 'Ordering Lunch',
      speakers: ['Pedro', 'Waiter'],
      turns: [
        { speaker: 'Pedro', text: 'Could I have the grilled salmon with roasted vegetables, please?', translation: 'Eu poderia pedir o salmão grelhado com legumes assados, por favor?' },
        { speaker: 'Waiter', text: 'Of course! Would you like sparkling or still water with that?', translation: 'Claro! Gostaria de água com gás ou sem gás para acompanhar?' },
      ],
      questions: [
        {
          question: 'Qual prato Pedro pediu?',
          options: ['Salmão grelhado com legumes assados', 'Sopa de tomate', 'Macarrão ao alho', 'Sanduíche natural'],
          correctIndex: 0,
          explanation: 'Pedro pediu "grilled salmon with roasted vegetables".',
        },
      ],
    },
  ];

  return pickUnused(dialogosPool, usedList, (item) => item.title);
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
