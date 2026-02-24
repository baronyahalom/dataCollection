// src/pages/api/events.ts
import type { APIRoute } from 'astro';
import { createClient } from '@wix/sdk';
import { items } from '@wix/data';

const COLLECTION_ID = '@yahalomb/minimalreprocollection/events';

export const POST: APIRoute = async ({ request }) => {
  console.log('[API /api/events] Handler entered');

  try {
    const body = await request.json();
    console.log('[API /api/events] Parsed body:', JSON.stringify(body));

    const { title, eventType } = body as { title?: unknown; eventType?: unknown };

    if (typeof title !== 'string' || !title.trim() || typeof eventType !== 'string' || !eventType.trim()) {
      return new Response(
        JSON.stringify({ success: false, error: 'title and eventType are required (strings)' }),
        { status: 400, statusText: 'Bad Request', headers: { 'Content-Type': 'application/json' } },
      );
    }

    const authorization = request.headers.get('Authorization');
    console.log('[API /api/events] Authorization header present:', Boolean(authorization));

    if (!authorization) {
      return new Response(
        JSON.stringify({ success: false, error: 'Missing Authorization header' }),
        { status: 401, statusText: 'Unauthorized', headers: { 'Content-Type': 'application/json' } },
      );
    }

    const wixClient = createClient({
      modules: { items },
      auth: {
        getAuthHeaders: async () => ({
          headers: { Authorization: authorization },
        }),
      },
    });

    const insertItem = wixClient.use(items.insert) as typeof items.insert;
    const inserted = await insertItem(COLLECTION_ID, {
      title: title.trim(),
      eventType: eventType.trim(),
      createdAt: new Date().toISOString(),
    });

    console.log('[API /api/events] Inserted item:', JSON.stringify(inserted));

    return new Response(JSON.stringify({ success: true, item: inserted }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    console.error('[API /api/events] Failed:', message);

    return new Response(JSON.stringify({ success: false, error: message }), {
      status: 500,
      statusText: 'Internal Server Error',
      headers: { 'Content-Type': 'application/json' },
    });
  }
};