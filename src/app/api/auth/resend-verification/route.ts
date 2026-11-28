import { withRoute, parseJson } from '@/server/http/handler';
import { resendVerification } from '@/server/modules/auth/service';
import { resendVerificationSchema } from '@/shared/schemas/auth';

export const runtime = 'nodejs';

export const POST = withRoute(
  {
    rateLimit: { limit: 3, windowMs: 15 * 60 * 1000, scope: 'auth:resend-verification' },
  },
  async ({ req }) => {
    const body = await parseJson(req, resendVerificationSchema);
    return resendVerification(body.email);
  },
);
