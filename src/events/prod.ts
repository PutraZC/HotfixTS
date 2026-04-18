import { loadConfig, loadHotfix, saveHotfix } from '../config/index';
import { fetchDispatch } from '../services/dispatch';
import { buildGatewayUrl, stripDomain } from '../utils/url';
import { isValidDispatch } from '../utils/validator';
import { Region, HotfixData } from '../types';
import { extract } from './raw';
import logger from '../utils/logger';
import { sendNotify } from '../services/webhook';

async function processProdRegion(
  region: Region,
  host: string,
  version: string,
  seed: string,
  generateRaw: boolean
): Promise<boolean> {
  const startTime = Date.now();
  const url = buildGatewayUrl(host, region, version, seed);
  
  logger.debug(`Fetching ${region} PROD: ${url}`);
  logger.advance(`${region} PROD params: host=${host}, region=${region}, version=${version}, seed=${seed}`);
  
  const gs = await fetchDispatch(url);
  logger.advance(`${region} PROD fetch completed in ${Date.now() - startTime}ms`);
  logger.advance(`${region} PROD raw response fields:`, Object.keys(gs).join(', '));
  logger.debug(`${region} PROD response:`, gs);

  const isValid = isValidDispatch(gs, false);
  logger.advance(`${region} PROD validation result: ${isValid}`);
  
  if (!isValid) {
    logger.warn(`Skip ${region} invalid dispatch`);
    logger.advance(`${region} PROD invalid reason: URLs present? ${!!gs.assetBundleUrl}, No version mismatch? ${!String(gs.assetBundleUrl || '').toLowerCase().includes('client version not match')}`);
    return false;
  }

  const key = `${region}${version}`;
  const data = extractProdData(gs);
  
  logger.advance(`${region} PROD field mapping:`, mapFields(gs, data));
  logger.debug(`${region} PROD parsed data:`, data);

  let changed = false;
  const hotfix = loadHotfix();
  const oldData = hotfix.HotfixData[key];
  logger.advance(`${region} PROD comparing old vs new:`, { old: oldData, new: data });
  
  if (JSON.stringify(oldData) !== JSON.stringify(data)) {
    hotfix.HotfixData[key] = data;
    saveHotfix(hotfix);
    logger.info(`Update ${key}`);
    changed = true;
  } else {
    logger.info(`Skip ${key} unchanged`);
  }

  if (generateRaw) {
    logger.advance(`${region} PROD generating raw data...`);
    const rawChanged = await extract(gs, `prod_${region.toLowerCase()}_${version}`);
    logger.advance(`${region} PROD raw generation result: ${rawChanged}`);
    changed = changed || rawChanged;
  }

  return changed;
}

function extractProdData(gs: any): HotfixData {
  return {
    AssetBundleUrl: stripDomain(gs.assetBundleUrl || gs.asset_bundle_url),
    ExAssetBundleUrl: stripDomain(gs.exAssetBundleUrl || gs.ex_asset_bundle_url),
    ExResourceUrl: stripDomain(gs.exResourceUrl || gs.ex_resource_url),
    LuaUrl: stripDomain(gs.luaUrl || gs.lua_url),
    IfixUrl: stripDomain(gs.ifixUrl || gs.ifix_url),
  };
}

function mapFields(gs: any, data: HotfixData): Record<string, string> {
  return {
    'assetBundleUrl': `${gs.assetBundleUrl || gs.asset_bundle_url} -> ${data.AssetBundleUrl}`,
    'exAssetBundleUrl': `${gs.exAssetBundleUrl || gs.ex_asset_bundle_url} -> ${data.ExAssetBundleUrl}`,
    'exResourceUrl': `${gs.exResourceUrl || gs.ex_resource_url} -> ${data.ExResourceUrl}`,
    'luaUrl': `${gs.luaUrl || gs.lua_url} -> ${data.LuaUrl}`,
    'ifixUrl': `${gs.ifixUrl || gs.ifix_url} -> ${data.IfixUrl}`
  };
}

export async function check(): Promise<boolean> {
  const config = loadConfig();
  const { enable, version, dispatchSeed, GenerateRaw } = config.HSRPROD;
  
  logger.advance(`PROD check started - enable: ${enable}, version: ${version}, seed: ${dispatchSeed}`);
  
  if (!enable || !version || !dispatchSeed) {
    logger.advance(`PROD skipped - enable: ${enable}, version: ${!!version}, seed: ${!!dispatchSeed}`);
    return false;
  }

  let anyChange = false;
  const changes: string[] = [];

  if (config.HSRPROD.OSUrl) {
    try {
      const changed = await processProdRegion(Region.OS, config.HSRPROD.OSUrl, version, dispatchSeed, GenerateRaw);
      if (changed) changes.push(`OS ${version}`);
      anyChange = anyChange || changed;
    } catch (error) {
      logger.error('OS PROD error:', error instanceof Error ? error.message : error);
      logger.advance(`OS PROD full error:`, error);
    }
  }

  if (config.HSRPROD.CNUrl) {
    try {
      const changed = await processProdRegion(Region.CN, config.HSRPROD.CNUrl, version, dispatchSeed, GenerateRaw);
      if (changed) changes.push(`CN ${version}`);
      anyChange = anyChange || changed;
    } catch (error) {
      logger.error('CN PROD error:', error instanceof Error ? error.message : error);
      logger.advance(`CN PROD full error:`, error);
    }
  }

  if (anyChange && config.Webhook.enable && config.Webhook.notify.discord) {
    const hotfix = loadHotfix();
    const osData = hotfix.HotfixData[`OS${version}`];
    const cnData = hotfix.HotfixData[`CN${version}`];
    
    let description = `**Version:** ${version}\n**Changes:**\n${changes.map(c => `• ${c}`).join('\n')}`;
    
    if (osData) {
      description += `\n\n**OS ${version}:**\n`;
      description += `• AssetBundle: \`${osData.AssetBundleUrl}\`\n`;
      description += `• ExResource: \`${osData.ExResourceUrl}\`\n`;
      description += `• Lua: \`${osData.LuaUrl}\`\n`;
      description += `• Ifix: \`${osData.IfixUrl}\``;
    }
    
    if (cnData) {
      description += `\n\n**CN ${version}:**\n`;
      description += `• AssetBundle: \`${cnData.AssetBundleUrl}\`\n`;
      description += `• ExResource: \`${cnData.ExResourceUrl}\`\n`;
      description += `• Lua: \`${cnData.LuaUrl}\`\n`;
      description += `• Ifix: \`${cnData.IfixUrl}\``;
    }
    
    await sendNotify('🔄 PROD Update Detected', description, 3447003);
  }

  logger.advance(`PROD check completed - changes: ${anyChange}`);
  return anyChange;
}