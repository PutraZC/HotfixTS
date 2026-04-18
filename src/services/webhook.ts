import axios from 'axios';
import logger from '../utils/logger';
import { loadConfig } from '../config/index';

export async function sendNotify(title: string, description: string, color: number = 5814783): Promise<void> {
  const config = loadConfig();
  
  if (!config.Webhook.enable || !config.Webhook.notify.discord) {
    logger.debug('Webhook notify disabled or no URL configured');
    return;
  }
  
  const embed = {
    title,
    description,
    color,
    timestamp: new Date().toISOString(),
    footer: {
      text: 'Hotfix Watcher'
    }
  };
  
  try {
    await axios.post(config.Webhook.notify.discord, {
      embeds: [embed]
    });
    logger.debug('Webhook notify sent successfully');
  } catch (error) {
    logger.error('Failed to send webhook notify:', error);
  }
}

export async function sendLog(level: string, message: string): Promise<void> {
  const config = loadConfig();
  
  if (!config.Webhook.enable || !config.Webhook.SendLogs || !config.Webhook.logger.discord) {
    return;
  }
  
  const colors: Record<string, number> = {
    INFO: 3447003,
    WARN: 16776960,
    ERROR: 15158332,
    DEBUG: 10197915,
    ADVANCE: 12370112
  };
  
  const embed = {
    title: `[${level}] Log Message`,
    description: `\`\`\`\n${message}\n\`\`\``,
    color: colors[level] || 8421504,
    timestamp: new Date().toISOString(),
    footer: {
      text: 'Hotfix Watcher Logger'
    }
  };
  
  try {
    await axios.post(config.Webhook.logger.discord, {
      embeds: [embed]
    });
  } catch (error) {
    logger.error('Failed to send webhook log:', error);
  }
}