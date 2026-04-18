import axios from 'axios';
import logger from '../utils/logger';
import { loadConfig } from '../config/index';

const logQueue: Array<{ level: string; message: string }> = [];
let isProcessingQueue = false;
const QUEUE_DELAY = 2000;

async function processLogQueue() {
  if (isProcessingQueue || logQueue.length === 0) return;
  
  isProcessingQueue = true;
  const config = loadConfig();
  
  while (logQueue.length > 0) {
    const batch = logQueue.splice(0, 5);
    const content = batch.map(l => `[${l.level}] ${l.message}`).join('\n');
    
    try {
      await axios.post(config.Webhook.logger.discord, {
        content: content.substring(0, 2000),
        username: config.Webhook.Name || undefined
      });
      await new Promise(resolve => setTimeout(resolve, QUEUE_DELAY));
    } catch (error) {
      logger.error('Failed to send webhook log batch:', error);
    }
  }
  
  isProcessingQueue = false;
}

export async function sendNotify(title: string, description: string, color: number = 5814783): Promise<void> {
  const config = loadConfig();
  
  if (!config.Webhook.enable || !config.Webhook.notify.discord) {
    logger.debug('Webhook notify disabled or no URL configured');
    return;
  }
  
  const embed = {
    title,
    description: description.substring(0, 4096),
    color,
    timestamp: new Date().toISOString(),
    footer: {
      text: 'git.ozmoon.xyz/ozmoon/HotfixTS'
    }
  };
  
  try {
    await axios.post(config.Webhook.notify.discord, {
      username: config.Webhook.Name || undefined,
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
  
  logQueue.push({ level, message });
  
  processLogQueue();
}