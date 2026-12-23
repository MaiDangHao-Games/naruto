/**
 * Van Lam Academy — Cloudflare Workers + D1 REST API
 * Features:
 * - Real Auth with PBKDF2-SHA256 salted password hashing + HMAC-SHA256 signed Bearer tokens
 * - 15-Stage Progress sync with server-side anti-cheat telemetry validation
 * - Teacher Custom Question CMS (GET / POST / DELETE)
 * - Leaderboard & 6-character Class Rooms
 */
export interface Env {
  DB: D1Database;
  JWT_SECRET?: string;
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

interface DbUserRow {
  id: string;
  username: string;
  password_hash: string;
  display_name: string;
  role: 'student' | 'teacher' | 'admin';
  grade_tier: 1 | 2 | 3;
  gold: number;
  gems: number;
  total_stars: number;
  created_at: string;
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

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

async function hashPassword(password: string, existingSalt?: string): Promise<string> {
  const enc = new TextEncoder();
  const saltBytes = existingSalt
    ? fromBase64Url(existingSalt)
    : crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBytes, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    256,
  );
  return `${toBase64Url(saltBytes)}.${toBase64Url(new Uint8Array(derived))}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, hash] = stored.split('.');
  if (!salt || !hash) return false;
  const computed = await hashPassword(password, salt);
  return computed === stored;
}

async function signToken(
  payload: { sub: string; username: string; role: string; exp: number },
  secret: string,
): Promise<string> {
  const enc = new TextEncoder();
  const headerB64 = toBase64Url(enc.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const payloadB64 = toBase64Url(enc.encode(JSON.stringify(payload)));
  const data = `${headerB64}.${payloadB64}`;
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return `${data}.${toBase64Url(new Uint8Array(sig))}`;
}

async function verifyToken(
  token: string,
  secret: string,
): Promise<{ sub: string; username: string; role: string; exp: number } | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, sigB64] = parts;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify'],
  );
  const valid = await crypto.subtle.verify(
    'HMAC',
    key,
    fromBase64Url(sigB64),
    enc.encode(`${headerB64}.${payloadB64}`),
  );
  if (!valid) return null;
  const decoded = JSON.parse(new TextDecoder().decode(fromBase64Url(payloadB64))) as {
    sub: string;
    username: string;
    role: string;
    exp: number;
  };
  if (decoded.exp < Math.floor(Date.now() / 1000)) return null;
  return decoded;
}

function toPublicUser(row: DbUserRow) {
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    role: row.role,
    gradeTier: row.grade_tier,
    gold: row.gold,
    stars: row.total_stars,
    level: Math.max(1, Math.floor(row.total_stars / 3) + 1),
    createdAt: row.created_at,
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const path = url.pathname;
    const jwtSecret = env.JWT_SECRET || 'vanlam-dev-secret-change-in-prod';

    const getAuthClaims = async () => {
      const authHeader = request.headers.get('Authorization') || '';
      if (!authHeader.startsWith('Bearer ')) return null;
      return verifyToken(authHeader.slice(7).trim(), jwtSecret);
    };

    try {
      if (path === '/api/health') {
        return json({ ok: true, service: 'van-lam-academy-api', auth: 'jwt-pbkdf2' });
      }

      // ==================== AUTH ENDPOINTS ====================
      if (path === '/api/auth/register' && request.method === 'POST') {
        const body = (await request.json()) as {
          username?: string;
          password?: string;
          displayName?: string;
          role?: 'student' | 'teacher';
          gradeTier?: 1 | 2 | 3;
        };
        const cleanUser = (body.username ?? '').trim().toLowerCase();
        const cleanName = (body.displayName ?? '').trim();
        const password = body.password ?? '';

        if (!/^[a-z0-9_]{3,20}$/.test(cleanUser)) {
          return json({ ok: false, error: 'Tên đăng nhập gồm 3–20 ký tự chữ thường, số hoặc _.' }, 400);
        }
        if (cleanName.length < 2) {
          return json({ ok: false, error: 'Vui lòng nhập họ và tên hiển thị.' }, 400);
        }
        if (password.length < 6) {
          return json({ ok: false, error: 'Mật khẩu phải có tối thiểu 6 ký tự.' }, 400);
        }

        const existing = await env.DB.prepare('SELECT id FROM users WHERE username = ?')
          .bind(cleanUser)
          .first();
        if (existing) {
          return json({ ok: false, error: 'Tên đăng nhập này đã tồn tại tại Học viện.' }, 409);
        }

        const id = `usr_${crypto.randomUUID()}`;
        const passwordHash = await hashPassword(password);
        const role = body.role === 'teacher' ? 'teacher' : 'student';
        const gradeTier = body.gradeTier === 1 || body.gradeTier === 3 ? body.gradeTier : 2;

        await env.DB.prepare(
          'INSERT INTO users (id, username, password_hash, display_name, role, grade_tier, gold, gems, total_stars) VALUES (?, ?, ?, ?, ?, ?, 300, 50, 0)',
        )
          .bind(id, cleanUser, passwordHash, cleanName, role, gradeTier)
          .run();

        const created = await env.DB.prepare('SELECT * FROM users WHERE id = ?')
          .bind(id)
          .first<DbUserRow>();

        const token = await signToken(
          { sub: id, username: cleanUser, role, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 14 },
          jwtSecret,
        );

        return json({ ok: true, token, user: created ? toPublicUser(created) : null }, 201);
      }

      if (path === '/api/auth/login' && request.method === 'POST') {
        const body = (await request.json()) as { username?: string; password?: string };
        const cleanUser = (body.username ?? '').trim().toLowerCase();
        const password = body.password ?? '';

        const userRow = await env.DB.prepare('SELECT * FROM users WHERE username = ?')
          .bind(cleanUser)
          .first<DbUserRow>();

        if (!userRow || !(await verifyPassword(password, userRow.password_hash))) {
          return json({ ok: false, error: 'Sai tên đăng nhập hoặc mật khẩu.' }, 401);
        }

        const token = await signToken(
          {
            sub: userRow.id,
            username: userRow.username,
            role: userRow.role,
            exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 14,
          },
          jwtSecret,
        );

        return json({ ok: true, token, user: toPublicUser(userRow) });
      }

      if (path === '/api/auth/me' && request.method === 'GET') {
        const claims = await getAuthClaims();
        if (!claims) return json({ ok: false, error: 'Unauthorized' }, 401);

        const userRow = await env.DB.prepare('SELECT * FROM users WHERE id = ?')
          .bind(claims.sub)
          .first<DbUserRow>();
        if (!userRow) return json({ ok: false, error: 'User not found' }, 404);

        return json({ ok: true, user: toPublicUser(userRow) });
      }

      // ==================== LEADERBOARD ====================
      if (path === '/api/leaderboard' && request.method === 'GET') {
        const { results } = await env.DB.prepare(
          'SELECT display_name, total_stars, gold, grade_tier FROM users ORDER BY total_stars DESC, gold DESC LIMIT 50',
        )
          .bind()
          .all();
        return json({ leaderboard: results });
      }

      // ==================== QUESTIONS CMS ====================
      if (path === '/api/questions' && request.method === 'GET') {
        const topic = url.searchParams.get('topic');
        const stmt = topic
          ? env.DB.prepare('SELECT * FROM custom_questions WHERE topic = ? ORDER BY created_at DESC').bind(topic)
          : env.DB.prepare('SELECT * FROM custom_questions ORDER BY created_at DESC').bind();
        const { results } = await stmt.all();
        return json({ questions: results });
      }

      if (path === '/api/questions' && request.method === 'POST') {
        const claims = await getAuthClaims();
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
          'INSERT INTO custom_questions (id, topic, grade_tier, difficulty, prompt, options_json, correct_index, hint, author_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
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
            claims?.sub ?? null,
          )
          .run();
        return json({ ok: true, id }, 201);
      }

      if (path.startsWith('/api/questions/') && request.method === 'DELETE') {
        const id = decodeURIComponent(path.slice('/api/questions/'.length));
        await env.DB.prepare('DELETE FROM custom_questions WHERE id = ?').bind(id).run();
        return json({ ok: true });
      }

      // ==================== PROGRESS & ANTI-CHEAT ====================
      if (path === '/api/progress' && request.method === 'POST') {
        const claims = await getAuthClaims();
        const body = (await request.json()) as {
          userId?: string;
          stageId: string;
          stars: number;
          damage: number;
          elapsedSec: number;
        };
        const userId = claims?.sub ?? body.userId;
        if (!userId) return json({ ok: false, error: 'Missing userId' }, 401);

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
          .bind(userId, body.stageId, body.stars, body.damage, body.elapsedSec)
          .run();

        // Update total stars on user row
        await env.DB.prepare(
          `UPDATE users SET total_stars = (SELECT COALESCE(SUM(stars), 0) FROM stage_progress WHERE user_id = ?) WHERE id = ?`,
        )
          .bind(userId, userId)
          .run();

        return json({ ok: true });
      }

      // ==================== CLASS ROOMS ====================
      if (path === '/api/rooms' && request.method === 'POST') {
        const body = (await request.json()) as { code: string; name: string; stageId: string; hostName: string };
        await env.DB.prepare(
          'INSERT OR REPLACE INTO class_rooms (code, name, stage_id, host_name) VALUES (?, ?, ?, ?)',
        )
          .bind(body.code.toUpperCase(), body.name, body.stageId, body.hostName)
          .run();
        return json({ ok: true, code: body.code.toUpperCase() }, 201);
      }

      if (path.startsWith('/api/rooms/') && request.method === 'GET') {
        const code = decodeURIComponent(path.slice('/api/rooms/'.length)).toUpperCase();
        const room = await env.DB.prepare('SELECT * FROM class_rooms WHERE code = ?').bind(code).first();
        if (!room) return json({ ok: false, error: 'Không tìm thấy phòng học này.' }, 404);
        const { results } = await env.DB.prepare(
          'SELECT * FROM room_scores WHERE room_code = ? ORDER BY stars DESC, total_damage DESC LIMIT 50',
        )
          .bind(code)
          .all();
        return json({ ok: true, room, scores: results });
      }

      return json({ ok: false, error: 'Not found' }, 404);
    } catch (err) {
      return json({ ok: false, error: String(err) }, 500);
    }
  },
};
