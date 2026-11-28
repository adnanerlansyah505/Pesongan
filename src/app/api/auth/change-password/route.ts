import { withRoute, parseJson } from '@/server/http/handler';
import { setAuthCookies } from '@/server/http/cookies';
import { jsonOk } from '@/server/http/response';
import { changePassword } from '@/server/modules/auth/service';
import { changePasswordSchema } from '@/shared/schemas/auth';

export const runtime = 'nodejs';

export const POST = withRoute(
  {
    auth: 'authenticated',
    rateLimit: { limit: 5, windowMs: 15 * 60 * 1000, scope: 'auth:change-password' },
  },
  async ({ req, user, ip }) => {
    const body = await parseJson(req, changePasswordSchema);

    const result = await changePassword(
      user!.id,
      { currentPassword: body.currentPassword, password: body.password },
      { userAgent: req.headers.get('user-agent'), ip },
    );

    const response = jsonOk({ user: result.user });
    return setAuthCookies(response, result.tokens);
  },
);
