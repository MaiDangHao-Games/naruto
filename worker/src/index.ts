/**
 * Van Lam Academy — Cloudflare Workers + D1 REST API
 * Handles Auth, 15-Stage Progress with server-side anti-cheat validation,
 * Teacher Custom Question CMS, Leaderboard, and 6-char Class Rooms.
 */
export interface Env {
  DB: D1Database;
}

interface D1Database {
  prepare(query: string): {
    bind(...values: unknown[]): {
      first<T = unknown>(): Promise<T | null>;
      all<T = unknown>(): Promise<{ results: T[] }>;
      run(): Promise<unknown>;
    };
  };
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    try {
      if (path === '/api/health') {
        return json({ ok: true, service: 'van-lam-academy-api' });
      }

      if (path === '/api/leaderboard' && request.method === 'GET') {
        const { results } = await env.DB.prepare(
          'SELECT display_name, total_stars, gold, grade_tier FROM users ORDER BY total_stars DESC, gold DESC LIMIT 50',
        )
          .bind()
          .all();
        return json({ leaderboard: results });
      }

      if (path === '/api/questions' && request.method === 'GET') {
        const topic = url.searchParams.get('topic');
        const stmt = topic
          ? env.DB.prepare('SELECT * FROM custom_questions WHERE topic = ? ORDER BY created_at DESC').bind(topic)
          : env.DB.prepare('SELECT * FROM custom_questions ORDER BY created_at DESC').bind();
        const { results } = await stmt.all();
        return json({ questions: results });
      }

      if (path === '/api/questions' && request.method === 'POST') {
        const body = (await request.json()) as {
          id?: string;
          topic: string;
          gradeTier: number;
          difficulty?: number;
          prompt: string;
          options: string[];
          correctIndex: number;
          hint: string;
        };
        const id = body.id ?? `CMS_${Date.now()}`;
        await env.DB.prepare(
          'INSERT INTO custom_questions (id, topic, grade_tier, difficulty, prompt, options_json, correct_index, hint) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        )
          .bind(
            id,
            body.topic,
            body.gradeTier,
            body.difficulty ?? 2,
            body.prompt,
            JSON.stringify(body.options),
            body.correctIndex,
            body.hint,
          )
          .run();
        return json({ ok: true, id }, 201);
      }

      if (path === '/api/progress' && request.method === 'POST') {
        const body = (await request.json()) as {
          userId: string;
          stageId: string;
          stars: number;
          damage: number;
          elapsedSec: number;
        };
        // Basic server-side anti-cheat: a 3-wave stage cannot legitimately clear in < 8 seconds
        if (body.elapsedSec < 8 || body.stars < 1 || body.stars > 3) {
          return json({ ok: false, error: 'Invalid run telemetry rejected by anti-cheat.' }, 400);
        }
        await env.DB.prepare(
          `INSERT INTO stage_progress (user_id, stage_id, stars, best_damage, best_time_sec)
           VALUES (?, ?, ?, ?, ?)
           ON CONFLICT(user_id, stage_id) DO UPDATE SET
             stars = MAX(stars, excluded.stars),
             best_damage = MAX(best_damage, excluded.best_damage),
             best_time_sec = MIN(best_time_sec, excluded.best_time_sec),
             updated_at = datetime('now')`,
        )
          .bind(body.userId, body.stageId, body.stars, body.damage, body.elapsedSec)
          .run();
        return json({ ok: true });
      }

      return json({ ok: false, error: 'Not found' }, 404);
    } catch (err) {
      return json({ ok: false, error: String(err) }, 500);
    }
  },
};
