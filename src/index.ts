import { createDefaultConfig } from './config/config';
import { loadConfig } from './config/index';
import { reloadProtoIfNeeded } from './services/dispatch';
import { push as gitPush } from './services/git';
import { check as checkProd } from './events/prod';
import { check as checkBeta } from './events/beta';
import logger from './utils/logger';

async function main() {
  createDefaultConfig();
  logger.info('[START] Hotfix watcher started');
  
  const config = loadConfig();
  logger.advance(`Config loaded:`, {
    checkInterval: config.Settings.checkInterval,
    prodEnabled: config.HSRPROD.enable,
    betaEnabled: config.HSRBETA.enable,
    gitEnabled: config.Git.enable,
    logSettings: config.LogOption
  });
  
  await reloadProtoIfNeeded();

  while (true) {
    try {
      const config = loadConfig();
      const { checkInterval } = config.Settings;
      const { enable: gitEnable } = config.Git;

      logger.advance(`Starting check cycle...`);
      const cycleStart = Date.now();

      const prodChanged = await checkProd();
      const betaChanged = await checkBeta();
      const anyChange = prodChanged || betaChanged;

      logger.advance(`Check cycle completed in ${Date.now() - cycleStart}ms - changes: ${anyChange}`);

      if (anyChange) {
        if (gitEnable) {
          const version = config.HSRBETA.version || config.HSRPROD.version;
          const includeRaw = config.HSRPROD.GenerateRaw || config.HSRBETA.GenerateRaw;
          logger.advance(`Pushing to git - version: ${version}, includeRaw: ${includeRaw}`);
          gitPush(version, includeRaw);
        } else {
          logger.info('[INFO] Files updated (git disabled)');
        }
      } else {
        logger.info('[INFO] No changes detected');
      }

      logger.info(`[WAIT] Sleeping for ${checkInterval} seconds...`);
      await new Promise(resolve => setTimeout(resolve, checkInterval * 1000));

    } catch (error) {
      logger.error('[ERROR] Main loop:', error instanceof Error ? error.message : error);
      logger.advance(`Main loop full error:`, error);
      await new Promise(resolve => setTimeout(resolve, 30000));
    }
  }
}

process.on('SIGINT', () => {
  logger.info('[STOP] Shutting down...');
  process.exit(0);
});

main();