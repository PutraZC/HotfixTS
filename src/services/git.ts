import { execSync } from 'child_process';
import { readdirSync } from 'fs';
import { resolve } from 'path';

export function push(version: string, includeRaw: boolean = false): void {
  const username = process.env.GIT_USERNAME;
  const token = process.env.GIT_TOKEN;
  
  if (username && token) {
    try {
      const remote = execSync('git remote get-url origin').toString().trim();
      const url = new URL(remote);
      url.username = username;
      url.password = token;
      execSync(`git remote set-url origin ${url.toString()}`);
    } catch (error) {
      console.error('[GIT] Failed to set credentials:', error);
    }
  }
  
  execSync('git add hotfix.json versions.json', { stdio: 'inherit' });
  
  if (includeRaw) {
    const files = readdirSync(process.cwd());
    const rawFiles = files.filter(f => f.endsWith('_raw.json'));
    if (rawFiles.length > 0) {
      execSync(`git add ${rawFiles.join(' ')}`, { stdio: 'inherit' });
    }
  }
  
  try {
    execSync(`git commit -m "Update ${version} Hotfix"`, { stdio: 'inherit' });
  } catch (error) {
    console.log('[GIT] Nothing to commit');
    return;
  }
  
  execSync('git push', { stdio: 'inherit' });
  console.log('[GIT] pushed');
}