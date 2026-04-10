import { execSync } from 'child_process';

export function push(version: string): void {
  execSync('git add hotfix.json', { stdio: 'inherit' });
  execSync(`git commit -m "Update ${version} Hotfix"`, { stdio: 'inherit' });
  execSync('git push', { stdio: 'inherit' });
  console.log('[GIT] pushed');
}