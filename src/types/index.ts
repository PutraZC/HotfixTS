export interface Settings {
  checkInterval: number;
  ProtoReload: number;
}

export interface Path {
  ProtoPath: string;
  ProdProto: string;
  BetaProto: string;
  LogPath: string;
  OutputPath: string;
}

export interface WebhookNotify {
  discord: string;
}

export interface WebhookLogger {
  discord: string;
}

export interface Webhook {
  enable: boolean;
  SendLogs: boolean;
  Name: string;
  notify: WebhookNotify;
  logger: WebhookLogger;
}

export interface HSRPROD {
  enable: boolean;
  version: string;
  dispatchSeed: string;
  OSUrl?: string;
  CNUrl?: string;
  GenerateRaw: boolean;
}

export interface HSRBETA {
  enable: boolean;
  version: string;
  dispatchSeed: string;
  OSUrl?: string;
  CNUrl?: string;
  GenerateRaw: boolean;
}

export interface Git {
  enable: boolean;
}

export interface LogOption {
  AdvanceDetailLog: boolean;
  DebugLog: boolean;
  ShowTimeInLog: boolean;
  SaveLogFile: boolean;
}

export interface Config {
  Settings: Settings;
  Path: Path;
  Webhook: Webhook;
  HSRPROD: HSRPROD;
  HSRBETA: HSRBETA;
  Git: Git;
  LogOption: LogOption;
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