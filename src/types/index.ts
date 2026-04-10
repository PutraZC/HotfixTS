export interface Config {
  checkInterval: number;
  git: boolean;
  version: string;
  dispatchSeed: string;
  OSUrl?: string;
  CNUrl?: string;
  BetaVersion?: string;
  BetaDispatchSeed?: string;
  OSBetaUrl?: string;
  CNBetaUrl?: string;
  CNAndroid?: boolean;
  RawBeta?: boolean;
}

export interface HotfixData {
  AssetBundleUrl: string;
  ExAssetBundleUrl: string;
  ExResourceUrl: string;
  LuaUrl: string;
  IfixUrl: string;
}

export interface HotfixFile {
  Region: string;
  HotfixData: Record<string, HotfixData>;
}

export interface GateserverProto {
  asset_bundle_url: string;
  ex_asset_bundle_url?: string;
  ex_resource_url: string;
  lua_url: string;
  ifix_url: string;
  parse(data: Uint8Array): void;
}

export enum Region {
  OS = "OS",
  CN = "CN"
}