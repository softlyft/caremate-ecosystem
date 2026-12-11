import Constants from 'expo-constants';
import { NativeModules, Platform } from 'react-native';

const LOOPBACK = new Set(['localhost', '127.0.0.1', '::1']);

/**
 * The simulator cannot open the Mac's loopback. Medplum's login page also
 * redirects from the API port to the app port, so those two are forwarded
 * by scripts/local-ehr-proxy.mjs.
 */
const BROWSER_PORT_MAP: Record<string, string> = {
  '8103': '8113',
  '3000': '3010',
};

function hostFrom(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.includes('://') ? value : `http://${value}`);
    const host = url.hostname;
    if (!host || LOOPBACK.has(host)) return null;
    return host;
  } catch {
    return null;
  }
}

export function devMachineHost(): string | null {
  if (!__DEV__) return null;
  const scriptUrl = NativeModules.SourceCode?.scriptURL as string | undefined;
  return (
    hostFrom(Constants.expoConfig?.hostUri) ??
    hostFrom(Constants.expoGoConfig?.debuggerHost) ??
    hostFrom(scriptUrl) ??
    (Platform.OS === 'android' ? '10.0.2.2' : null)
  );
}

export function rewriteLoopbackUrl(
  value: string,
  host: string | null | undefined,
  browser = false,
): string {
  if (!host || LOOPBACK.has(host)) return value;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return value;
  }
  if (!LOOPBACK.has(url.hostname)) return value;
  const mapped = browser ? BROWSER_PORT_MAP[url.port] : undefined;
  url.hostname = host;
  if (mapped) url.port = mapped;
  return url.toString();
}

export function deviceReachableUrl(value: string): string {
  return rewriteLoopbackUrl(value, devMachineHost(), false);
}

export function browserReachableUrl(value: string): string {
  return rewriteLoopbackUrl(value, devMachineHost(), true);
}
