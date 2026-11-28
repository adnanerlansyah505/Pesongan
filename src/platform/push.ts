/**
 * Push notification stub.
 *
 * Not implemented in the boilerplate on purpose: the PRD ships "vendor nearby"
 * notifications in a later milestone, and the delivery path (VAPID keys, a
 * scheduler, quiet hours) is a decision that should be made with real usage
 * data. The shape below is the seam the feature will plug into.
 */

export type PushPermission = 'default' | 'granted' | 'denied' | 'unsupported';

export function getPushPermission(): PushPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

export async function requestPushPermission(): Promise<PushPermission> {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';

  try {
    return await Notification.requestPermission();
  } catch {
    return 'denied';
  }
}

/**
 * Registers this device for push. Throws until the server side exists, so the
 * UI never silently pretends notifications are on.
 */
export async function registerForPush(): Promise<never> {
  throw new Error('Push notification belum tersedia di versi ini.');
}
