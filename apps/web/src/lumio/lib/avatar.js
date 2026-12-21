export const AVATAR_GROUPS = [
  {
    id: 'body',
    label: 'Cor do vaga-lume',
    options: [
      { id: 'blue', label: 'Azul', swatch: '#38BDF8' },
      { id: 'teal', label: 'Turquesa', swatch: '#2DD4BF' },
      { id: 'green', label: 'Verde', swatch: '#4ADE80' },
      { id: 'purple', label: 'Roxo', swatch: '#A78BFA' },
      { id: 'pink', label: 'Rosa', swatch: '#F472B6' },
      { id: 'orange', label: 'Laranja', swatch: '#FB923C' },
    ],
  },
  {
    id: 'outfit',
    label: 'Roupa',
    options: [
      { id: 'none', label: 'Nenhuma' },
      { id: 'shirt', label: 'Camiseta' },
      { id: 'hoodie', label: 'Moletom' },
      { id: 'blazer', label: 'Blazer' },
      { id: 'vest', label: 'Colete' },
      { id: 'overall', label: 'Jardineira' },
    ],
  },
  {
    id: 'outfitColor',
    label: 'Cor da roupa',
    options: [
      { id: 'amber', label: 'Amarelo', swatch: '#FBBF24' },
      { id: 'sky', label: 'Azul', swatch: '#38BDF8' },
      { id: 'emerald', label: 'Verde', swatch: '#34D399' },
      { id: 'violet', label: 'Roxo', swatch: '#A78BFA' },
      { id: 'rose', label: 'Rosa', swatch: '#FB7185' },
      { id: 'slate', label: 'Preto', swatch: '#334155' },
    ],
  },
  {
    id: 'shoes',
    label: 'Sapato',
    options: [
      { id: 'none', label: 'Descalço' },
      { id: 'sneakers', label: 'Tênis' },
      { id: 'boots', label: 'Botinha' },
      { id: 'slipon', label: 'Mocassim' },
      { id: 'sandals', label: 'Sandália' },
      { id: 'socks', label: 'Meia' },
    ],
  },
  {
    id: 'shoeColor',
    label: 'Cor do sapato',
    options: [
      { id: 'blue', label: 'Azul', swatch: '#0284C7' },
      { id: 'red', label: 'Vermelho', swatch: '#EF4444' },
      { id: 'black', label: 'Preto', swatch: '#1E293B' },
      { id: 'white', label: 'Branco', swatch: '#F8FAFC' },
      { id: 'emerald', label: 'Verde', swatch: '#10B981' },
      { id: 'purple', label: 'Roxo', swatch: '#8B5CF6' },
    ],
  },
  {
    id: 'accessory',
    label: 'Acessório',
    options: [
      { id: 'none', label: 'Nenhum' },
      { id: 'glasses', label: 'Lentes escuras' },
      { id: 'headphones', label: 'Fone de ouvido' },
      { id: 'cap', label: 'Boné' },
      { id: 'beanie', label: 'Gorro' },
      { id: 'crown', label: 'Coroa' },
    ],
  },
];

const DEFAULTS = {
  body: 'blue',
  outfit: 'shirt',
  outfitColor: 'amber',
  shoes: 'sneakers',
  shoeColor: 'blue',
  accessory: 'none',
};
const OPTION_IDS = new Map(
  AVATAR_GROUPS.map((group) => [group.id, new Set(group.options.map((option) => option.id))])
);

const PALETTES = {
  blue: { light: '#8FD4F2', mid: '#5FB6E4', dark: '#337FB2', line: '#255F85' },
  teal: { light: '#99F6E4', mid: '#2DD4BF', dark: '#0D9488', line: '#115E59' },
  green: { light: '#A7E8B4', mid: '#5FC98A', dark: '#3A9E68', line: '#276749' },
  purple: { light: '#D7C4FA', mid: '#9B7BDE', dark: '#7A5BC1', line: '#553C9A' },
  pink: { light: '#FFD0DF', mid: '#F58FB4', dark: '#D66A97', line: '#9B4070' },
  orange: { light: '#FFD9A8', mid: '#F5A65C', dark: '#D98032', line: '#A8531A' },
  gold: { light: '#FEF08A', mid: '#FACC15', dark: '#CA8A04', line: '#854D0E' },
};

const SHAPES = {
  baby: {
    label: 'bebê',
    body: { cx: 64, cy: 68, rx: 32, ry: 39 },
    wings: [
      { cx: 34, cy: 54, rx: 23, ry: 13, rotate: -26 },
      { cx: 94, cy: 54, rx: 23, ry: 13, rotate: 26 },
    ],
    halo: { cx: 64, cy: 82, r: 40 },
    eyes: { left: 49, right: 79, y: 58, r: 13, pupil: 6 },
  },
  teen: {
    label: 'adolescente',
    body: { cx: 64, cy: 68, rx: 31, ry: 39 },
    wings: [
      { cx: 32, cy: 54, rx: 24, ry: 12, rotate: -24 },
      { cx: 96, cy: 54, rx: 24, ry: 12, rotate: 24 },
    ],
    halo: { cx: 64, cy: 82, r: 39 },
    eyes: { left: 51, right: 77, y: 59, r: 11.5, pupil: 5.4 },
  },
  adult: {
    label: 'adulto',
    body: { cx: 64, cy: 68, rx: 33, ry: 40 },
    wings: [
      { cx: 30, cy: 55, rx: 25, ry: 13, rotate: -22 },
      { cx: 98, cy: 55, rx: 25, ry: 13, rotate: 22 },
    ],
    halo: { cx: 64, cy: 82, r: 42 },
    eyes: { left: 51, right: 77, y: 58, r: 11.5, pupil: 5 },
  },
};

const LABELS = {
  body: {
    blue: 'azul',
    teal: 'turquesa',
    green: 'verde',
    purple: 'roxo',
    pink: 'rosa',
    orange: 'laranja',
    gold: 'dourado',
  },
  outfit: { none: 'sem roupa', shirt: 'de camiseta', hoodie: 'de moletom', blazer: 'de blazer' },
  accessory: {
    none: 'sem acessório',
    glasses: 'com óculos escuros',
    headphones: 'com fone de ouvido',
    cap: 'com boné',
    beanie: 'com gorro',
    crown: 'com coroa',
  },
};

export function normalizeAvatar(input) {
  const source = input && typeof input === 'object' ? input : {};
  const result = {};

  for (const group of AVATAR_GROUPS) {
    const key = group.id;
    const own = Object.prototype.hasOwnProperty.call(source, key);
    const value = own ? source[key] : undefined;
    result[key] =
      own && typeof value === 'string' && OPTION_IDS.get(key).has(value) ? value : DEFAULTS[key];
  }

  return result;
}

function stageForAge(age) {
  if (age === null || age === undefined || age === '') return 'adult';
  const value = Number(age);
  if (!Number.isFinite(value)) return 'adult';
  if (value <= 10) return 'baby';
  if (value <= 17) return 'teen';
  return 'adult';
}

function wingMarkup(wing, side, palette) {
  const rotate = wing.rotate;
  const keyframe = side === 'left' ? 'msc-wing-left' : 'msc-wing-right';
  return `<ellipse class="${keyframe}" cx="${wing.cx}" cy="${wing.cy}" rx="${wing.rx}" ry="${wing.ry}" transform="rotate(${rotate} ${wing.cx} ${wing.cy})" fill="url(#wingGrad)" stroke="${palette.light}" stroke-width="2"/>`;
}

const OUTFIT_COLORS = {
  amber: { fill: '#FFD166', stroke: '#C77A00', accent: '#FFF3C4' },
  sky: { fill: '#38BDF8', stroke: '#0369A1', accent: '#E0F2FE' },
  emerald: { fill: '#34D399', stroke: '#047857', accent: '#D1FAE5' },
  violet: { fill: '#A78BFA', stroke: '#5B21B6', accent: '#EDE9FE' },
  rose: { fill: '#FB7185', stroke: '#BE123C', accent: '#FFE4E6' },
  slate: { fill: '#334155', stroke: '#0F172A', accent: '#CBD5E1' },
};

const SHOE_COLORS = {
  blue: { fill: '#0284C7', stroke: '#0C4A6E', sole: '#F8FAFC' },
  red: { fill: '#EF4444', stroke: '#991B1B', sole: '#F8FAFC' },
  black: { fill: '#1E293B', stroke: '#020617', sole: '#E2E8F0' },
  white: { fill: '#F8FAFC', stroke: '#64748B', sole: '#CBD5E1' },
  emerald: { fill: '#10B981', stroke: '#065F46', sole: '#F8FAFC' },
  purple: { fill: '#8B5CF6', stroke: '#4C1D95', sole: '#F8FAFC' },
};

function outfitFor(outfit, outfitColor, shell) {
  if (outfit === 'none') return '';

  const c = OUTFIT_COLORS[outfitColor] || OUTFIT_COLORS.amber;
  const round = (value) => Math.round(value * 100) / 100;
  const { cx, cy, rx, ry } = shell;
  const top = cy + 14;
  const bottom = cy + ry - 2;
  const ratio = (top - cy) / ry;
  const halfTop = round(rx * Math.sqrt(Math.max(0, 1 - ratio * ratio)));
  const left = round(cx - halfTop + 1);
  const right = round(cx + halfTop - 1);
  const waistLeft = round(cx - rx * 0.5);
  const waistRight = round(cx + rx * 0.5);
  const neckY = top + 4;

  const base = (fill, stroke) =>
    `<path d="M${left} ${top} C${left + 2} ${cy + ry - 12} ${waistLeft} ${bottom} ${cx} ${bottom} C${waistRight} ${bottom} ${right - 2} ${cy + ry - 12} ${right} ${top} Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
  const collar = `<path d="M${cx - 9} ${neckY} C${cx - 4} ${neckY + 6} ${cx + 4} ${neckY + 6} ${cx + 9} ${neckY}" fill="none" stroke="${c.accent}" stroke-width="3" stroke-linecap="round"/>`;

  if (outfit === 'shirt')
    return `${base(c.fill, c.stroke)}
  ${collar}`;

  if (outfit === 'hoodie') {
    const hoodTop = top - 2;

    return `${base(c.fill, c.stroke)}
  <path d="M${cx - 15} ${top + 1} C${cx - 11} ${hoodTop} ${cx + 11} ${hoodTop} ${cx + 15} ${top + 1} L${cx + 10} ${neckY + 6} C${cx + 4} ${neckY + 2} ${cx - 4} ${neckY + 2} ${cx - 10} ${neckY + 6} Z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="2"/>
  <path d="M${cx - 5} ${neckY + 1} V${neckY + 9} M${cx + 5} ${neckY + 1} V${neckY + 9}" stroke="${c.accent}" stroke-width="2" stroke-linecap="round"/>`;
  }

  if (outfit === 'vest') {
    return `${base('#FFFFFF', '#94A3B8')}
  <path d="M${left + 2} ${top + 1} L${cx - 4} ${neckY + 9} L${cx} ${bottom - 1} L${waistLeft} ${bottom} Z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="1.8"/>
  <path d="M${right - 2} ${top + 1} L${cx + 4} ${neckY + 9} L${cx} ${bottom - 1} L${waistRight} ${bottom} Z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="1.8"/>
  <path d="M${cx - 8} ${top + 1} L${cx} ${neckY + 7} L${cx + 8} ${top + 1}" fill="none" stroke="${c.stroke}" stroke-width="2" stroke-linecap="round"/>`;
  }

  if (outfit === 'overall') {
    return `${base('#FFFFFF', '#94A3B8')}
  <path d="M${left + 3} ${top + 5} L${right - 3} ${top + 5} C${right - 4} ${bottom - 6} ${waistRight} ${bottom} ${cx} ${bottom} C${waistLeft} ${bottom} ${left + 4} ${bottom - 6} ${left + 3} ${top + 5} Z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="2"/>
  <rect x="${cx - 11}" y="${top - 1}" width="4.5" height="8" rx="1.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="1.6"/>
  <rect x="${cx + 6.5}" y="${top - 1}" width="4.5" height="8" rx="1.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="1.6"/>
  <rect x="${cx - 7}" y="${neckY + 6}" width="14" height="8" rx="2.5" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.4"/>`;
  }

  return `${base(outfitColor === 'amber' ? '#2F3E57' : c.fill, outfitColor === 'amber' ? '#162033' : c.stroke)}
  <path d="M${cx - 14} ${top} L${cx} ${neckY + 9} L${cx - 6} ${bottom - 3} L${cx - 21} ${neckY + 2} Z" fill="#FFFFFF" opacity=".9"/>
  <path d="M${cx + 14} ${top} L${cx} ${neckY + 9} L${cx + 6} ${bottom - 3} L${cx + 21} ${neckY + 2} Z" fill="#FFFFFF" opacity=".9"/>
  <path d="M${cx} ${neckY + 9} V${bottom}" stroke="${c.accent}" stroke-width="2"/>`;
}

function faceFor(stage, palette, shape) {
  const { line } = palette;
  const { left, right, y, r, pupil } = shape.eyes;
  const shine = Math.max(1.8, r * 0.22);
  const miniShine = Math.max(1, r * 0.11);

  const brows =
    stage === 'baby'
      ? ''
      : `<path d="M${left - 6} ${y - r - 4} Q${left} ${y - r - 7} ${left + 6} ${y - r - 4} M${right - 6} ${y - r - 4} Q${right} ${y - r - 7} ${right + 6} ${y - r - 4}" stroke="${line}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".75"/>`;

  return `${brows}
  <ellipse cx="${left - 5}" cy="${y + r + 2}" rx="6.5" ry="4" fill="#FDA4AF" opacity=".68"/>
  <ellipse cx="${right + 5}" cy="${y + r + 2}" rx="6.5" ry="4" fill="#FDA4AF" opacity=".68"/>
  <path d="M57 ${y + r + 3} Q64 ${y + r + 9} 71 ${y + r + 3}" stroke="${line}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <g class="msc-eyes">
    <circle cx="${left}" cy="${y}" r="${r}" fill="#FFFFFF"/>
    <circle cx="${right}" cy="${y}" r="${r}" fill="#FFFFFF"/>
    <circle cx="${left + 1.5}" cy="${y + 1}" r="${pupil}" fill="#1E293B"/>
    <circle cx="${right + 1.5}" cy="${y + 1}" r="${pupil}" fill="#1E293B"/>
    <circle cx="${left + 3.5}" cy="${y - 2.2}" r="${shine}" fill="#FFFFFF"/>
    <circle cx="${right + 3.5}" cy="${y - 2.2}" r="${shine}" fill="#FFFFFF"/>
    <circle cx="${left - 1.2}" cy="${y + 2.8}" r="${miniShine}" fill="#FFFFFF" opacity=".85"/>
    <circle cx="${right - 1.2}" cy="${y + 2.8}" r="${miniShine}" fill="#FFFFFF" opacity=".85"/>
  </g>`;
}

function shoesFor(shoes, shoeColor, palette, shell) {
  const cx = shell.cx;
  const footY = shell.cy + shell.ry - 1;
  if (shoes === 'none') {
    return `<ellipse cx="${cx - 15}" cy="${footY}" rx="7.5" ry="4.5" fill="${palette.dark}" stroke="${palette.line}" stroke-width="2"/>
    <ellipse cx="${cx + 15}" cy="${footY}" rx="7.5" ry="4.5" fill="${palette.dark}" stroke="${palette.line}" stroke-width="2"/>`;
  }
  const s = SHOE_COLORS[shoeColor] || SHOE_COLORS.blue;
  if (shoes === 'boots') {
    return `<g>
      <path d="M${cx - 23} ${footY + 3} L${cx - 22} ${footY - 7} L${cx - 11} ${footY - 7} L${cx - 10} ${footY - 1} C${cx - 6} ${footY} ${cx - 6} ${footY + 4} ${cx - 11} ${footY + 4} L${cx - 22} ${footY + 4} Z" fill="${s.fill}" stroke="${s.stroke}" stroke-width="1.8" stroke-linejoin="round"/>
      <rect x="${cx - 23}" y="${footY + 2.5}" width="16" height="2.8" rx="1.4" fill="${s.stroke}"/>
      <path d="M${cx + 23} ${footY + 3} L${cx + 22} ${footY - 7} L${cx + 11} ${footY - 7} L${cx + 10} ${footY - 1} C${cx + 6} ${footY} ${cx + 6} ${footY + 4} ${cx + 11} ${footY + 4} L${cx + 22} ${footY + 4} Z" fill="${s.fill}" stroke="${s.stroke}" stroke-width="1.8" stroke-linejoin="round"/>
      <rect x="${cx + 7}" y="${footY + 2.5}" width="16" height="2.8" rx="1.4" fill="${s.stroke}"/>
    </g>`;
  }
  if (shoes === 'slipon') {
    return `<g>
      <ellipse cx="${cx - 15.5}" cy="${footY + 0.5}" rx="8.5" ry="4.5" fill="${s.fill}" stroke="${s.stroke}" stroke-width="1.8"/>
      <path d="M${cx - 19} ${footY - 1} Q${cx - 15.5} ${footY + 1.5} ${cx - 12} ${footY - 1}" fill="none" stroke="${s.sole}" stroke-width="1.5" stroke-linecap="round"/>
      <ellipse cx="${cx + 15.5}" cy="${footY + 0.5}" rx="8.5" ry="4.5" fill="${s.fill}" stroke="${s.stroke}" stroke-width="1.8"/>
      <path d="M${cx + 12} ${footY - 1} Q${cx + 15.5} ${footY + 1.5} ${cx + 19} ${footY - 1}" fill="none" stroke="${s.sole}" stroke-width="1.5" stroke-linecap="round"/>
    </g>`;
  }
  if (shoes === 'sandals') {
    return `<g>
      <ellipse cx="${cx - 15}" cy="${footY}" rx="7.5" ry="4.2" fill="${palette.dark}" stroke="${palette.line}" stroke-width="1.8"/>
      <rect x="${cx - 23}" y="${footY + 2}" width="16" height="2.6" rx="1.3" fill="${s.stroke}"/>
      <path d="M${cx - 20} ${footY + 2} Q${cx - 15} ${footY - 4} ${cx - 10} ${footY + 2}" fill="none" stroke="${s.fill}" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="${cx + 15}" cy="${footY}" rx="7.5" ry="4.2" fill="${palette.dark}" stroke="${palette.line}" stroke-width="1.8"/>
      <rect x="${cx + 7}" y="${footY + 2}" width="16" height="2.6" rx="1.3" fill="${s.stroke}"/>
      <path d="M${cx + 10} ${footY + 2} Q${cx + 15} ${footY - 4} ${cx + 20} ${footY + 2}" fill="none" stroke="${s.fill}" stroke-width="2.6" stroke-linecap="round"/>
    </g>`;
  }
  if (shoes === 'socks') {
    return `<g>
      <ellipse cx="${cx - 15}" cy="${footY}" rx="8" ry="4.6" fill="${s.fill}" stroke="${s.stroke}" stroke-width="1.8"/>
      <line x1="${cx - 19}" y1="${footY - 2.5}" x2="${cx - 19}" y2="${footY + 2.5}" stroke="${s.sole}" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="${cx + 15}" cy="${footY}" rx="8" ry="4.6" fill="${s.fill}" stroke="${s.stroke}" stroke-width="1.8"/>
      <line x1="${cx + 19}" y1="${footY - 2.5}" x2="${cx + 19}" y2="${footY + 2.5}" stroke="${s.sole}" stroke-width="2" stroke-linecap="round"/>
    </g>`;
  }
  // sneakers
  return `<g>
    <path d="M${cx - 24} ${footY + 2} C${cx - 24} ${footY - 4} ${cx - 12} ${footY - 5} ${cx - 8} ${footY + 2} Z" fill="${s.fill}" stroke="${s.stroke}" stroke-width="1.8"/>
    <rect x="${cx - 24.5}" y="${footY + 1.5}" width="17" height="3" rx="1.5" fill="${s.sole}" stroke="${s.stroke}" stroke-width="1.2"/>
    <line x1="${cx - 17}" y1="${footY - 1.5}" x2="${cx - 14}" y2="${footY - 1.5}" stroke="${s.sole}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M${cx + 24} ${footY + 2} C${cx + 24} ${footY - 4} ${cx + 12} ${footY - 5} ${cx + 8} ${footY + 2} Z" fill="${s.fill}" stroke="${s.stroke}" stroke-width="1.8"/>
    <rect x="${cx + 7.5}" y="${footY + 1.5}" width="17" height="3" rx="1.5" fill="${s.sole}" stroke="${s.stroke}" stroke-width="1.2"/>
    <line x1="${cx + 14}" y1="${footY - 1.5}" x2="${cx + 17}" y2="${footY - 1.5}" stroke="${s.sole}" stroke-width="1.3" stroke-linecap="round"/>
  </g>`;
}

function bookAndPawsFor(shoes, shoeColor, palette, shell) {
  const cx = shell.cx;
  const pawY = shell.cy + 20;
  const nx = cx + 23;
  const ny = shell.cy + 14;
  const px = cx - 26;
  const py = shell.cy + 13;
  return `<g>
    <!-- Sapatos / pés -->
    ${shoesFor(shoes, shoeColor, palette, shell)}
    <!-- Lápis + patinha esquerda (anima periodicamente escrevendo no bloco) -->
    <g class="msc-write">
      <g transform="rotate(-28 ${px} ${py})">
        <rect x="${px - 2.6}" y="${py - 9}" width="5.2" height="16" rx="1" fill="#FACC15" stroke="#854D0E" stroke-width="1.5"/>
        <rect x="${px - 2.6}" y="${py + 7}" width="5.2" height="3.2" fill="#E2E8F0" stroke="#64748B" stroke-width="1.2"/>
        <rect x="${px - 2.6}" y="${py + 10}" width="5.2" height="3.2" rx="1.4" fill="#FB7185" stroke="#9F1239" stroke-width="1.2"/>
        <polygon points="${px - 2.6},${py - 9} ${px + 2.6},${py - 9} ${px},${py - 15}" fill="#FDE68A" stroke="#854D0E" stroke-width="1.4" stroke-linejoin="round"/>
        <polygon points="${px - 1},${py - 12.8} ${px + 1},${py - 12.8} ${px},${py - 15}" fill="#1E293B"/>
      </g>
      <ellipse cx="${cx - 24}" cy="${pawY}" rx="5.4" ry="4" transform="rotate(-20 ${cx - 24} ${pawY})" fill="${palette.light}" stroke="${palette.line}" stroke-width="2"/>
    </g>
    <!-- Bloco de notas + patinha direita (aproxima do centro ao escrever) -->
    <g class="msc-pad">
      <g transform="rotate(-10 ${nx} ${ny})">
        <rect x="${nx - 9}" y="${ny - 11}" width="18" height="22" rx="2.5" fill="#FEF3C7" stroke="#B45309" stroke-width="1.8"/>
        <rect x="${nx - 9}" y="${ny - 11}" width="18" height="5" rx="2" fill="#F59E0B" stroke="#B45309" stroke-width="1.5"/>
        <circle cx="${nx - 5}" cy="${ny - 11}" r="1.4" fill="#475569"/>
        <circle cx="${nx}" cy="${ny - 11}" r="1.4" fill="#475569"/>
        <circle cx="${nx + 5}" cy="${ny - 11}" r="1.4" fill="#475569"/>
        <line x1="${nx - 5.5}" y1="${ny - 1}" x2="${nx + 5.5}" y2="${ny - 1}" stroke="#D97706" stroke-width="1.2" stroke-linecap="round"/>
        <line x1="${nx - 5.5}" y1="${ny + 3}" x2="${nx + 5.5}" y2="${ny + 3}" stroke="#D97706" stroke-width="1.2" stroke-linecap="round"/>
        <line x1="${nx - 5.5}" y1="${ny + 7}" x2="${nx + 2.5}" y2="${ny + 7}" stroke="#D97706" stroke-width="1.2" stroke-linecap="round"/>
      </g>
      <ellipse cx="${cx + 22}" cy="${pawY + 2}" rx="5.5" ry="4.2" transform="rotate(14 ${cx + 22} ${pawY + 2})" fill="${palette.light}" stroke="${palette.line}" stroke-width="2"/>
    </g>
  </g>`;
}

function accessoryFor(accessory, shape, shell) {
  if (accessory === 'none') return '';
  const { left, right, y, r } = shape.eyes;

  if (accessory === 'glasses') {
    const lens = r + 1.5;
    const bridgeLeft = left + lens - 1;
    const bridgeRight = right - lens + 1;
    const bridgeY = y - 1;
    const bridgeMid = (bridgeLeft + bridgeRight) / 2;

    return `<g>
    <circle cx="${left}" cy="${y}" r="${lens}" fill="#1E293B" fill-opacity=".82" stroke="#0F172A" stroke-width="2.4"/>
    <circle cx="${right}" cy="${y}" r="${lens}" fill="#1E293B" fill-opacity=".82" stroke="#0F172A" stroke-width="2.4"/>
    <path d="M${left - 5} ${y - 5} L${left + 4} ${y + 4} M${right - 5} ${y - 5} L${right + 4} ${y + 4}" stroke="#FFFFFF" stroke-opacity=".38" stroke-width="2" stroke-linecap="round"/>
    <path d="M${bridgeLeft} ${bridgeY} Q${bridgeMid} ${bridgeY - 4} ${bridgeRight} ${bridgeY}" fill="none" stroke="#0F172A" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M${left - lens} ${bridgeY} L${left - lens - 7} ${y - 4} M${right + lens} ${bridgeY} L${right + lens + 7} ${y - 4}" fill="none" stroke="#0F172A" stroke-width="2.4" stroke-linecap="round"/>
  </g>`;
  }

  if (accessory === 'headphones') {
    const earLeft = shell.cx - shell.rx - 1;
    const earRight = shell.cx + shell.rx + 1;
    const top = shell.cy - shell.ry - 6;
    const earY = y;

    return `<g>
    <path d="M${earLeft} ${earY} C${earLeft} ${top + 4} ${shell.cx - 14} ${top} ${shell.cx} ${top} C${shell.cx + 14} ${top} ${earRight} ${top + 4} ${earRight} ${earY}" fill="none" stroke="#9333EA" stroke-width="4.5" stroke-linecap="round"/>
    <rect x="${earLeft - 5}" y="${earY - 8}" width="10" height="18" rx="5" fill="#9333EA" stroke="#581C87" stroke-width="1.5"/>
    <rect x="${earRight - 5}" y="${earY - 8}" width="10" height="18" rx="5" fill="#9333EA" stroke="#581C87" stroke-width="1.5"/>
    <rect x="${earLeft - 2.2}" y="${earY - 5}" width="4.4" height="12" rx="2.2" fill="#F3E8FF"/>
    <rect x="${earRight - 2.2}" y="${earY - 5}" width="4.4" height="12" rx="2.2" fill="#F3E8FF"/>
  </g>`;
  }

  if (accessory === 'beanie') {
    const leftEdge = shell.cx - shell.rx + 5;
    const rightEdge = shell.cx + shell.rx - 5;
    const topY = shell.cy - shell.ry - 8;
    const baseY = shell.cy - shell.ry + 11;

    return `<g>
    <circle cx="${shell.cx}" cy="${topY - 2}" r="4.5" fill="#E0F2FE" stroke="#0369A1" stroke-width="1.6"/>
    <path d="M${leftEdge} ${baseY} C${leftEdge + 4} ${topY + 2} ${shell.cx - 12} ${topY} ${shell.cx} ${topY} C${shell.cx + 12} ${topY} ${rightEdge - 4} ${topY + 2} ${rightEdge} ${baseY} Z" fill="#0284C7" stroke="#0C4A6E" stroke-width="2"/>
    <rect x="${leftEdge - 2}" y="${baseY - 4}" width="${rightEdge - leftEdge + 4}" height="7.5" rx="3.75" fill="#38BDF8" stroke="#0C4A6E" stroke-width="1.8"/>
  </g>`;
  }

  if (accessory === 'crown') {
    const topY = shell.cy - shell.ry - 10;
    const baseY = shell.cy - shell.ry + 5;

    return `<g>
    <path d="M${shell.cx - 14} ${baseY} L${shell.cx - 16} ${topY + 2} L${shell.cx - 7} ${topY + 8} L${shell.cx} ${topY - 2} L${shell.cx + 7} ${topY + 8} L${shell.cx + 16} ${topY + 2} L${shell.cx + 14} ${baseY} Z" fill="#FACC15" stroke="#854D0E" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="${shell.cx}" cy="${baseY - 5}" r="2.2" fill="#0EA5E9"/>
    <circle cx="${shell.cx - 8}" cy="${baseY - 4}" r="1.6" fill="#F43F5E"/>
    <circle cx="${shell.cx + 8}" cy="${baseY - 4}" r="1.6" fill="#F43F5E"/>
  </g>`;
  }

  const capLeft = shell.cx - shell.rx + 5;
  const capRight = shell.cx + shell.rx - 5;
  const capTop = shell.cy - shell.ry - 7;
  const capBase = shell.cy - shell.ry + 11;
  const brimLeft = capLeft - 3;
  const brimRight = Math.min(118, capRight + 10);

  return `<g>
    <path d="M${capLeft} ${capBase} C${capLeft + 5} ${capTop + 3} ${shell.cx - 11} ${capTop} ${shell.cx} ${capTop} C${shell.cx + 11} ${capTop} ${capRight - 5} ${capTop + 3} ${capRight} ${capBase} Z" fill="#EF4444" stroke="#991B1B" stroke-width="2"/>
    <path d="M${brimLeft} ${capBase} C${shell.cx - 6} ${capBase - 3} ${brimRight - 6} ${capBase - 2} ${brimRight} ${capBase + 1} L${brimRight - 3} ${capBase + 5} C${shell.cx + 8} ${capBase + 2} ${brimLeft + 10} ${capBase + 3} ${brimLeft} ${capBase + 2} Z" fill="#F87171" stroke="#991B1B" stroke-width="1.8"/>
    <circle cx="${shell.cx}" cy="${capTop}" r="2.2" fill="#FCA5A5" stroke="#991B1B" stroke-width="1.4"/>
  </g>`;
}

function svgFor({ age, body, outfit, outfitColor, shoes, shoeColor, accessory }) {
  const palette = PALETTES[body];
  const stage = stageForAge(age);
  const shape = SHAPES[stage];
  const aria = `Vaga-lume ${shape.label} ${LABELS.body[body]}, ${LABELS.outfit[outfit]} e ${LABELS.accessory[accessory]}`;
  const { halo, body: shell } = shape;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128" role="img" aria-label="${aria}" data-body="${body}" data-outfit="${outfit}" data-accessory="${accessory}">
  <defs>
    <linearGradient id="bodyGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${palette.light}"/><stop offset="1" stop-color="${palette.mid}"/></linearGradient>
    <linearGradient id="wingGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".95"/><stop offset="1" stop-color="#D7F1FC" stop-opacity=".6"/></linearGradient>
    <radialGradient id="glowGrad" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFF8C4"/><stop offset=".55" stop-color="#FFD34D"/><stop offset="1" stop-color="#FFD34D" stop-opacity="0"/></radialGradient>
  </defs>
  <style>
    @keyframes msc-wing-left{0%,100%{transform:rotate(-24deg) translateY(0)}50%{transform:rotate(-13deg) translateY(-3px)}}
    @keyframes msc-wing-right{0%,100%{transform:rotate(24deg) translateY(0)}50%{transform:rotate(13deg) translateY(-3px)}}
    @keyframes msc-glow{0%,100%{opacity:.72;transform:scale(.97)}50%{opacity:1;transform:scale(1.04)}}
    @keyframes msc-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.12)}97%{transform:scaleY(1)}}
    @keyframes msc-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
    @keyframes msc-write{0%,48%,100%{transform:translate(0,0) rotate(0deg)}56%{transform:translate(46px,14px) rotate(122deg)}62%{transform:translate(44.5px,17px) rotate(118deg)}68%{transform:translate(43px,14.5px) rotate(123deg)}74%{transform:translate(41.5px,17.5px) rotate(117deg)}80%{transform:translate(40px,15px) rotate(122deg)}86%{transform:translate(38.5px,18px) rotate(118deg)}}
    @keyframes msc-pad{0%,50%,100%{transform:translate(0,0) rotate(0deg)}58%,82%{transform:translate(-14px,0px) rotate(6deg)}}
    .msc-wing-left{transform-box:fill-box;transform-origin:90% 100%;animation:msc-wing-left 1.8s ease-in-out infinite}
    .msc-wing-right{transform-box:fill-box;transform-origin:10% 100%;animation:msc-wing-right 1.8s ease-in-out infinite}
    .msc-halo{transform-box:fill-box;transform-origin:50% 50%;animation:msc-glow 2.2s ease-in-out infinite}
    .msc-eyes{transform-box:fill-box;transform-origin:50% 50%;animation:msc-blink 4.8s infinite}
    .msc-body{animation:msc-bob 2.6s ease-in-out infinite}
    .msc-write{transform-box:view-box;transform-origin:31px 68px;animation:msc-write 7s ease-in-out infinite}
    .msc-pad{transform-box:view-box;transform-origin:87px 82px;animation:msc-pad 7s ease-in-out infinite}
    @media (prefers-reduced-motion: reduce){.msc-wing-left,.msc-wing-right,.msc-halo,.msc-eyes,.msc-body,.msc-write,.msc-pad{animation:none}}
  </style>

  <circle class="msc-halo" cx="${halo.cx}" cy="${halo.cy}" r="${halo.r}" fill="url(#glowGrad)" opacity=".7"/>
  ${wingMarkup(shape.wings[0], 'left', palette)}
  ${wingMarkup(shape.wings[1], 'right', palette)}
  <path d="M51 36 C47 26 42 21 37 19 M77 36 C81 26 86 21 91 19" stroke="${palette.line}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <circle cx="37" cy="19" r="4" fill="#FFD34D"/>
  <circle cx="91" cy="19" r="4" fill="#FFD34D"/>

  <g class="msc-body">
    <ellipse cx="${shell.cx}" cy="${shell.cy}" rx="${shell.rx}" ry="${shell.ry}" fill="url(#bodyGrad)" stroke="${palette.line}" stroke-width="2.6"/>
    ${outfit === 'none' ? `<ellipse cx="${shell.cx}" cy="${shell.cy + 16}" rx="${shell.rx * 0.56}" ry="${shell.ry * 0.42}" fill="#FFFFFF" opacity=".32"/>` : ''}
    ${outfitFor(outfit, outfitColor, shell)}
    ${faceFor(stage, palette, shape)}
    ${accessoryFor(accessory, shape, shell)}
    ${bookAndPawsFor(shoes, shoeColor, palette, shell)}
  </g>
</svg>`;
}

const HUE_BY_BODY = {
  blue: 'hue-rotate(0deg)',
  teal: 'hue-rotate(-25deg) saturate(1.1)',
  green: 'hue-rotate(-55deg) saturate(1.1)',
  purple: 'hue-rotate(55deg) saturate(1.1)',
  pink: 'hue-rotate(115deg) saturate(1.1)',
  orange: 'hue-rotate(165deg) saturate(1.15)',
  gold: 'hue-rotate(185deg) saturate(1.25) brightness(1.04)',
};

export function avatarSvg(profile) {
  const normalized = normalizeAvatar(profile?.avatar);
  return svgFor({
    age: profile?.age,
    body: normalized.body,
    outfit: normalized.outfit,
    outfitColor: normalized.outfitColor,
    shoes: normalized.shoes,
    shoeColor: normalized.shoeColor,
    accessory: normalized.accessory,
  });
}

export function avatarFilterFor(avatar) {
  const body = avatar && typeof avatar === 'object' ? avatar.body : 'blue';
  return HUE_BY_BODY[body] || HUE_BY_BODY.blue;
}

export function avatarFor(profile) {
  const avatar = profile == null ? undefined : profile.avatar;
  if (avatar === null || typeof avatar !== 'object') return null;

  return `data:image/svg+xml;utf8,${encodeURIComponent(avatarSvg(profile))}`;
}
