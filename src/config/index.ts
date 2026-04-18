import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { resolve, join } from 'path';
import { Config, HotfixFile } from '../types';
import { createDefaultConfig } from './config';

const CONFIG_FILE = resolve(process.cwd(), 'config.json');

function getOutputPath(): string {
  try {
    const config = loadConfig();
    const outputPath = config.Path?.OutputPath;
    if (outputPath && outputPath.trim() !== '') {
      if (!existsSync(outputPath)) {
        mkdirSync(outputPath, { recursive: true });
      }
      return outputPath;
    }
  } catch {}
  return process.cwd();
}

export function loadConfig(): Config {
  createDefaultConfig();
  const content = readFileSync(CONFIG_FILE, 'utf-8');
  return JSON.parse(content);
}

export function loadHotfix(): HotfixFile {
  const hotfixPath = join(getOutputPath(), 'hotfix.json');
  if (existsSync(hotfixPath)) {
    const content = readFileSync(hotfixPath, 'utf-8');
    return JSON.parse(content);
  }
  return { Region: "None", HotfixData: {} };
}

export function saveHotfix(data: HotfixFile): void {
  const hotfixPath = join(getOutputPath(), 'hotfix.json');
  writeFileSync(hotfixPath, JSON.stringify(data, null, 2), 'utf-8');
}

export function loadVersions(): Record<string, any> {
  const versionsPath = join(getOutputPath(), 'versions.json');
  if (existsSync(versionsPath)) {
    const content = readFileSync(versionsPath, 'utf-8');
    return JSON.parse(content);
  }
  return {};
}

export function saveVersions(data: Record<string, any>): void {
  const versionsPath = join(getOutputPath(), 'versions.json');
  writeFileSync(versionsPath, JSON.stringify(data, null, 2), 'utf-8');
}

export function getRawFileName(version: string): string {
  return join(getOutputPath(), `${version}_raw.json`);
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