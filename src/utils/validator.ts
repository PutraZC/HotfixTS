import { GateserverProto, BetaGateserverProto } from '../types';

export function isValidDispatch(gs: GateserverProto): boolean {
  const urls = [
    gs.asset_bundle_url,
    gs.ex_asset_bundle_url,
    gs.ex_resource_url,
    gs.lua_url,
    gs.ifix_url
  ];

  if (!urls.some(url => url && url.length > 0)) {
    return false;
  }

  return !urls.some(url => 
    typeof url === 'string' && url.toLowerCase().includes('client version not match')
  );
}

export function isValidBeta(gs: BetaGateserverProto): boolean {
  const urls = [
    gs.asset_bundle_url,
    gs.ex_resource_url,
    gs.lua_url,
    gs.ifix_url,
    gs.base_asset_bundle_version_update_url
  ];

  if (!urls.some(url => url && url.length > 0)) {
    return false;
  }

  return !urls.some(url => 
    typeof url === 'string' && url.toLowerCase().includes('client version not match')
  );
}