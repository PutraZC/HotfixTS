import { Region } from '../types';

export function buildGatewayUrl(
  host: string,
  region: Region,
  version: string,
  seed: string
): string {
  const versionParam = region === Region.CN 
    ? `CNPRODWin${version}` 
    : `OSPRODWin${version}`;
  
  const platformType = region === Region.CN ? 1 : 3;

  const params = new URLSearchParams({
    version: versionParam,
    t: String(Math.floor(Date.now() / 1000)),
    uid: '10004',
    language_type: '3',
    platform_type: String(platformType),
    dispatch_seed: seed,
    channel_id: '1',
    sub_channel_id: '1',
    is_need_url: '1',
    account_type: '1',
    account_uid: '307575403',
  });

  return `https://${host}/query_gateway?${params}`;
}

export function buildBetaUrl(
  host: string,
  versionParam: string,
  seed: string,
  platformType: number
): string {
  const params = new URLSearchParams({
    version: versionParam,
    t: String(Math.floor(Date.now() / 1000)),
    uid: '10004',
    language_type: '3',
    platform_type: String(platformType),
    dispatch_seed: seed,
    channel_id: '1',
    sub_channel_id: '1',
    is_need_url: '1',
    account_type: '1',
    account_uid: '307575403',
  });

  return `https://${host}/query_gateway?${params}`;
}

export function stripDomain(url: string | undefined | null): string {
  if (!url) return '';
  
  return url
    .replace('https://autopatchos.starrails.com/', '')
    .replace('https://autopatchcn.bhsr.com/', '');
}