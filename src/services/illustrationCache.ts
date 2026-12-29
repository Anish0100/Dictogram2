import { CachedIllustration, WordCategory } from '../types';

const CACHE_KEY = 'dictogram_illustration_cache_v1';

// Pre-generated flat modern futuristic studio illustrations (no text, #121014 dark bg, #8B5CF6 + #F59E0B)
const STUDIO_ASSETS: Record<string, string> = {
  corpulent: '/illustrations/corpulent.jpg',
  serene: '/illustrations/serene.jpg',
  vivid: '/illustrations/vivid.jpg',
  exquisite: '/illustrations/exquisite.jpg',
  ingenious: '/illustrations/ingenious.jpg',
  persevere: '/illustrations/persevere.jpg',
};

const memoryCache = new Map<string, CachedIllustration>();

function readStorageCache(): Record<string, CachedIllustration> {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, CachedIllustration>;
  } catch {
    return {};
  }
}

function writeStorageCache(data: Record<string, CachedIllustration>): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function hashWord(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Generates a clean flat modern futuristic vector illustration (STRICTLY NO TEXT)
 * in Dictogram's soft purple (#8B5CF6) and amber (#F59E0B) palette on deep charcoal (#121014).
 * Stored in localStorage cache so the same word is never regenerated twice.
 */
function synthesizeIllustrationDataUri(word: string, category: WordCategory): string {
  const seed = hashWord(word);
  const cx = 256;
  const cy = 256;
  const tilt = (seed % 32) - 16;
  const glowX = 200 + (seed % 112);
  const glowY = 170 + ((seed >> 4) % 90);
  const orbitR = 112 + (seed % 26);

  const dot = (x: number, y: number, r: number, color: string, op = 0.85) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${op}" />`;

  let motif = '';
  switch (category) {
    case 'character':
      motif = `
        <ellipse cx="${cx}" cy="382" rx="116" ry="22" fill="#8B5CF6" opacity="0.22"/>
        <ellipse cx="${cx}" cy="300" rx="92" ry="74" fill="url(#pGrad)"/>
        <circle cx="${cx}" cy="196" r="56" fill="#A78BFA"/>
        <path d="M214 156 L196 116 L240 144 Z" fill="#8B5CF6"/>
        <path d="M298 156 L316 116 L272 144 Z" fill="#8B5CF6"/>
        <rect x="210" y="236" width="92" height="12" rx="6" fill="#F59E0B" opacity="0.95"/>
        <circle cx="${cx}" cy="248" r="10" fill="#FDE68A"/>
        <path d="M238 190 Q246 182 254 190" stroke="#121014" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path d="M258 190 Q266 182 274 190" stroke="#121014" stroke-width="5" stroke-linecap="round" fill="none"/>
      `;
      break;
    case 'nature':
      motif = `
        <circle cx="316" cy="148" r="46" fill="url(#aGrad)" opacity="0.9"/>
        <path d="M56 320 Q158 210 256 286 T456 300 L456 420 L56 420 Z" fill="#4C1D95" opacity="0.85"/>
        <path d="M56 350 Q190 256 320 330 T456 322 L456 420 L56 420 Z" fill="#6D28D9" opacity="0.78"/>
        <rect x="56" y="346" width="400" height="74" fill="url(#waterGrad)"/>
        <line x1="168" y1="366" x2="344" y2="366" stroke="#F59E0B" stroke-width="4" stroke-linecap="round" opacity="0.65"/>
        <line x1="204" y1="384" x2="316" y2="384" stroke="#C4B5FD" stroke-width="3" stroke-linecap="round" opacity="0.5"/>
        <line x1="226" y1="400" x2="294" y2="400" stroke="#FDE68A" stroke-width="2.5" stroke-linecap="round" opacity="0.45"/>
      `;
      break;
    case 'light':
      motif = `
        <path d="M256 122 L364 334 L148 334 Z" fill="url(#pGrad)" stroke="#C4B5FD" stroke-width="3"/>
        <path d="M256 122 L310 334 L148 334 Z" fill="#FFFFFF" opacity="0.08"/>
        <path d="M294 236 L448 166 L448 202 Z" fill="#F59E0B" opacity="0.82"/>
        <path d="M306 266 L456 254 L456 286 Z" fill="#C4B5FD" opacity="0.68"/>
        <path d="M316 294 L444 344 L432 372 Z" fill="#8B5CF6" opacity="0.72"/>
        <line x1="64" y1="256" x2="196" y2="238" stroke="#FDE68A" stroke-width="7" stroke-linecap="round" opacity="0.9"/>
      `;
      break;
    case 'sound':
      motif = `
        <circle cx="${cx}" cy="${cy}" r="42" fill="url(#aGrad)"/>
        <circle cx="${cx}" cy="${cy}" r="78" fill="none" stroke="#C4B5FD" stroke-width="5" opacity="0.7"/>
        <circle cx="${cx}" cy="${cy}" r="118" fill="none" stroke="#8B5CF6" stroke-width="4" opacity="0.52" stroke-dasharray="14 10"/>
        <circle cx="${cx}" cy="${cy}" r="158" fill="none" stroke="#F59E0B" stroke-width="3" opacity="0.34"/>
        <rect x="136" y="220" width="14" height="72" rx="7" fill="#A78BFA"/>
        <rect x="164" y="182" width="14" height="148" rx="7" fill="#8B5CF6"/>
        <rect x="334" y="196" width="14" height="120" rx="7" fill="#8B5CF6"/>
        <rect x="362" y="224" width="14" height="64" rx="7" fill="#F59E0B"/>
      `;
      break;
    case 'mind':
      motif = `
        <circle cx="${cx}" cy="224" r="88" fill="none" stroke="#8B5CF6" stroke-width="3" stroke-dasharray="8 8" opacity="0.6"/>
        <path d="M256 122 C202 122 164 162 164 214 C164 252 184 274 202 298 L210 326 L302 326 L310 298 C328 274 348 252 348 214 C348 162 310 122 256 122 Z" fill="url(#pGrad)"/>
        <circle cx="${cx}" cy="212" r="38" fill="url(#aGrad)"/>
        <rect x="218" y="336" width="76" height="14" rx="7" fill="#C4B5FD" opacity="0.8"/>
        <rect x="228" y="358" width="56" height="12" rx="6" fill="#F59E0B" opacity="0.85"/>
      `;
      break;
    case 'motion':
      motif = `
        <path d="M96 364 Q188 260 256 260 T416 144" fill="none" stroke="#F59E0B" stroke-width="8" stroke-linecap="round" opacity="0.9"/>
        <path d="M96 392 Q196 300 264 294 T424 188" fill="none" stroke="#8B5CF6" stroke-width="6" stroke-linecap="round" opacity="0.65"/>
        <circle cx="412" cy="144" r="24" fill="url(#aGrad)"/>
        <polygon points="154,344 196,260 238,344" fill="#6D28D9" opacity="0.8"/>
        <polygon points="222,344 276,226 330,344" fill="url(#pGrad)" opacity="0.9"/>
      `;
      break;
    case 'conflict':
      motif = `
        <g transform="rotate(${tilt} ${cx} ${cy})">
          <polygon points="256,102 312,216 420,236 334,310 356,412 256,356 156,412 178,310 92,236 200,216" fill="url(#pGrad)" opacity="0.9"/>
          <polygon points="256,162 288,228 352,240 302,284 316,346 256,314 196,346 210,284 160,240 224,228" fill="url(#aGrad)" opacity="0.92"/>
        </g>
      `;
      break;
    case 'treasure':
      motif = `
        <g transform="rotate(${tilt * 0.6} ${cx} ${cy})">
          <polygon points="256,106 364,200 322,374 190,374 148,200" fill="url(#pGrad)" opacity="0.92"/>
          <polygon points="256,106 322,230 256,374 190,230" fill="#C4B5FD" opacity="0.32"/>
          <circle cx="${cx}" cy="236" r="34" fill="url(#aGrad)"/>
          <circle cx="${cx}" cy="236" r="16" fill="#FEF3C7"/>
        </g>
      `;
      break;
    case 'structure':
      motif = `
        <rect x="132" y="132" width="112" height="112" rx="22" fill="url(#pGrad)"/>
        <rect x="268" y="132" width="112" height="112" rx="22" fill="#4C1D95" stroke="#C4B5FD" stroke-width="2.5"/>
        <rect x="132" y="268" width="112" height="112" rx="22" fill="#4C1D95" stroke="#F59E0B" stroke-width="2.5"/>
        <rect x="268" y="268" width="112" height="112" rx="22" fill="url(#aGrad)" opacity="0.9"/>
      `;
      break;
    case 'emotion':
    default:
      motif = `
        <circle cx="${cx}" cy="${cy}" r="${orbitR}" fill="none" stroke="#8B5CF6" stroke-width="3" opacity="0.45"/>
        <circle cx="${cx}" cy="${cy}" r="84" fill="url(#pGrad)"/>
        <path d="M276 196 A58 58 0 1 0 314 294 A48 48 0 1 1 276 196 Z" fill="url(#aGrad)"/>
        ${dot(172, 168, 7, '#FDE68A', 0.9)}
        ${dot(344, 178, 5, '#C4B5FD', 0.85)}
        ${dot(154, 326, 5, '#C4B5FD', 0.6)}
      `;
      break;
  }

  const star1X = 76 + (seed % 80);
  const star1Y = 82 + ((seed >> 2) % 60);
  const star2X = 368 + ((seed >> 3) % 72);
  const star2Y = 92 + ((seed >> 5) % 68);
  const star3X = 110 + ((seed >> 6) % 70);
  const star3Y = 398 + ((seed >> 7) % 44);
  const star4X = 358 + ((seed >> 8) % 68);
  const star4Y = 384 + ((seed >> 9) % 52);

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" role="img">
      <defs>
        <radialGradient id="bgGlow" cx="${glowX / 512}" cy="${glowY / 512}" r="0.65">
          <stop offset="0%" stop-color="#8B5CF6" stop-opacity="0.34"/>
          <stop offset="55%" stop-color="#2E1065" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#121014" stop-opacity="1"/>
        </radialGradient>
        <linearGradient id="pGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#A78BFA"/>
          <stop offset="100%" stop-color="#6D28D9"/>
        </linearGradient>
        <linearGradient id="aGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FCD34D"/>
          <stop offset="100%" stop-color="#D97706"/>
        </linearGradient>
        <linearGradient id="waterGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#3B0764" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#121014" stop-opacity="1"/>
        </linearGradient>
      </defs>
      <rect width="512" height="512" fill="#121014"/>
      <rect width="512" height="512" fill="url(#bgGlow)"/>
      <circle cx="${cx}" cy="${cy}" r="184" fill="none" stroke="#FFFFFF" stroke-opacity="0.06" stroke-width="1.5"/>
      ${motif}
      ${dot(star1X, star1Y, 4, '#FDE68A', 0.85)}
      ${dot(star2X, star2Y, 5, '#C4B5FD', 0.78)}
      ${dot(star3X, star3Y, 3.5, '#C4B5FD', 0.55)}
      ${dot(star4X, star4Y, 4, '#F59E0B', 0.72)}
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function getOrCreateIllustration(
  word: string,
  category: WordCategory = 'emotion'
): CachedIllustration {
  const key = word.trim().toLowerCase();

  // 1. Studio pre-generated illustration (highest priority, static asset)
  if (STUDIO_ASSETS[key]) {
    const entry: CachedIllustration = {
      word: key,
      url: STUDIO_ASSETS[key],
      source: 'studio',
      cachedAt: 'bundled',
    };
    memoryCache.set(key, entry);
    return entry;
  }

  // 2. In-memory cache
  const mem = memoryCache.get(key);
  if (mem) return { ...mem, source: 'cached' };

  // 3. Persistent localStorage cache (never regenerate the same word)
  const stored = readStorageCache();
  if (stored[key]) {
    const entry: CachedIllustration = { ...stored[key], source: 'cached' };
    memoryCache.set(key, entry);
    return entry;
  }

  // 4. First search for this word: generate once and cache forever
  const generated: CachedIllustration = {
    word: key,
    url: synthesizeIllustrationDataUri(key, category),
    source: 'generated',
    cachedAt: new Date().toISOString(),
  };

  memoryCache.set(key, generated);
  stored[key] = generated;
  writeStorageCache(stored);
  return generated;
}

export function getCachedIllustrationCount(): number {
  const stored = readStorageCache();
  return Object.keys(STUDIO_ASSETS).length + Object.keys(stored).length;
}
