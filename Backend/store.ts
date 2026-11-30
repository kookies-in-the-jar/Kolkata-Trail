import fs from 'fs/promises';
import path from 'path';
import {
  ALL_EATERIES,
  CURATED_TRAILS,
  INITIAL_FIELD_MEMORIES,
} from '../src/data/kolkataData.ts';
import type {
  ConciergeRequest,
  Eatery,
  FieldMemory,
  GazetteBootstrapPayload,
  RouteTrail,
} from '../src/types/gazette.ts';

const DATA_DIR = path.resolve(process.cwd(), 'Backend', 'data');
const STORE_PATH = path.join(DATA_DIR, 'gazette-store.json');

function createSeedStore(): GazetteBootstrapPayload {
  return {
    trails: structuredClone(CURATED_TRAILS),
    eateries: structuredClone(ALL_EATERIES),
    memories: structuredClone(INITIAL_FIELD_MEMORIES),
    savedTrails: [],
    savedDishIds: [],
    conciergeRequests: [],
  };
}

let writeQueue: Promise<void> = Promise.resolve();

async function ensureStoreFile(): Promise<GazetteBootstrapPayload> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<GazetteBootstrapPayload>;
    const seed = createSeedStore();
    return {
      trails: Array.isArray(parsed.trails) && parsed.trails.length > 0 ? parsed.trails : seed.trails,
      eateries:
        Array.isArray(parsed.eateries) && parsed.eateries.length > 0 ? parsed.eateries : seed.eateries,
      memories:
        Array.isArray(parsed.memories) && parsed.memories.length > 0 ? parsed.memories : seed.memories,
      savedTrails: Array.isArray(parsed.savedTrails) ? parsed.savedTrails : [],
      savedDishIds: Array.isArray(parsed.savedDishIds) ? parsed.savedDishIds : [],
      conciergeRequests: Array.isArray(parsed.conciergeRequests) ? parsed.conciergeRequests : [],
    };
  } catch {
    const seed = createSeedStore();
    await fs.writeFile(STORE_PATH, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
}

export async function readStore(): Promise<GazetteBootstrapPayload> {
  await writeQueue;
  return ensureStoreFile();
}

async function mutateStore<T>(
  mutator: (draft: GazetteBootstrapPayload) => T | Promise<T>
): Promise<T> {
  let result!: T;
  const run = writeQueue.then(async () => {
    const draft = await ensureStoreFile();
    result = await mutator(draft);
    const tmpPath = `${STORE_PATH}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(draft, null, 2), 'utf8');
    await fs.rename(tmpPath, STORE_PATH);
  });
  writeQueue = run.catch(() => undefined);
  await run;
  return result;
}

export function addMemoryToStore(memory: FieldMemory): Promise<FieldMemory> {
  return mutateStore((draft) => {
    draft.memories = [memory, ...draft.memories];
    return memory;
  });
}

export function addTrailToStore(trail: RouteTrail): Promise<RouteTrail> {
  return mutateStore((draft) => {
    draft.trails = [...draft.trails, trail];
    return trail;
  });
}

export function addEateryToStore(eatery: Eatery): Promise<Eatery> {
  return mutateStore((draft) => {
    draft.eateries = [...draft.eateries, eatery];
    return eatery;
  });
}

export function addConciergeRequestToStore(
  request: ConciergeRequest
): Promise<ConciergeRequest> {
  return mutateStore((draft) => {
    draft.conciergeRequests = [request, ...draft.conciergeRequests];
    return request;
  });
}

export function saveTrailToStore(trail: RouteTrail): Promise<RouteTrail[]> {
  return mutateStore((draft) => {
    draft.savedTrails = [trail, ...draft.savedTrails.filter((t) => t.id !== trail.id)];
    return draft.savedTrails;
  });
}

export function removeSavedTrailFromStore(trailId: string): Promise<RouteTrail[]> {
  return mutateStore((draft) => {
    draft.savedTrails = draft.savedTrails.filter((t) => t.id !== trailId);
    return draft.savedTrails;
  });
}

export function toggleSavedDishInStore(eateryId: string): Promise<string[]> {
  return mutateStore((draft) => {
    if (draft.savedDishIds.includes(eateryId)) {
      draft.savedDishIds = draft.savedDishIds.filter((id) => id !== eateryId);
    } else {
      draft.savedDishIds = [...draft.savedDishIds, eateryId];
    }
    return draft.savedDishIds;
  });
}
