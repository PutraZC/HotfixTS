import { existsSync, writeFileSync } from 'fs';
import { resolve } from 'path';
import { Config } from '../types';

const CONFIG_FILE = resolve(process.cwd(), 'config.json');

export function createDefaultConfig(): void {
  if (existsSync(CONFIG_FILE)) return;
  
  const defaultConfig: Config = {
    Settings: {
      checkInterval: 300,
      ProtoReload: 1800
    },
    Path: {
      ProtoPath: "proto"
    },
    HSRPROD: {
      version: "",
      dispatchSeed: "",
      OSUrl: "",
      CNUrl: "",
      GenerateRaw: false
    },
    HSRBETA: {
      version: "",
      dispatchSeed: "",
      OSUrl: "",
      CNUrl: "",
      GenerateRaw: false
    },
    Git: {
      enable: false
    }
  };
  
  writeFileSync(CONFIG_FILE, JSON.stringify(defaultConfig, null, 2), 'utf-8');
  console.log('[CONFIG] Created default config.json');
}