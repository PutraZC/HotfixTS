import { loadConfig, loadHotfix, saveHotfix } from './config/index';
import { reloadProtoIfNeeded, fetchDispatch } from './services/dispatch';
import { push as gitPush } from './services/git';
import { buildGatewayUrl, stripDomain } from './utils/url';
import { isValidDispatch } from './utils/validator';
import { Region, HotfixData } from './types/index';

async function updateHotfix(key: string, data: HotfixData): Promise<boolean> {
  const hotfix = loadHotfix();
  const oldData = hotfix.HotfixData[key];
  
  if (JSON.stringify(oldData) === JSON.stringify(data)) {
    console.log(`[SKIP] ${key} unchanged`);
    return false;
  }

  hotfix.HotfixData[key] = data;
  saveHotfix(hotfix);
  console.log(`[UPDATE] ${key}`);
  return true;
}

async function checkRegion(
  region: Region,
  host: string | undefined,
  version: string,
  seed: string
): Promise<boolean> {
  if (!host) return false;

  try {
    const url = buildGatewayUrl(host, region, version, seed);
    const gs = await fetchDispatch(url);

    if (!isValidDispatch(gs)) {
      console.log(`[SKIP] ${region} invalid`);
      return false;
    }

    const key = `${region}${version}`;
    const data: HotfixData = {
      AssetBundleUrl: stripDomain(gs.asset_bundle_url),
      ExAssetBundleUrl: stripDomain(gs.ex_asset_bundle_url),
      ExResourceUrl: stripDomain(gs.ex_resource_url),
      LuaUrl: stripDomain(gs.lua_url),
      IfixUrl: stripDomain(gs.ifix_url),
    };

    return await updateHotfix(key, data);
  } catch (error) {
    console.error(`[ERROR] ${region}:`, error instanceof Error ? error.message : error);
    return false;
  }
}

async function main() {
  console.log('[START] Hotfix watcher started');

  while (true) {
    try {
      await reloadProtoIfNeeded();
      
      const config = loadConfig();
      const { version, dispatchSeed: seed, checkInterval } = config;

      const osChanged = await checkRegion(Region.OS, config.OSUrl, version, seed);
      const cnChanged = await checkRegion(Region.CN, config.CNUrl, version, seed);

      if (osChanged || cnChanged) {
        if (config.git) {
          gitPush(version);
        } else {
          console.log('[INFO] Hotfix updated (git disabled)');
        }
      } else {
        console.log('[INFO] No changes detected');
      }

      console.log(`[WAIT] Sleeping for ${checkInterval} seconds...`);
      await new Promise(resolve => setTimeout(resolve, checkInterval * 1000));

    } catch (error) {
      console.error('[ERROR]', error instanceof Error ? error.message : error);
      await new Promise(resolve => setTimeout(resolve, 30000));
    }
  }
}

process.on('SIGINT', () => {
  console.log('\n[STOP] Shutting down...');
  process.exit(0);
});

main();