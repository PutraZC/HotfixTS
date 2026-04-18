import axios from 'axios';
import { loadConfig } from '../config/index';
import logger from '../utils/logger';

let lastProtoReload = 0;
let ProdGateserver: any;
let BetaGateserver: any;

export async function reloadProtoIfNeeded(): Promise<void> {
  const config = loadConfig();
  const protoReloadInterval = config.Settings.ProtoReload;
  const now = Math.floor(Date.now() / 1000);
  
  if (now - lastProtoReload >= protoReloadInterval) {
    logger.advance(`Reloading protos after ${protoReloadInterval}s interval`);
    
    if (config.HSRPROD.enable) {
      const prodProtoPath = config.Path.ProdProto.replace('.ts', '.js');
      logger.advance(`Loading PROD proto from: ${prodProtoPath}`);
      const prodModule = await import(`../../${prodProtoPath}`);
      ProdGateserver = prodModule.Gateserver;
    }
    
    if (config.HSRBETA.enable) {
      const betaProtoPath = config.Path.BetaProto.replace('.ts', '.js');
      logger.advance(`Loading BETA proto from: ${betaProtoPath}`);
      const betaModule = await import(`../../${betaProtoPath}`);
      BetaGateserver = betaModule.Gateserver;
    }
    
    lastProtoReload = now;
    logger.info('[PROTO] Protos reloaded');
  }
}

export async function fetchDispatch(url: string): Promise<any> {
  logger.advance(`fetchDispatch called with URL: ${url}`);
  
  const response = await axios.get(url, { timeout: 10000 });
  logger.advance(`Response received, size: ${response.data.length} chars`);
  
  const base64String = response.data;
  const decoded = Buffer.from(base64String, 'base64');
  logger.advance(`Base64 decoded, protobuf size: ${decoded.length} bytes`);
  
  if (!ProdGateserver) {
    const config = loadConfig();
    const prodProtoPath = config.Path.ProdProto.replace('.ts', '.js');
    const module = await import(`../../${prodProtoPath}`);
    ProdGateserver = module.Gateserver;
  }
  
  const result = ProdGateserver.decode(new Uint8Array(decoded));
  logger.advance(`Protobuf decoded successfully`);
  return result;
}

export async function fetchBeta(url: string): Promise<any> {
  logger.advance(`fetchBeta called with URL: ${url}`);
  
  const response = await axios.get(url, { timeout: 10000 });
  logger.advance(`Response received, size: ${response.data.length} chars`);
  
  const base64String = response.data;
  const decoded = Buffer.from(base64String, 'base64');
  logger.advance(`Base64 decoded, protobuf size: ${decoded.length} bytes`);
  
  if (!BetaGateserver) {
    const config = loadConfig();
    const betaProtoPath = config.Path.BetaProto.replace('.ts', '.js');
    const module = await import(`../../${betaProtoPath}`);
    BetaGateserver = module.Gateserver;
  }
  
  const result = BetaGateserver.decode(new Uint8Array(decoded));
  logger.advance(`Protobuf decoded successfully`);
  return result;
}