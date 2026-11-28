import { ZodError } from 'zod';

export type ErrorCode =
  | 'BAD_REQUEST'
  | 'INVALID_JSON'
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'EMAIL_NOT_VERIFIED'
  | 'INVALID_CREDENTIALS'
  | 'EMAIL_ALREADY_REGISTERED'
  | 'INVALID_TOKEN'
  | 'TOKEN_EXPIRED'
  | 'RATE_LIMITED'
  | 'NOT_FOUND'
  | 'NOT_IMPLEMENTED'
  | 'INTERNAL_ERROR';

const DEFAULT_MESSAGES: Record<ErrorCode, string> = {
  BAD_REQUEST: 'Permintaan tidak valid.',
  INVALID_JSON: 'Body permintaan harus berupa JSON yang valid.',
  VALIDATION_ERROR: 'Data yang dikirim tidak valid.',
  UNAUTHORIZED: 'Anda harus masuk terlebih dahulu.',
  FORBIDDEN: 'Anda tidak memiliki akses ke resource ini.',
  EMAIL_NOT_VERIFIED: 'Verifikasi email Anda terlebih dahulu.',
  INVALID_CREDENTIALS: 'Email atau password salah.',
  EMAIL_ALREADY_REGISTERED: 'Email sudah terdaftar.',
  INVALID_TOKEN: 'Tautan tidak valid.',
  TOKEN_EXPIRED: 'Tautan sudah kedaluwarsa.',
  RATE_LIMITED: 'Terlalu banyak percobaan. Coba lagi nanti.',
  NOT_FOUND: 'Resource tidak ditemukan.',
  NOT_IMPLEMENTED: 'Fitur ini belum tersedia.',
  INTERNAL_ERROR: 'Terjadi kesalahan pada server.',
};

const STATUS_BY_CODE: Record<ErrorCode, number> = {
  BAD_REQUEST: 400,
  INVALID_JSON: 400,
  VALIDATION_ERROR: 422,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  EMAIL_NOT_VERIFIED: 403,
  INVALID_CREDENTIALS: 401,
  EMAIL_ALREADY_REGISTERED: 409,
  INVALID_TOKEN: 400,
  TOKEN_EXPIRED: 410,
  RATE_LIMITED: 429,
  NOT_FOUND: 404,
  NOT_IMPLEMENTED: 501,
  INTERNAL_ERROR: 500,
};

export class ApiError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly details?: unknown;

  constructor(code: ErrorCode, message?: string, details?: unknown) {
    super(message ?? DEFAULT_MESSAGES[code]);
    this.name = 'ApiError';
    this.code = code;
    this.status = STATUS_BY_CODE[code];
    this.details = details;
  }
}

export interface FieldErrors {
  [fieldPath: string]: string;
}

export function fieldErrorsFromZod(error: ZodError): FieldErrors {
  const fields: FieldErrors = {};
  for (const issue of error.issues) {
    const path = issue.path.join('.') || '_form';
    if (!fields[path]) fields[path] = issue.message;
  }
  return fields;
}

export function validationError(error: ZodError): ApiError {
  return new ApiError('VALIDATION_ERROR', undefined, { fields: fieldErrorsFromZod(error) });
}
