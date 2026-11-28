import { NextResponse } from 'next/server';
import type { ApiError } from './errors';

const NO_STORE = {
  'Cache-Control': 'no-store, no-cache, must-revalidate',
  Pragma: 'no-cache',
};

export function jsonOk<T>(data: T, init?: ResponseInit): NextResponse {
  return NextResponse.json(
    { data },
    {
      ...init,
      headers: { ...NO_STORE, ...(init?.headers ?? {}) },
    },
  );
}

export function jsonError(error: ApiError): NextResponse {
  return NextResponse.json(
    {
      error: {
        code: error.code,
        message: error.message,
        ...(error.details === undefined ? {} : { details: error.details }),
      },
    },
    { status: error.status, headers: NO_STORE },
  );
}

export { NO_STORE };
