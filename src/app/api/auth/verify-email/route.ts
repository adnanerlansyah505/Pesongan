import { withRoute, parseJson } from '@/server/http/handler';
import { clearAuthCookies } from '@/server/http/cookies';
import { jsonOk } from '@/server/http/response';
import { verifyEmail } from '@/server/modules/auth/service';
import { verifyEmailSchema } from '@/shared/schemas/auth';

export const runtime = 'nodejs';

export const POST = withRoute(
  {
    rateLimit: { limit: 10, windowMs: 15 * 60 * 1000, scope: 'auth:verify-email' },
  },
  async ({ req }) => {
    const body = await parseJson(req, verifyEmailSchema);
    const result = await verifyEmail(body.token);

    // The access token carries a `verified` claim. Clear it so the user signs in
    // again and receives a token that reflects the new state.
    const response = jsonOk(result);
    return clearAuthCookies(response);
  },
);
