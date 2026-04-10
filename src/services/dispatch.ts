import axios from 'axios';
import { GateserverProto } from '../types/index';
import { PROTO_RELOAD_INTERVAL } from '../config/index';

// Import your compiled proto
import { Gateserver } from '../../proto/dispatch';

let lastProtoReload = 0;
let currentGateserver = Gateserver;

export async function reloadProtoIfNeeded(): Promise<void> {
  const now = Math.floor(Date.now() / 1000);
  
  if (now - lastProtoReload >= PROTO_RELOAD_INTERVAL) {
    // Dynamic import to reload
    const module = await import('../../proto/dispatch');
    currentGateserver = module.Gateserver;
    lastProtoReload = now;
    console.log('[PROTO] dispatch reloaded');
  }
}

export async function fetchDispatch(url: string): Promise<GateserverProto> {
  const response = await axios.get(url, {
    timeout: 10000,
    responseType: 'arraybuffer'
  });

  const decoded = Buffer.from(response.data);
  const gs = new currentGateserver();
  gs.parse(decoded);
  
  return gs;
}