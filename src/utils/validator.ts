export function isValidDispatch(gs: any, isBeta: boolean = false): boolean {
  const urls = isBeta 
    ? [
        gs.assetBundleUrl || gs.asset_bundle_url,
        gs.exResourceUrl || gs.ex_resource_url,
        gs.luaUrl || gs.lua_url,
        gs.ifixUrl || gs.ifix_url,
        gs.baseAssetBundleVersionUpdateUrl || gs.base_asset_bundle_version_update_url
      ]
    : [
        gs.assetBundleUrl || gs.asset_bundle_url,
        gs.exAssetBundleUrl || gs.ex_asset_bundle_url,
        gs.exResourceUrl || gs.ex_resource_url,
        gs.luaUrl || gs.lua_url,
        gs.ifixUrl || gs.ifix_url
      ];

  if (!urls.some(url => url && url.length > 0)) {
    return false;
  }

  return !urls.some(url => 
    typeof url === 'string' && url.toLowerCase().includes('client version not match')
  );
}