import { readFileSync, writeFileSync, existsSync } from 'fs';
import { resolve } from 'path';
import { Config, HotfixFile } from '../types/index';

const CONFIG_FILE = resolve(process.cwd(), 'config.json');
const HOTFIX_FILE = resolve(process.cwd(), 'hotfix.json');

export const PROTO_RELOAD_INTERVAL = 86400;

export function loadConfig(): Config {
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