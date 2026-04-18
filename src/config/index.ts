import { readFileSync, writeFileSync, existsSync } from 'fs';
import { resolve } from 'path';
import { Config, HotfixFile } from '../types';
import { createDefaultConfig } from './config';
import logger from '../utils/logger';

const CONFIG_FILE = resolve(process.cwd(), 'config.json');
const HOTFIX_FILE = resolve(process.cwd(), 'hotfix.json');
const VERSIONS_FILE = resolve(process.cwd(), 'versions.json');

export function loadConfig(): Config {
  createDefaultConfig();
  logger.advance(`Loading config from: ${CONFIG_FILE}`);
  
  const content = readFileSync(CONFIG_FILE, 'utf-8');
  const config = JSON.parse(content);
  
  logger.advance(`Config loaded - Prod: ${config.HSRPROD?.enable ? 'enabled' : 'disabled'}, Beta: ${config.HSRBETA?.enable ? 'enabled' : 'disabled'}`);
  logger.debug(`Full config:`, config);
  
  return config;
}

export function loadHotfix(): HotfixFile {
  logger.advance(`Loading hotfix from: ${HOTFIX_FILE}`);
  
  if (existsSync(HOTFIX_FILE)) {
    const content = readFileSync(HOTFIX_FILE, 'utf-8');
    const hotfix = JSON.parse(content);
    logger.debug(`Hotfix loaded, regions:`, Object.keys(hotfix.HotfixData || {}));
    return hotfix;
  }
  
  logger.advance(`Hotfix file not found, creating default`);
  return { Region: "None", HotfixData: {} };
}

export function saveHotfix(data: HotfixFile): void {
  logger.advance(`Saving hotfix to: ${HOTFIX_FILE}`);
  logger.debug(`Hotfix data:`, data);
  
  writeFileSync(HOTFIX_FILE, JSON.stringify(data, null, 2), 'utf-8');
  logger.advance(`Hotfix saved successfully`);
}

export function loadVersions(): Record<string, any> {
  logger.advance(`Loading versions from: ${VERSIONS_FILE}`);
  
  if (existsSync(VERSIONS_FILE)) {
    const content = readFileSync(VERSIONS_FILE, 'utf-8');
    const versions = JSON.parse(content);
    logger.debug(`Versions loaded, keys:`, Object.keys(versions));
    return versions;
  }
  
  logger.advance(`Versions file not found, returning empty`);
  return {};
}

export function saveVersions(data: Record<string, any>): void {
  logger.advance(`Saving versions to: ${VERSIONS_FILE}`);
  logger.debug(`Versions data keys:`, Object.keys(data));
  
  writeFileSync(VERSIONS_FILE, JSON.stringify(data, null, 2), 'utf-8');
  logger.advance(`Versions saved successfully`);
}

export function getRawFileName(version: string): string {
  return resolve(process.cwd(), `${version}_raw.json`);
}

export function loadRaw(version: string): Record<string, any> | null {
  const rawFile = getRawFileName(version);
  logger.advance(`Loading raw from: ${rawFile}`);
  
  if (!existsSync(rawFile)) {
    logger.advance(`Raw file not found`);
    return null;
  }
  
  const content = readFileSync(rawFile, 'utf-8').trim();
  if (!content) {
    logger.advance(`Raw file empty`);
    return null;
  }
  
  try {
    const raw = JSON.parse(content);
    logger.debug(`Raw loaded, fields:`, Object.keys(raw).length);
    return raw;
  } catch (error) {
    logger.error(`Failed to parse raw file:`, error);
    return null;
  }
}

export function saveRaw(version: string, data: Record<string, any>): void {
  const rawFile = getRawFileName(version);
  logger.advance(`Saving raw to: ${rawFile}`);
  logger.debug(`Raw data fields:`, Object.keys(data).length);
  
  writeFileSync(rawFile, JSON.stringify(data, null, 2), 'utf-8');
  logger.advance(`Raw saved successfully`);
}