/**
 * Zero-storage Spelling Bee audio service.
 * 1. First queries free Dictionary API: https://api.dictionaryapi.dev/api/v2/entries/en/{word}
 *    and plays the returned audio URL directly (never downloads or saves audio files).
 * 2. If no audio URL is returned (or network fails), falls back to browser Web Speech API
 *    speechSynthesis to speak the word clearly and slowly.
 */

export type AudioSourceKind = 'dictionary-api' | 'speech-fallback';

interface DictionaryApiPhonetic {
  audio?: string;
}

interface DictionaryApiEntry {
  phonetics?: DictionaryApiPhonetic[];
}

// Cache ONLY the remote URL string in memory — zero audio bytes stored
const remoteUrlCache = new Map<string, string | null>();
let currentAudioEl: HTMLAudioElement | null = null;

export function stopAllSpellingAudio(): void {
  if (currentAudioEl) {
    try {
      currentAudioEl.pause();
      currentAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    currentAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

async function fetchDictionaryAudioUrl(word: string): Promise<string | null> {
  const key = word.trim().toLowerCase();
  if (remoteUrlCache.has(key)) {
    return remoteUrlCache.get(key) ?? null;
  }

  try {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(key)}`,
      { signal: controller.signal }
    );
    window.clearTimeout(timeout);

    if (!res.ok) {
      remoteUrlCache.set(key, null);
      return null;
    }

    const data = (await res.json()) as DictionaryApiEntry[];
    const allPhonetics = data.flatMap((entry) => entry.phonetics ?? []);
    const candidates = allPhonetics
      .map((p) => (p.audio ?? '').trim())
      .filter((u) => u.length > 0)
      .map((u) => (u.startsWith('//') ? `https:${u}` : u));

    // Prefer English US/UK mp3 URL if available
    const best =
      candidates.find((u) => u.includes('-us.') || u.includes('-uk.')) ??
      candidates[0] ??
      null;

    remoteUrlCache.set(key, best);
    return best;
  } catch {
    remoteUrlCache.set(key, null);
    return null;
  }
}

function speakWithSynthesis(word: string, slow: boolean): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(word);
      utter.lang = 'en-GB';
      utter.rate = slow ? 0.56 : 0.86;
      utter.pitch = 1.0;
      utter.onend = () => resolve();
      utter.onerror = () => resolve();
      window.speechSynthesis.speak(utter);
    } catch {
      resolve();
    }
  });
}

export async function playSpellingWord(
  word: string,
  slow: boolean
): Promise<AudioSourceKind> {
  stopAllSpellingAudio();
  const audioUrl = await fetchDictionaryAudioUrl(word);

  if (audioUrl) {
    try {
      const audio = new Audio(audioUrl);
      audio.playbackRate = slow ? 0.65 : 1.0;
      currentAudioEl = audio;
      await audio.play();
      return 'dictionary-api';
    } catch {
      // Fallback cleanly to speechSynthesis if playback fails or is blocked
    }
  }

  await speakWithSynthesis(word, slow);
  return 'speech-fallback';
}
