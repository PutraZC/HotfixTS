import { execSync } from 'child_process';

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
  
  const files = ['hotfix.json', 'versions.json'];
  execSync(`git add ${files.join(' ')}`, { stdio: 'inherit' });
  
  if (includeRaw) {
    execSync('git add raw.json', { stdio: 'inherit' });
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