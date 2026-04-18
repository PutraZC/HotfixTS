import { loadRaw, saveRaw } from '../config/index';

export async function extract(gs: any, version: string): Promise<boolean> {
  try {
    const entries = Object.entries(gs)
      .filter(([_, value]) => typeof value !== 'function')
      .sort(([a], [b]) => a.localeCompare(b));

    const rawData: Record<string, any> = {};
    for (const [key, value] of entries) {
      rawData[key] = value;
    }

    const oldRaw = loadRaw(version);
    
    if (!oldRaw) {
      saveRaw(version, rawData);
      console.log(`[CREATE] ${version}_raw.json`);
      return true;
    }

    if (JSON.stringify(oldRaw) !== JSON.stringify(rawData)) {
      saveRaw(version, rawData);
      console.log(`[UPDATE] ${version}_raw.json`);
      return true;
    }

    console.log(`[SKIP] ${version}_raw.json unchanged`);
    return false;
  } catch (error) {
    console.error('[RAW ERROR]', error);
    return false;
  }
}