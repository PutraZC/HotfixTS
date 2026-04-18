import { loadConfig } from './config/index';
import { reloadProtoIfNeeded } from './services/dispatch';
import { push as gitPush } from './services/git';
import { check as checkProd } from './events/prod';
import { check as checkBeta } from './events/beta';

async function main() {
  console.log('[START] Hotfix watcher started');
  await reloadProtoIfNeeded();

  while (true) {
    try {
      const config = loadConfig();
      const { checkInterval } = config.Settings;
      const { enable: gitEnable } = config.Git;

      let anyChange = false;

      const prodChanged = await checkProd();
      anyChange = anyChange || prodChanged;

      const betaChanged = await checkBeta();
      anyChange = anyChange || betaChanged;

      if (anyChange) {
        if (gitEnable) {
          const version = config.HSRBETA.version || config.HSRPROD.version;
          const includeRaw = config.HSRPROD.GenerateRaw || config.HSRBETA.GenerateRaw;
          gitPush(version, includeRaw);
        } else {
          console.log('[INFO] Files updated (git disabled)');
        }
      } else {
        console.log('[INFO] No changes detected');
      }

      console.log(`[WAIT] Sleeping for ${checkInterval} seconds...`);
      await new Promise(resolve => setTimeout(resolve, checkInterval * 1000));

    } catch (error) {
      console.error('[ERROR] Main loop:', error instanceof Error ? error.message : error);
      await new Promise(resolve => setTimeout(resolve, 30000));
    }
  }
}

process.on('SIGINT', () => {
  console.log('\n[STOP] Shutting down...');
  process.exit(0);
});

main();