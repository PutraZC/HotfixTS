export interface Settings {
  checkInterval: number;
  ProtoReload: number;
}

export interface Path {
  ProtoPath: string;
}

export interface HSRPROD {
  version: string;
  dispatchSeed: string;
  OSUrl?: string;
  CNUrl?: string;
  GenerateRaw: boolean;
}

export interface HSRBETA {
  version: string;
  dispatchSeed: string;
  OSUrl?: string;
  CNUrl?: string;
  GenerateRaw: boolean;
}

export interface Git {
  enable: boolean;
}

export interface Config {
  Settings: Settings;
  Path: Path;
  HSRPROD: HSRPROD;
  HSRBETA: HSRBETA;
  Git: Git;
}

export interface HotfixData {
  AssetBundleUrl: string;
  ExAssetBundleUrl: string;
  ExResourceUrl: string;
  LuaUrl: string;
  IfixUrl: string;
}

export interface BetaData {
  asset_bundle_url: string;
  ex_resource_url: string;
  lua_url: string;
  ifix_url: string;
  lua_version: string;
  ifix_version: string;
  ex_asset_bundle_url: string;
  pre_download: string;
}

export interface HotfixFile {
  Region: string;
  HotfixData: Record<string, HotfixData>;
}

export enum Region {
  OS = "OS",
  CN = "CN"
}