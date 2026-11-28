/**
 * Screen Wake Lock helpers.
 *
 * Vendors need the screen to stay on while they are in "mode berjualan",
 * otherwise the browser suspends the page and position updates stop. Browsers
 * release the lock automatically when the tab is hidden, so the caller must
 * re-request it on visibilitychange.
 */

interface WakeLockSentinelLike extends EventTarget {
  readonly released: boolean;
  release(): Promise<void>;
}

interface WakeLockLike {
  request(type: 'screen'): Promise<WakeLockSentinelLike>;
}

function wakeLockApi(): WakeLockLike | null {
  if (typeof navigator === 'undefined') return null;
  const candidate = (navigator as Navigator & { wakeLock?: WakeLockLike }).wakeLock;
  return candidate ?? null;
}

export function isWakeLockSupported(): boolean {
  return wakeLockApi() !== null;
}

export async function requestWakeLock(): Promise<WakeLockSentinelLike | null> {
  const api = wakeLockApi();
  if (!api) return null;

  try {
    return await api.request('screen');
  } catch {
    // Denied or unavailable (battery saver, unsupported browser). The feature
    // degrades gracefully: tracking still works while the screen stays on.
    return null;
  }
}
