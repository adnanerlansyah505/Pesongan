import { withRoute, parseJson } from '@/server/http/handler';
import { setAuthCookies } from '@/server/http/cookies';
import { jsonOk } from '@/server/http/response';
import { login } from '@/server/modules/auth/service';
import { loginSchema } from '@/shared/schemas/auth';

export const runtime = 'nodejs';

export const POST = withRoute(
  {
    rateLimit: { limit: 5, windowMs: 15 * 60 * 1000, scope: 'auth:login' },
  },
  async ({ req, ip }) => {
    const body = await parseJson(req, loginSchema);

    const result = await login(body, {
      userAgent: req.headers.get('user-agent'),
      ip,
    });

    const response = jsonOk({ user: result.user });
    return setAuthCookies(response, result.tokens);
  },
);
