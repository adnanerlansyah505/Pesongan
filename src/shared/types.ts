export type UserRole = 'customer' | 'vendor' | 'admin';

/** The user shape that is safe to send to the browser. Never includes hashes. */
export interface PublicUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  emailVerified: boolean;
  createdAt: string;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface ApiSuccessBody<T> {
  data: T;
}
