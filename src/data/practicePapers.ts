// To add a real paper, convert PDFs offline to JSON first, then add an entry to practiceIndex.ts (or enable author import). Source folder ref: C:\Users\user\Documents\Checkpoint

import {
  ENABLE_AUTHOR_IMPORT,
  PRACTICE_CATALOG_ENTRIES,
} from './practiceIndex';
import {
  PracticePaperJSON,
  PracticePaperJSONSchema,
} from './practiceSchema';

const IDB_NAME = 'dictogram_practice_db_v1';
const IDB_STORE = 'author_papers_v1';

const MONTH_ORDER: Record<string, number> = {
  january: 1,
  february: 2,
  march: 3,
  april: 4,
  may: 5,
  june: 6,
  july: 7,
  august: 8,
  september: 9,
  october: 10,
  november: 11,
  december: 12,
};

let memoryCatalogCache: PracticePaperJSON[] | null = null;

/**
 * Author/dev helper: normalizes raw Checkpoint filenames
 * (lowercase, strips `(1)` / `tcm...` suffixes, fixes typos like `papeone` -> `paper1`).
 */
export function normalizeCheckpointFilename(rawName: string): string {
  return rawName
    .toLowerCase()
    .replace(/\(\d+\)/g, '')
    .replace(/_?tcm\d+-\d+/g, '')
    .replace(/papeone/g, 'paper1')
    .replace(/papertwo/g, 'paper2')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .trim();
}

export type CheckpointDocRole = 'INS' | 'RP' | 'MS' | 'UNKNOWN';

/**
 * Classifies a normalized Checkpoint filename into Insert (INS), Question Paper (RP), or Mark Scheme (MS).
 */
export function classifyCheckpointFileRole(rawName: string): CheckpointDocRole {
  const name = normalizeCheckpointFilename(rawName);
  if (name.includes('ins') || name.includes('insert')) return 'INS';
  if (name.includes('_ms') || name.includes('mark_scheme') || name.includes('mark_guide') || name.includes('ms.pdf')) {
    return 'MS';
  }
  if (name.includes('rp') || name.includes('question') || name.includes('paper1') || name.includes('paper2')) {
    return 'RP';
  }
  return 'UNKNOWN';
}

function openAuthorDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB open error'));
  });
}

export async function readAuthorPapersFromIdb(): Promise<PracticePaperJSON[]> {
  if (!ENABLE_AUTHOR_IMPORT) return [];
  try {
    const db = await openAuthorDb();
    return await new Promise<PracticePaperJSON[]>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        const valid: PracticePaperJSON[] = [];
        for (const item of req.result ?? []) {
          const parsed = PracticePaperJSONSchema.safeParse(item);
          if (parsed.success) valid.push(parsed.data);
        }
        resolve(valid);
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function saveAuthorPapersToIdb(papers: PracticePaperJSON[]): Promise<number> {
  if (!ENABLE_AUTHOR_IMPORT || papers.length === 0) return 0;
  const db = await openAuthorDb();
  return new Promise<number>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    const store = tx.objectStore(IDB_STORE);
    let savedCount = 0;
    for (const p of papers) {
      const validated = PracticePaperJSONSchema.safeParse(p);
      if (validated.success) {
        store.put(validated.data);
        savedCount += 1;
      }
    }
    tx.oncomplete = () => {
      memoryCatalogCache = null;
      resolve(savedCount);
    };
    tx.onerror = () => reject(tx.error ?? new Error('IndexedDB write failed'));
  });
}

export async function importAuthorJsonFolder(
  fileList: FileList
): Promise<{ imported: number; skipped: number; details: string[] }> {
  if (!ENABLE_AUTHOR_IMPORT) {
    return { imported: 0, skipped: fileList.length, details: ['Author import is disabled.'] };
  }

  const validPapers: PracticePaperJSON[] = [];
  const details: string[] = [];
  let skipped = 0;

  for (const file of Array.from(fileList)) {
    const norm = normalizeCheckpointFilename(file.name);
    if (!norm.endsWith('.json')) {
      const role = classifyCheckpointFileRole(norm);
      skipped += 1;
      details.push(`${file.name} (${role}) — convert PDF to JSON offline first.`);
      continue;
    }

    try {
      const text = await file.text();
      const rawJson = JSON.parse(text) as unknown;
      const parsed = PracticePaperJSONSchema.safeParse(rawJson);
      if (parsed.success) {
        validPapers.push(parsed.data);
        details.push(`${file.name} — validated & queued.`);
      } else {
        skipped += 1;
        details.push(`${file.name} — Zod schema mismatch.`);
      }
    } catch {
      skipped += 1;
      details.push(`${file.name} — invalid JSON.`);
    }
  }

  const imported = await saveAuthorPapersToIdb(validPapers);
  return { imported, skipped, details };
}

/**
 * Loads and Zod-validates all static papers from public/practice/checkpoint/
 * (plus any author-imported IndexedDB papers if ENABLE_AUTHOR_IMPORT is true).
 */
export async function loadAllPracticePapers(): Promise<PracticePaperJSON[]> {
  if (memoryCatalogCache) return memoryCatalogCache;

  const loaded: PracticePaperJSON[] = [];

  const results = await Promise.all(
    PRACTICE_CATALOG_ENTRIES.map(async (entry) => {
      try {
        const res = await fetch(entry.jsonUrl);
        if (!res.ok) return null;
        const json = (await res.json()) as unknown;
        const parsed = PracticePaperJSONSchema.safeParse(json);
        return parsed.success ? parsed.data : null;
      } catch {
        return null;
      }
    })
  );

  for (const item of results) {
    if (item) loaded.push(item);
  }

  const authorItems = await readAuthorPapersFromIdb();
  for (const item of authorItems) {
    if (!loaded.some((existing) => existing.id === item.id)) {
      loaded.push(item);
    }
  }

  memoryCatalogCache = loaded;
  return loaded;
}

export async function loadPracticePaperById(
  paperId: string
): Promise<PracticePaperJSON | null> {
  const all = await loadAllPracticePapers();
  return all.find((p) => p.id === paperId) ?? null;
}

function getMonthRank(monthLabel: string): number {
  const firstWord = monthLabel.trim().toLowerCase().split(/\s+/)[0] ?? '';
  return MONTH_ORDER[firstWord] ?? 13;
}

function getStageNumber(stage: string): number {
  const m = stage.match(/\d+/);
  return m ? Number(m[0]) : 99;
}

export interface StagePaperGroup {
  stage: string;
  papers: PracticePaperJSON[];
}

/**
 * Data-driven Stage & Session grouping sorted chronologically for the chosen paper (1 or 2).
 * Empty stages are omitted automatically.
 */
export function groupPapersByStageChronological(
  papers: PracticePaperJSON[],
  paperNumber: 1 | 2
): StagePaperGroup[] {
  const matching = papers.filter((p) => p.paper === paperNumber);
  const byStage = new Map<string, PracticePaperJSON[]>();

  for (const p of matching) {
    const list = byStage.get(p.stage) ?? [];
    list.push(p);
    byStage.set(p.stage, list);
  }

  const groups: StagePaperGroup[] = Array.from(byStage.entries())
    .sort(([stageA], [stageB]) => getStageNumber(stageA) - getStageNumber(stageB))
    .map(([stage, list]) => ({
      stage,
      papers: [...list].sort((a, b) => {
        if (a.year !== b.year) return a.year - b.year;
        return getMonthRank(a.monthLabel) - getMonthRank(b.monthLabel);
      }),
    }));

  return groups;
}
