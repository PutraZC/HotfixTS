import axios from 'axios';
import { loadConfig } from '../config/index';

let lastProtoReload = 0;
let ProdGateserver: any;
let BetaGateserver: any;

export async function reloadProtoIfNeeded(): Promise<void> {
  const config = loadConfig();
  const protoReloadInterval = config.Settings.ProtoReload;
  const now = Math.floor(Date.now() / 1000);
  
  if (now - lastProtoReload >= protoReloadInterval) {
    const prodProtoPath = config.Path.ProdProto.replace('.ts', '.js');
    const betaProtoPath = config.Path.BetaProto.replace('.ts', '.js');
    
    const prodModule = await import(`../../${prodProtoPath}`);
    const betaModule = await import(`../../${betaProtoPath}`);
    ProdGateserver = prodModule.Gateserver;
    BetaGateserver = betaModule.Gateserver;
    lastProtoReload = now;
    console.log('[PROTO] Protos reloaded');
  }
}

export async function fetchDispatch(url: string): Promise<any> {
  const response = await axios.get(url, { timeout: 10000, responseType: 'arraybuffer' });
  const decoded = Buffer.from(response.data);
  
  if (!ProdGateserver) {
    const config = loadConfig();
    const prodProtoPath = config.Path.ProdProto.replace('.ts', '.js');
    const module = await import(`../../${prodProtoPath}`);
    ProdGateserver = module.Gateserver;
  }
  
  return ProdGateserver.decode(decoded);
}

export async function fetchBeta(url: string): Promise<any> {
  const response = await axios.get(url, { timeout: 10000, responseType: 'arraybuffer' });
  const decoded = Buffer.from(response.data);
  
  if (!BetaGateserver) {
    const config = loadConfig();
    const betaProtoPath = config.Path.BetaProto.replace('.ts', '.js');
    const module = await import(`../../${betaProtoPath}`);
    BetaGateserver = module.Gateserver;
  }
  
  return BetaGateserver.decode(decoded);
}