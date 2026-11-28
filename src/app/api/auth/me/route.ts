import { withRoute } from '@/server/http/handler';
import { getMe } from '@/server/modules/auth/service';

export const runtime = 'nodejs';

export const GET = withRoute({ auth: 'authenticated' }, async ({ user }) => {
  const current = await getMe(user!.id);
  return { user: current };
});
