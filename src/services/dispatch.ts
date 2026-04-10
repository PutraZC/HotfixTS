import axios from 'axios';
import { PROTO_RELOAD_INTERVAL } from '../config/index';

let lastProtoReload = 0;
let ProdGateserver: any;
let BetaGateserver: any;

export async function reloadProtoIfNeeded(): Promise<void> {
  const now = Math.floor(Date.now() / 1000);
  
  if (now - lastProtoReload >= PROTO_RELOAD_INTERVAL) {
    const prodModule = await import('../../proto/dispatch.js');
    const betaModule = await import('../../proto/gateserver.js');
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
    const module = await import('../../proto/dispatch.js');
    ProdGateserver = module.Gateserver;
  }
  
  return ProdGateserver.decode(decoded);
}

export async function fetchBeta(url: string): Promise<any> {
  const response = await axios.get(url, { timeout: 10000, responseType: 'arraybuffer' });
  const decoded = Buffer.from(response.data);
  
  if (!BetaGateserver) {
    const module = await import('../../proto/gateserver.js');
    BetaGateserver = module.Gateserver;
  }
  
  return BetaGateserver.decode(decoded);
}