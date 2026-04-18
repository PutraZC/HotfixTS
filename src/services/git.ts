import { execSync } from 'child_process';
import { readdirSync } from 'fs';
import { join } from 'path';
import logger from '../utils/logger';
import { loadConfig } from '../config/index';

function getOutputPath(): string {
  try {
    const config = loadConfig();
    const outputPath = config.Path?.OutputPath;
    if (outputPath && outputPath.trim() !== '') {
      return outputPath;
    }
  } catch {}
  return process.cwd();
}

export function push(version: string, includeRaw: boolean = false): void {
  logger.advance(`Git push started - version: ${version}, includeRaw: ${includeRaw}`);
  
  const outputPath = getOutputPath();
  const username = process.env.GIT_USERNAME;
  const token = process.env.GIT_TOKEN;
  
  if (username && token) {
    logger.advance(`Setting git credentials from env vars`);
    try {
      const remote = execSync('git remote get-url origin').toString().trim();
      logger.debug(`Original remote: ${remote}`);
      
      const url = new URL(remote);
      url.username = username;
      url.password = token;
      const maskedUrl = url.toString().replace(token, '***');
      
      execSync(`git remote set-url origin ${url.toString()}`);
      logger.advance(`Git remote updated: ${maskedUrl}`);
    } catch (error) {
      logger.error('Git Failed to set credentials:', error);
      logger.advance(`Git credential error details:`, error);
    }
  } else {
    logger.advance(`No git credentials in env vars, using system config`);
  }
  
  const files = ['hotfix.json', 'versions.json'].map(f => join(outputPath, f));
  logger.advance(`Staging files: ${files.join(', ')}`);
  
  try {
    execSync(`git add ${files.map(f => `"${f}"`).join(' ')}`, { stdio: 'pipe' });
    logger.debug(`Files staged successfully`);
  } catch (error) {
    logger.error('Git Failed to stage files:', error);
  }
  
  if (includeRaw) {
    logger.advance(`Looking for raw files to stage...`);
    const allFiles = readdirSync(outputPath);
    const rawFiles = allFiles.filter(f => f.endsWith('_raw.json')).map(f => join(outputPath, f));
    
    if (rawFiles.length > 0) {
      logger.advance(`Found ${rawFiles.length} raw files: ${rawFiles.join(', ')}`);
      try {
        execSync(`git add ${rawFiles.map(f => `"${f}"`).join(' ')}`, { stdio: 'pipe' });
        logger.debug(`Raw files staged successfully`);
      } catch (error) {
        logger.error('Git Failed to stage raw files:', error);
      }
    } else {
      logger.advance(`No raw files found`);
    }
  }
  
  logger.advance(`Checking for changes to commit...`);
  try {
    const status = execSync('git status --porcelain').toString().trim();
    
    if (!status) {
      logger.info('No changes to commit');
      logger.advance(`Git status clean, nothing to commit`);
      return;
    }
    
    logger.advance(`Changes detected:\n${status}`);
    
    const commitMsg = `Update ${version} Hotfix`;
    logger.advance(`Committing with message: "${commitMsg}"`);
    execSync(`git commit -m "${commitMsg}"`, { stdio: 'pipe' });
    logger.debug(`Commit successful`);
    
    logger.advance(`Pushing to remote...`);
    const pushOutput = execSync('git push', { stdio: 'pipe' }).toString();
    logger.advance(`Push output: ${pushOutput}`);
    
    logger.info('Git Pushed successfully');
  } catch (error) {
    logger.error('Git operation failed:', error);
    logger.advance(`Git error details:`, error);
  }
}