import { loadConfig, loadVersions, saveVersions } from '../config/index';
import { fetchBeta } from '../services/dispatch';
import { buildUrl } from '../utils/url';
import { isValidDispatch } from '../utils/validator';
import { BetaData } from '../types';
import { extract } from './raw';

export async function check(): Promise<boolean> {
  const config = loadConfig();
  const { BetaVersion, BetaDispatchSeed, RawBeta = false } = config;
  
  if (!BetaVersion || !BetaDispatchSeed) return false;

  let anyChange = false;

  if (config.OSBetaUrl) {
    try {
      const url = buildUrl(config.OSBetaUrl, `OSBETAWin${BetaVersion}`, BetaDispatchSeed, 3);
      const gs = await fetchBeta(url);

      if (isValidDispatch(gs, true)) {
        const key = `OSBETAWin${BetaVersion}`;
        const data: BetaData = {
          asset_bundle_url: gs.asset_bundle_url,
          ex_resource_url: gs.ex_resource_url,
          lua_url: gs.lua_url,
          ifix_url: gs.ifix_url,
          lua_version: gs.mdk_res_version,
          ifix_version: gs.ifix_version,
          ex_asset_bundle_url: gs.base_asset_bundle_version_update_url,
          pre_download: gs.pre_download
        };

        const versions = loadVersions();
        if (JSON.stringify(versions[key]) !== JSON.stringify(data)) {
          versions[key] = data;
          saveVersions(versions);
          console.log(`[UPDATE] ${key}`);
          anyChange = true;
        } else {
          console.log(`[SKIP] ${key} unchanged`);
        }
      } else {
        console.log('[SKIP] OS Beta invalid');
      }
    } catch (error) {
      console.error('[ERROR] OS Beta:', error instanceof Error ? error.message : error);
    }
  }

  if (config.CNBetaUrl) {
    try {
      const url = buildUrl(config.CNBetaUrl, `CNBETAWin${BetaVersion}`, BetaDispatchSeed, 1);
      const gs = await fetchBeta(url);

      if (isValidDispatch(gs, true)) {
        const key = `CNBETAWin${BetaVersion}`;
        const data: BetaData = {
          asset_bundle_url: gs.asset_bundle_url,
          ex_resource_url: gs.ex_resource_url,
          lua_url: gs.lua_url,
          ifix_url: gs.ifix_url,
          lua_version: gs.mdk_res_version,
          ifix_version: gs.ifix_version,
          ex_asset_bundle_url: gs.base_asset_bundle_version_update_url,
          pre_download: gs.pre_download
        };

        const versions = loadVersions();
        if (JSON.stringify(versions[key]) !== JSON.stringify(data)) {
          versions[key] = data;
          saveVersions(versions);
          console.log(`[UPDATE] ${key}`);
          anyChange = true;
        } else {
          console.log(`[SKIP] ${key} unchanged`);
        }
      } else {
        console.log('[SKIP] CN Beta Win invalid');
      }
    } catch (error) {
      console.error('[ERROR] CN Beta Win:', error instanceof Error ? error.message : error);
    }
  }

  if (config.CNAndroid && config.CNBetaUrl) {
    try {
      const url = buildUrl(config.CNBetaUrl, `CNBETAAndroid${BetaVersion}`, BetaDispatchSeed, 1);
      const gs = await fetchBeta(url);

      if (isValidDispatch(gs, true)) {
        const key = `CNBETAAndroid${BetaVersion}`;
        const data: BetaData = {
          asset_bundle_url: gs.asset_bundle_url,
          ex_resource_url: gs.ex_resource_url,
          lua_url: gs.lua_url,
          ifix_url: gs.ifix_url,
          lua_version: gs.mdk_res_version,
          ifix_version: gs.ifix_version,
          ex_asset_bundle_url: gs.base_asset_bundle_version_update_url,
          pre_download: gs.pre_download
        };

        const versions = loadVersions();
        if (JSON.stringify(versions[key]) !== JSON.stringify(data)) {
          versions[key] = data;
          saveVersions(versions);
          console.log(`[UPDATE] ${key}`);
          anyChange = true;
        } else {
          console.log(`[SKIP] ${key} unchanged`);
        }

        if (RawBeta) {
          const rawChanged = await extract(gs);
          anyChange = anyChange || rawChanged;
        }
      } else {
        console.log('[SKIP] CN Beta Android invalid');
      }
    } catch (error) {
      console.error('[ERROR] CN Beta Android:', error instanceof Error ? error.message : error);
    }
  }

  return anyChange;
}