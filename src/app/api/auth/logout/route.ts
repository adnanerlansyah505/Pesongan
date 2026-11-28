import { withRoute } from '@/server/http/handler';
import { clearAuthCookies } from '@/server/http/cookies';
import { jsonOk } from '@/server/http/response';
import { logout } from '@/server/modules/auth/service';
import { REFRESH_COOKIE } from '@/shared/constants';

export const runtime = 'nodejs';

export const POST = withRoute({ auth: 'optional' }, async ({ req }) => {
  const token = req.cookies.get(REFRESH_COOKIE)?.value;
  await logout(token);

  const response = jsonOk({ success: true });
  return clearAuthCookies(response);
});
