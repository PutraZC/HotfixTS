import axios from 'axios';
import { GateserverProto, BetaGateserverProto } from '../types';
import { PROTO_RELOAD_INTERVAL } from '../config/index';

import { Gateserver as ProdGateserver } from '../../proto/dispatch';
import { Gateserver as BetaGateserver } from '../../proto/gateserver';

let lastProtoReload = 0;
let currentProdGateserver = ProdGateserver;
let currentBetaGateserver = BetaGateserver;

export async function reloadProtoIfNeeded(): Promise<void> {
  const now = Math.floor(Date.now() / 1000);
  
  if (now - lastProtoReload >= PROTO_RELOAD_INTERVAL) {
    const prodModule = await import('../../proto/dispatch');
    const betaModule = await import('../../proto/gateserver');
    currentProdGateserver = prodModule.Gateserver;
    currentBetaGateserver = betaModule.Gateserver;
    lastProtoReload = now;
    console.log('[PROTO] Protos reloaded');
  }
}

export async function fetchDispatch(url: string): Promise<GateserverProto> {
  const response = await axios.get(url, {
    timeout: 10000,
    responseType: 'arraybuffer'
  });

  const decoded = Buffer.from(response.data);
  const gs = new currentProdGateserver();
  gs.parse(decoded);
  
  return gs;
}

export async function fetchBeta(url: string): Promise<BetaGateserverProto> {
  const response = await axios.get(url, {
    timeout: 10000,
    responseType: 'arraybuffer'
  });

  const decoded = Buffer.from(response.data);
  const gs = new currentBetaGateserver();
  gs.parse(decoded);
  
  return gs;
}