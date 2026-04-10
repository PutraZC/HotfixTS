import { execSync } from 'child_process';

export function push(version: string): void {
  const username = process.env.GIT_USERNAME;
  const token = process.env.GIT_TOKEN;
  
  if (username && token) {
    // Parse remote URL dan inject credentials
    const remote = execSync('git remote get-url origin').toString().trim();
    const url = new URL(remote);
    url.username = username;
    url.password = token;
    
    execSync(`git remote set-url origin ${url.toString()}`);
  }
  
  execSync('git add hotfix.json', { stdio: 'inherit' });
  execSync(`git commit -m "Update ${version} Hotfix"`, { stdio: 'inherit' });
  execSync('git push', { stdio: 'inherit' });
  console.log('[GIT] pushed');
}