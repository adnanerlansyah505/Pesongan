import { withRoute, parseJson } from '@/server/http/handler';
import { jsonOk } from '@/server/http/response';
import { register } from '@/server/modules/auth/service';
import { registerSchema } from '@/shared/schemas/auth';

export const runtime = 'nodejs';

export const POST = withRoute(
  {
    rateLimit: { limit: 5, windowMs: 15 * 60 * 1000, scope: 'auth:register' },
  },
  async ({ req, ip }) => {
    const body = await parseJson(req, registerSchema);

    const result = await register(
      {
        name: body.name,
        email: body.email,
        password: body.password,
        role: body.role,
      },
      { userAgent: req.headers.get('user-agent'), ip },
    );

    return jsonOk(result, { status: 201 });
  },
);
