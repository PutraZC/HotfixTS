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

export interface GateserverProto {
  asset_bundle_url: string;
  ex_asset_bundle_url?: string;
  ex_resource_url: string;
  lua_url: string;
  ifix_url: string;
  parse(data: Uint8Array): void;
  [key: string]: any;
}

export interface BetaGateserverProto extends GateserverProto {
  base_asset_bundle_version_update_url: string;
  mdk_res_version: string;
  ifix_version: string;
  pre_download: string;
}

export enum Region {
  OS = "OS",
  CN = "CN"
}