import type { APIRoute } from 'astro';
import { checkDirectusHealth } from '@/lib/directus';
import { isSmtpConfigured } from '@/lib/server/mailer';

export const prerender = false;

export const GET: APIRoute = async () => {
  const mem = process.memoryUsage();
  const cms = await checkDirectusHealth();

  return new Response(
    JSON.stringify({
      status: 'ok',
      uptimeSeconds: Math.round(process.uptime()),
      cms: {
        provider: 'directus',
        configured: cms.configured,
        reachable: cms.reachable,
      },
      smtp: {
        configured: isSmtpConfigured(),
      },
      memoryMB: {
        rss: Math.round((mem.rss / 1024 / 1024) * 10) / 10,
        heapUsed: Math.round((mem.heapUsed / 1024 / 1024) * 10) / 10,
        heapTotal: Math.round((mem.heapTotal / 1024 / 1024) * 10) / 10,
      },
      timestamp: new Date().toISOString(),
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    }
  );
};
