/** Cookie names. Shared between the BFF and middleware. */
export const ACCESS_COOKIE = 'pesongan_at';
export const REFRESH_COOKIE = 'pesongan_rt';

/** Access token lifetime in seconds (15 minutes). */
export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;

/** Refresh token lifetime in seconds (30 days). */
export const REFRESH_TOKEN_TTL_SECONDS = 30 * 24 * 60 * 60;

/** Email verification link lifetime (24 hours). */
export const VERIFICATION_TOKEN_TTL_SECONDS = 24 * 60 * 60;

/** Password reset link lifetime (1 hour). */
export const PASSWORD_RESET_TOKEN_TTL_SECONDS = 60 * 60;

/** Minimum delay between two emails of the same kind, per user (60 seconds). */
export const RESEND_COOLDOWN_SECONDS = 60;

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 72; // bcrypt truncates beyond 72 bytes
export const NAME_MIN_LENGTH = 2;
export const NAME_MAX_LENGTH = 80;

/** Routes that never require authentication. */
export const PUBLIC_ROUTES = [
  '/',
  '/cari',
  '/login',
  '/register',
  '/verify-email',
  '/resend-verification',
  '/forgot-password',
  '/reset-password',
  '/register/verifikasi',
  '/register/pilih-akun',
  '/register/pedagang/usaha',
  '/register/pedagang/tinjauan',
  '/register/pedagang/selesai',
  '/register/pelanggan/selesai',
  '/offline',
] as const;

export const PUBLIC_ROUTE_PREFIXES = [
  '/verify-email/',
  '/forgot-password/',
  '/reset-password/',
] as const;

export const DEFAULT_AUTHENTICATED_ROUTE = '/dashboard';
export const DEFAULT_UNAUTHENTICATED_ROUTE = '/login';
