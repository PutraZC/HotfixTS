import { loadRaw, saveRaw } from '../config/index';
import { BetaGateserverProto } from '../types';

export async function extract(gs: BetaGateserverProto): Promise<boolean> {
  try {
    const entries = Object.entries(gs)
      .filter(([_, value]) => typeof value !== 'function')
      .sort(([a], [b]) => a.localeCompare(b));

    const rawData: Record<string, any> = {};
    for (const [key, value] of entries) {
      rawData[key] = value;
    }

    const oldRaw = loadRaw();
    
    if (!oldRaw) {
      saveRaw(rawData);
      console.log('[CREATE] raw.json');
      return true;
    }

    if (JSON.stringify(oldRaw) !== JSON.stringify(rawData)) {
      saveRaw(rawData);
      console.log('[UPDATE] raw.json');
      return true;
    }

    console.log('[SKIP] raw unchanged');
    return false;
  } catch (error) {
    console.error('[RAW ERROR]', error);
    return false;
  }
}