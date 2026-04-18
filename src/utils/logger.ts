import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
import logSymbols from 'log-symbols';

function getConfig() {
  try {
    const configPath = path.join(process.cwd(), 'config.json');
    const content = fs.readFileSync(configPath, 'utf-8');
    return JSON.parse(content);
  } catch {
    return null;
  }
}

function getLogDir(): string {
  try {
    const config = getConfig();
    return path.join(process.cwd(), config?.Path?.LogPath || 'logs');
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

async function writeLog(level: string, ...args: any[]) {
  const config = getConfig();
  const logOpt = config?.LogOption || {
    AdvanceDetailLog: false,
    DebugLog: false,
    ShowTimeInLog: false,
    SaveLogFile: false
  };
  
  if (level === 'DEBUG' && !logOpt.DebugLog && !logOpt.AdvanceDetailLog) return;
  if (level === 'ADVANCE' && !logOpt.AdvanceDetailLog) return;
  
  const timestamp = new Date().toISOString();
  const message = args.map(arg => 
    typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
  ).join(' ');
  
  const logLine = `[${timestamp}] [${level}] ${message}\n`;
  
  if (logOpt.SaveLogFile) {
    try {
      const logFile = getLogFile();
      fs.appendFileSync(logFile, logLine, 'utf8');
    } catch (error) {
      console.error('Failed to write log file:', error);
    }
  }
  
  const symbol = level === 'ERROR' ? logSymbols.error : 
                 level === 'WARN' ? logSymbols.warning : 
                 level === 'DEBUG' ? logSymbols.info : 
                 level === 'ADVANCE' ? '🔬' :
                 logSymbols.success;
                 
  const coloredLevel = level === 'ERROR' ? chalk.red(`[${level}]`) : 
                       level === 'WARN' ? chalk.yellow(`[${level}]`) : 
                       level === 'DEBUG' ? chalk.blue(`[${level}]`) : 
                       level === 'ADVANCE' ? chalk.magenta(`[${level}]`) :
                       chalk.green(`[${level}]`);
  
  const timeStr = logOpt.ShowTimeInLog ? chalk.gray(`[${new Date().toLocaleTimeString()}] `) : '';
  console.log(timeStr + symbol, coloredLevel, ...args);
  
  if (logOpt.AdvanceDetailLog && (level === 'DEBUG' || level === 'ADVANCE')) {
    const stack = new Error().stack?.split('\n')[3]?.trim() || '';
    console.log(chalk.gray(`  at ${stack}`));
  }
  
  if (config?.Webhook?.enable && config?.Webhook?.SendLogs && config?.Webhook?.logger?.discord) {
    const { sendLog } = await import('../services/webhook');
    sendLog(level, message);
  }
}

export const logger = {
  info: (...args: any[]) => writeLog('INFO', ...args),
  warn: (...args: any[]) => writeLog('WARN', ...args),
  error: (...args: any[]) => writeLog('ERROR', ...args),
  debug: (...args: any[]) => writeLog('DEBUG', ...args),
  advance: (...args: any[]) => writeLog('ADVANCE', ...args)
};

export default logger;