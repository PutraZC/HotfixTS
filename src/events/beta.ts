import { loadConfig, loadVersions, saveVersions } from '../config/index';
import { fetchBeta } from '../services/dispatch';
import { buildUrl } from '../utils/url';
import { isValidDispatch } from '../utils/validator';
import { BetaData } from '../types';
import { extract } from './raw';

export async function check(): Promise<boolean> {
  const config = loadConfig();
  const { enable, version, dispatchSeed, GenerateRaw } = config.HSRBETA;
  
  if (!enable || !version || !dispatchSeed) return false;

  let anyChange = false;

  if (config.HSRBETA.OSUrl) {
    try {
      const url = buildUrl(config.HSRBETA.OSUrl, `OSBETAWin${version}`, dispatchSeed, 3);
      const gs = await fetchBeta(url);

      if (isValidDispatch(gs, true)) {
        const key = `OSBETAWin${version}`;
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

        if (GenerateRaw) {
          const rawChanged = await extract(gs, `beta_os_win_${version}`);
          anyChange = anyChange || rawChanged;
        }
      } else {
        console.log('[SKIP] OS Beta invalid');
      }
    } catch (error) {
      console.error('[ERROR] OS Beta:', error instanceof Error ? error.message : error);
    }
  }

  if (config.HSRBETA.CNUrl) {
    try {
      const url = buildUrl(config.HSRBETA.CNUrl, `CNBETAWin${version}`, dispatchSeed, 1);
      const gs = await fetchBeta(url);

      if (isValidDispatch(gs, true)) {
        const key = `CNBETAWin${version}`;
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

        if (GenerateRaw) {
          const rawChanged = await extract(gs, `beta_cn_win_${version}`);
          anyChange = anyChange || rawChanged;
        }
      } else {
        console.log('[SKIP] CN Beta Win invalid');
      }
    } catch (error) {
      console.error('[ERROR] CN Beta Win:', error instanceof Error ? error.message : error);
    }
  }

  if (config.HSRBETA.CNUrl) {
    try {
      const url = buildUrl(config.HSRBETA.CNUrl, `CNBETAAndroid${version}`, dispatchSeed, 1);
      const gs = await fetchBeta(url);

      if (isValidDispatch(gs, true)) {
        const key = `CNBETAAndroid${version}`;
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

        if (GenerateRaw) {
          const rawChanged = await extract(gs, `beta_cn_android_${version}`);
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