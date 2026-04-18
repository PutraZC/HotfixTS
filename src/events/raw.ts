import { loadRaw, saveRaw } from '../config/index';
import logger from '../utils/logger';

export async function extract(gs: any, version: string, type: string = 'prod'): Promise<boolean> {
  logger.advance(`Raw extraction started for version: ${version}`);
  
  try {
    const entries = Object.entries(gs)
      .filter(([_, value]) => typeof value !== 'function')
      .sort(([a], [b]) => a.localeCompare(b));

    logger.debug(`Raw extraction found ${entries.length} fields`);
    logger.advance(`Raw extraction fields:`, entries.map(([k]) => k).join(', '));

    const rawData: Record<string, any> = {};
    for (const [key, value] of entries) {
      rawData[key] = value;
    }

    const fileName = `${version}-raw`;
    const oldRaw = loadRaw(fileName);
    
    if (!oldRaw) {
      saveRaw(fileName, rawData);
      logger.info(`Create ${fileName}.json`);
      logger.advance(`Raw file created with ${Object.keys(rawData).length} fields`);
      return true;
    }

    const oldKeys = Object.keys(oldRaw);
    const newKeys = Object.keys(rawData);
    logger.advance(`Comparing raw data - old keys: ${oldKeys.length}, new keys: ${newKeys.length}`);
    logger.debug(`Old raw sample:`, Object.fromEntries(Object.entries(oldRaw).slice(0, 3)));
    logger.debug(`New raw sample:`, Object.fromEntries(Object.entries(rawData).slice(0, 3)));

    if (JSON.stringify(oldRaw) !== JSON.stringify(rawData)) {
      const changedFields = newKeys.filter(k => JSON.stringify(oldRaw[k]) !== JSON.stringify(rawData[k]));
      logger.advance(`Changed fields:`, changedFields);
      
      saveRaw(fileName, rawData);
      logger.info(`Update ${fileName}.json`);
      return true;
    }

    logger.info(`Skip ${fileName}.json unchanged`);
    logger.advance(`No changes detected in raw data`);
    return false;
  } catch (error) {
    logger.error('Raw extraction error:', error instanceof Error ? error.message : error);
    logger.advance(`Raw extraction full error:`, error);
    return false;
  }
}