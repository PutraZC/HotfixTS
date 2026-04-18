import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
import logSymbols from 'log-symbols';
import { loadConfig } from '../config/index';

function getLogDir(): string {
  try {
    const config = loadConfig();
    return path.join(process.cwd(), config.Path?.LogPath || 'logs');
  } catch {
    return path.join(process.cwd(), 'logs');
  }
}

function getLogFile(): string {
  const logDir = getLogDir();
  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
  }
  return path.join(logDir, `watcher-${new Date().toISOString().split('T')[0]}.log`);
}

function writeLog(level: string, ...args: any[]) {
  const timestamp = new Date().toISOString();
  const message = args.map(arg => 
    typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
  ).join(' ');
  
  const logLine = `[${timestamp}] [${level}] ${message}\n`;
  
  try {
    const logFile = getLogFile();
    fs.appendFileSync(logFile, logLine, 'utf8');
  } catch (error) {
    console.error('Failed to write log file:', error);
  }
  
  const symbol = level === 'ERROR' ? logSymbols.error : 
                 level === 'WARN' ? logSymbols.warning : 
                 level === 'DEBUG' ? logSymbols.info : 
                 logSymbols.success;
                 
  const coloredLevel = level === 'ERROR' ? chalk.red(`[${level}]`) : 
                       level === 'WARN' ? chalk.yellow(`[${level}]`) : 
                       level === 'DEBUG' ? chalk.blue(`[${level}]`) : 
                       chalk.green(`[${level}]`);
  
  console.log(symbol, coloredLevel, ...args);
}

export const logger = {
  info: (...args: any[]) => writeLog('INFO', ...args),
  warn: (...args: any[]) => writeLog('WARN', ...args),
  error: (...args: any[]) => writeLog('ERROR', ...args),
  debug: (...args: any[]) => writeLog('DEBUG', ...args)
};

export default logger;