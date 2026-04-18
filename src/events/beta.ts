// src/events/beta.ts
import { loadConfig, loadVersions, saveVersions } from '../config/index';
import { fetchBeta } from '../services/dispatch';
import { buildUrl } from '../utils/url';
import { isValidDispatch } from '../utils/validator';
import { BetaData } from '../types';
import { extract } from './raw';
import logger from '../utils/logger';
import { sendNotify } from '../services/webhook';

async function processBetaRegion(
  host: string,
  versionParam: string,
  seed: string,
  platformType: number,
  generateRaw: boolean,
  rawVersionSuffix: string
): Promise<boolean> {
  const startTime = Date.now();
  const url = buildUrl(host, versionParam, seed, platformType);
  
  logger.debug(`Fetching ${versionParam}: ${url}`);
  logger.advance(`${versionParam} params: host=${host}, seed=${seed}, platformType=${platformType}`);
  
  const gs = await fetchBeta(url);
  logger.advance(`${versionParam} fetch completed in ${Date.now() - startTime}ms`);
  logger.advance(`${versionParam} raw response fields:`, Object.keys(gs).join(', '));
  logger.debug(`${versionParam} response:`, gs);

  const isValid = isValidDispatch(gs, true);
  logger.advance(`${versionParam} validation result: ${isValid}`);
  
  if (!isValid) {
    logger.warn(`Skip ${versionParam} invalid dispatch`);
    logger.advance(`${versionParam} invalid reason: URLs present? ${!!gs.assetBundleUrl}, No version mismatch? ${!String(gs.assetBundleUrl || '').toLowerCase().includes('client version not match')}`);
    return false;
  }

  const data = extractBetaData(gs);
  
  logger.advance(`${versionParam} field mapping:`, mapBetaFields(gs, data));
  logger.debug(`${versionParam} parsed data:`, data);

  let changed = false;
  const versions = loadVersions();
  const oldData = versions[versionParam];
  logger.advance(`${versionParam} comparing old vs new:`, { old: oldData, new: data });
  
  if (JSON.stringify(oldData) !== JSON.stringify(data)) {
    versions[versionParam] = data;
    saveVersions(versions);
    logger.info(`Update ${versionParam}`);
    changed = true;
  } else {
    logger.info(`Skip ${versionParam} unchanged`);
  }

  if (generateRaw) {
    logger.advance(`${versionParam} generating raw data...`);
    const rawChanged = await extract(gs, rawVersionSuffix);
    logger.advance(`${versionParam} raw generation result: ${rawChanged}`);
    changed = changed || rawChanged;
  }

  return changed;
}

function extractBetaData(gs: any): BetaData {
  return {
    asset_bundle_url: gs.assetBundleUrl || gs.asset_bundle_url,
    ex_resource_url: gs.exResourceUrl || gs.ex_resource_url,
    lua_url: gs.luaUrl || gs.lua_url,
    ifix_url: gs.ifixUrl || gs.ifix_url,
    lua_version: gs.mdkResVersion || gs.mdk_res_version,
    ifix_version: gs.ifixVersion || gs.ifix_version,
    ex_asset_bundle_url: gs.baseAssetBundleVersionUpdateUrl || gs.base_asset_bundle_version_update_url,
    pre_download: gs.preDownload || gs.pre_download
  };
}

function mapBetaFields(gs: any, data: BetaData): Record<string, string> {
  return {
    'asset_bundle_url': `${gs.assetBundleUrl || gs.asset_bundle_url} -> ${data.asset_bundle_url}`,
    'ex_resource_url': `${gs.exResourceUrl || gs.ex_resource_url} -> ${data.ex_resource_url}`,
    'lua_url': `${gs.luaUrl || gs.lua_url} -> ${data.lua_url}`,
    'ifix_url': `${gs.ifixUrl || gs.ifix_url} -> ${data.ifix_url}`,
    'lua_version': `${gs.mdkResVersion || gs.mdk_res_version} -> ${data.lua_version}`,
    'ifix_version': `${gs.ifixVersion || gs.ifix_version} -> ${data.ifix_version}`,
    'ex_asset_bundle_url': `${gs.baseAssetBundleVersionUpdateUrl || gs.base_asset_bundle_version_update_url} -> ${data.ex_asset_bundle_url}`,
    'pre_download': `${gs.preDownload || gs.pre_download} -> ${data.pre_download}`
  };
}

export async function check(): Promise<boolean> {
  const config = loadConfig();
  const { enable, version, dispatchSeed, GenerateRaw } = config.HSRBETA;
  
  logger.advance(`BETA check started - enable: ${enable}, version: ${version}, seed: ${dispatchSeed}`);
  
  if (!enable || !version || !dispatchSeed) {
    logger.advance(`BETA skipped - enable: ${enable}, version: ${!!version}, seed: ${!!dispatchSeed}`);
    return false;
  }

  let anyChange = false;
  const changes: string[] = [];

  if (config.HSRBETA.OSUrl) {
    try {
      const changed = await processBetaRegion(
        config.HSRBETA.OSUrl,
        `OSBETAWin${version}`,
        dispatchSeed,
        3,
        GenerateRaw,
        `beta_os_win_${version}`
      );
      if (changed) changes.push(`OS Beta Win ${version}`);
      anyChange = anyChange || changed;
    } catch (error) {
      logger.error('OS BETA error:', error instanceof Error ? error.message : error);
      logger.advance(`OS BETA full error:`, error);
    }
  }

  if (config.HSRBETA.CNUrl) {
    try {
      const changed = await processBetaRegion(
        config.HSRBETA.CNUrl,
        `CNBETAWin${version}`,
        dispatchSeed,
        1,
        GenerateRaw,
        `beta_cn_win_${version}`
      );
      if (changed) changes.push(`CN Beta Win ${version}`);
      anyChange = anyChange || changed;
    } catch (error) {
      logger.error('CN BETA Win error:', error instanceof Error ? error.message : error);
      logger.advance(`CN BETA Win full error:`, error);
    }

    try {
      const changed = await processBetaRegion(
        config.HSRBETA.CNUrl,
        `CNBETAAndroid${version}`,
        dispatchSeed,
        1,
        GenerateRaw,
        `beta_cn_android_${version}`
      );
      if (changed) changes.push(`CN Beta Android ${version}`);
      anyChange = anyChange || changed;
    } catch (error) {
      logger.error('CN BETA Android error:', error instanceof Error ? error.message : error);
      logger.advance(`CN BETA Android full error:`, error);
    }
  }

  if (anyChange && config.Webhook.enable && config.Webhook.notify.discord) {
    const versions = loadVersions();
    let description = `**Version:** ${version}\n**Changes:**\n${changes.map(c => `• ${c}`).join('\n')}`;
    
    for (const change of changes) {
      const key = change.replace(` ${version}`, '').replace(/\s/g, '') + version;
      const data = versions[key] || versions[change.replace(/\s/g, '')];
      
      if (data) {
        description += `\n\n**${change}:**\n`;
        description += `• AssetBundle: \`${data.asset_bundle_url}\`\n`;
        description += `• ExResource: \`${data.ex_resource_url}\`\n`;
        description += `• Lua: \`${data.lua_url}\` (v${data.lua_version})\n`;
        description += `• Ifix: \`${data.ifix_url}\` (v${data.ifix_version})\n`;
        description += `• PreDownload: \`${data.pre_download}\``;
      }
    }
    
    await sendNotify('🅱️ BETA Update Detected', description, 16776960);
  }

  logger.advance(`BETA check completed - changes: ${anyChange}`);
  return anyChange;
}