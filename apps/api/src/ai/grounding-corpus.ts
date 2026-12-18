export interface GroundedDocument {
  id: string;
  subject: string;
  title: string;
  content: string;
  keywords: string[];
}

export const LUMIO_KNOWLEDGE_BASE: GroundedDocument[] = [
  {
    id: 'DOC-EN-B1-01',
    subject: 'english',
    title: 'Present Perfect vs Past Simple',
    content:
      'Use Present Perfect (have/has + past participle) for actions connected to the present or without a specific past time. Use Past Simple for completed actions at a specific past time (yesterday, in 2020).',
    keywords: ['english', 'present perfect', 'past simple', 'verb', 'tense', 'ingles', 'grammar'],
  },
  {
    id: 'DOC-EN-B1-02',
    subject: 'english',
    title: 'Conditionals (First & Second)',
    content:
      'First Conditional (if + present simple, will + verb) describes real future possibilities. Second Conditional (if + past simple, would + verb) describes hypothetical or unlikely situations.',
    keywords: ['english', 'conditional', 'if', 'would', 'will', 'ingles', 'grammar'],
  },
  {
    id: 'DOC-PT-01',
    subject: 'portugues',
    title: 'Uso da Crase',
    content:
      'A crase ocorre na fusão da preposição "a" com o artigo definido feminino "a(s)". Não se usa crase antes de verbos, palavras masculinas ou pronomes pessoais.',
    keywords: ['portugues', 'crase', 'preposicao', 'artigo', 'gramatica'],
  },
  {
    id: 'DOC-ARCH-01',
    subject: 'arquitetura',
    title: 'Resiliência em Sistemas Distribuídos',
    content:
      'Idempotência evita duplicidade em retries de rede; Circuit Breaker evita falhas em cascata abrindo o circuito; DLQ (Dead Letter Queue) isola mensagens que falham após o limite de tentativas.',
    keywords: ['arquitetura', 'idempotencia', 'circuit breaker', 'dlq', 'pubsub', 'nest', 'prisma'],
  },
];

export function retrieveGroundedDocs(topic: string, limit = 2): GroundedDocument[] {
  const normalized = topic.toLowerCase();
  const scored = LUMIO_KNOWLEDGE_BASE.map((doc) => {
    const score = doc.keywords.reduce(
      (acc, kw) => (normalized.includes(kw) ? acc + 2 : acc),
      normalized.includes(doc.subject) ? 1 : 0,
    );
    return { doc, score };
  }).sort((a, b) => b.score - a.score);

  const matched = scored.filter((s) => s.score > 0).map((s) => s.doc);
  return (matched.length > 0 ? matched : [LUMIO_KNOWLEDGE_BASE[0]]).slice(0, limit);
}
