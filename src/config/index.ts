import { readFileSync, writeFileSync, existsSync } from 'fs';
import { resolve } from 'path';
import { Config, HotfixFile } from '../types';
import { createDefaultConfig } from './config';

const CONFIG_FILE = resolve(process.cwd(), 'config.json');
const HOTFIX_FILE = resolve(process.cwd(), 'hotfix.json');
const VERSIONS_FILE = resolve(process.cwd(), 'versions.json');

export function loadConfig(): Config {
  createDefaultConfig();
  const content = readFileSync(CONFIG_FILE, 'utf-8');
  return JSON.parse(content);
}

export function loadHotfix(): HotfixFile {
  if (existsSync(HOTFIX_FILE)) {
    const content = readFileSync(HOTFIX_FILE, 'utf-8');
    return JSON.parse(content);
  }
  return { Region: "None", HotfixData: {} };
}

export function saveHotfix(data: HotfixFile): void {
  writeFileSync(HOTFIX_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export function loadVersions(): Record<string, any> {
  if (existsSync(VERSIONS_FILE)) {
    const content = readFileSync(VERSIONS_FILE, 'utf-8');
    return JSON.parse(content);
  }
  return {};
}

export function saveVersions(data: Record<string, any>): void {
  writeFileSync(VERSIONS_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export function getRawFileName(version: string): string {
  return resolve(process.cwd(), `${version}_raw.json`);
}

export function loadRaw(version: string): Record<string, any> | null {
  const rawFile = getRawFileName(version);
  if (!existsSync(rawFile)) return null;
  const content = readFileSync(rawFile, 'utf-8').trim();
  if (!content) return null;
  try {
    return JSON.parse(content);
  } catch {
    return null;
  }
}

export function saveRaw(version: string, data: Record<string, any>): void {
  const rawFile = getRawFileName(version);
  writeFileSync(rawFile, JSON.stringify(data, null, 2), 'utf-8');
}