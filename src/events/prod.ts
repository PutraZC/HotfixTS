import { loadConfig, loadHotfix, saveHotfix } from '../config/index';
import { fetchDispatch } from '../services/dispatch';
import { buildGatewayUrl, stripDomain } from '../utils/url';
import { isValidDispatch } from '../utils/validator';
import { Region, HotfixData } from '../types';
import { extract } from './raw';

export async function check(): Promise<boolean> {
  const config = loadConfig();
  const { enable, version, dispatchSeed, GenerateRaw } = config.HSRPROD;
  
  if (!enable || !version || !dispatchSeed) return false;

  let anyChange = false;

  if (config.HSRPROD.OSUrl) {
    try {
      const url = buildGatewayUrl(config.HSRPROD.OSUrl, Region.OS, version, dispatchSeed);
      const gs = await fetchDispatch(url);

      if (isValidDispatch(gs, false)) {
        const key = `${Region.OS}${version}`;
        const data: HotfixData = {
          AssetBundleUrl: stripDomain(gs.asset_bundle_url),
          ExAssetBundleUrl: stripDomain(gs.ex_asset_bundle_url),
          ExResourceUrl: stripDomain(gs.ex_resource_url),
          LuaUrl: stripDomain(gs.lua_url),
          IfixUrl: stripDomain(gs.ifix_url),
        };

        const hotfix = loadHotfix();
        if (JSON.stringify(hotfix.HotfixData[key]) !== JSON.stringify(data)) {
          hotfix.HotfixData[key] = data;
          saveHotfix(hotfix);
          console.log(`[UPDATE] ${key}`);
          anyChange = true;
        } else {
          console.log(`[SKIP] ${key} unchanged`);
        }

        if (GenerateRaw) {
          const rawChanged = await extract(gs, `prod_os_${version}`);
          anyChange = anyChange || rawChanged;
        }
      } else {
        console.log('[SKIP] OS invalid');
      }
    } catch (error) {
      console.error('[ERROR] OS:', error instanceof Error ? error.message : error);
    }
  }

  if (config.HSRPROD.CNUrl) {
    try {
      const url = buildGatewayUrl(config.HSRPROD.CNUrl, Region.CN, version, dispatchSeed);
      const gs = await fetchDispatch(url);

      if (isValidDispatch(gs, false)) {
        const key = `${Region.CN}${version}`;
        const data: HotfixData = {
          AssetBundleUrl: stripDomain(gs.asset_bundle_url),
          ExAssetBundleUrl: stripDomain(gs.ex_asset_bundle_url),
          ExResourceUrl: stripDomain(gs.ex_resource_url),
          LuaUrl: stripDomain(gs.lua_url),
          IfixUrl: stripDomain(gs.ifix_url),
        };

        const hotfix = loadHotfix();
        if (JSON.stringify(hotfix.HotfixData[key]) !== JSON.stringify(data)) {
          hotfix.HotfixData[key] = data;
          saveHotfix(hotfix);
          console.log(`[UPDATE] ${key}`);
          anyChange = true;
        } else {
          console.log(`[SKIP] ${key} unchanged`);
        }

        if (GenerateRaw) {
          const rawChanged = await extract(gs, `prod_cn_${version}`);
          anyChange = anyChange || rawChanged;
        }
      } else {
        console.log('[SKIP] CN invalid');
      }
    } catch (error) {
      console.error('[ERROR] CN:', error instanceof Error ? error.message : error);
    }
  }

  return anyChange;
}