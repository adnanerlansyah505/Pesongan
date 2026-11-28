import { sql } from 'drizzle-orm';
import { getDb } from '@/server/db/client';
import { withRoute } from '@/server/http/handler';
import { jsonOk } from '@/server/http/response';

export const runtime = 'nodejs';

export const GET = withRoute({}, async () => {
  try {
    const db = getDb();
    await db.execute(sql`select 1 as ok`);

    return {
      status: 'ok',
      database: 'connected',
      time: new Date().toISOString(),
    };
  } catch (error) {
    console.error('[health] database check failed:', error);
    return jsonOk({ status: 'degraded', database: 'unreachable' }, { status: 503 });
  }
});
