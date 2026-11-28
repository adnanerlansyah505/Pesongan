/**
 * Browser platform adapters.
 *
 * Everything in `src/platform` talks to browser APIs and is safe to import from
 * client components. Nothing here imports the server layer.
 */
export * as location from './location';
export * as wakeLock from './wake-lock';
export * as storage from './storage';
export * as push from './push';
export * as map from './map';
