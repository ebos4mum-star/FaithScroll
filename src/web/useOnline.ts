import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

/** Minimal surface of expo-network (injectable for tests). It reads the OS connectivity state; it makes no network requests of its own. */
export interface NetworkBackend {
  getNetworkStateAsync(): Promise<{ isConnected?: boolean; isInternetReachable?: boolean }>;
  addNetworkStateListener(l: (s: { isConnected?: boolean; isInternetReachable?: boolean }) => void): { remove(): void };
}
export const isOnlineState = (s: { isConnected?: boolean; isInternetReachable?: boolean }) => s.isConnected !== false && s.isInternetReachable !== false;

/** A one-off connectivity re-check for a "Try again" action, independent of useOnline's own listener (which
 *  already updates it automatically \u2014 this exists so the button performs a real check, not a no-op). */
export async function checkOnlineNow(os: string = Platform.OS, backend?: NetworkBackend): Promise<boolean> {
  if (os === 'web') return typeof navigator === 'undefined' || typeof navigator.onLine !== 'boolean' ? true : navigator.onLine;
  let net: NetworkBackend | null = backend ?? null;
  if (!net) { try { net = require('expo-network') as NetworkBackend; } catch { return true; } }
  try { return isOnlineState(await net.getNetworkStateAsync()); } catch { return true; }
}

/** Connectivity: browser online/offline events on the web, expo-network (OS state, no probing requests) on iOS and Android. */
export function useOnline(os: string = Platform.OS, backend?: NetworkBackend): boolean {
  const [on, setOn] = useState(() => (typeof navigator === 'undefined' || typeof navigator.onLine !== 'boolean' || os !== 'web' ? true : navigator.onLine));
  useEffect(() => {
    if (os === 'web') {
      if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
      const up = () => setOn(true), down = () => setOn(false);
      window.addEventListener('online', up); window.addEventListener('offline', down);
      return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down); };
    }
    let net: NetworkBackend | null = backend ?? null;
    if (!net) { try { net = require('expo-network') as NetworkBackend; } catch { return; } }
    let alive = true;
    net.getNetworkStateAsync().then((s) => { if (alive) setOn(isOnlineState(s)); }).catch(() => {});
    const sub = net.addNetworkStateListener((s) => setOn(isOnlineState(s)));
    return () => { alive = false; sub?.remove?.(); };
  }, [os, backend]);
  return on;
}
