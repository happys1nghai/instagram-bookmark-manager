/**
 * Instagram Bookmarks API - Cloudflare Worker
 * Endpoints:
 * - POST /api/bookmarks - Create bookmark(s)
 * - GET /api/bookmarks - List all bookmarks with filters
 * - PUT /api/bookmarks/:id - Update bookmark
 * - DELETE /api/bookmarks/:id - Delete bookmark
 * - PATCH /api/bookmarks/:id/visited - Toggle visited status
 */

export default {
  async fetch(request, env) {
    // CORS headers
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    // Handle OPTIONS request
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      const url = new URL(request.url);
      const path = url.pathname;
      const method = request.method;

      // Route handlers
      if (method === 'POST' && path === '/api/bookmarks') {
        return await createBookmark(request, env, corsHeaders);
      }

      if (method === 'GET' && path === '/api/bookmarks') {
        return await listBookmarks(request, env, corsHeaders);
      }

      if (method === 'PUT' && path.startsWith('/api/bookmarks/')) {
        const id = path.split('/')[3];
        return await updateBookmark(request, env, corsHeaders, id);
      }

      if (method === 'DELETE' && path.startsWith('/api/bookmarks/')) {
        const id = path.split('/')[3];
        return await deleteBookmark(request, env, corsHeaders, id);
      }

      if (method === 'PATCH' && path.match(/\/api\/bookmarks\/\d+\/visited/)) {
        const id = path.split('/')[3];
        return await toggleVisited(request, env, corsHeaders, id);
      }

      return jsonResponse({ error: 'Not found' }, 404, corsHeaders);
    } catch (error) {
      console.error('Error:', error);
      return jsonResponse({ error: error.message }, 500, corsHeaders);
    }
  },
};

/**
 * Create bookmark(s) - supports single or batch
 */
async function createBookmark(request, env, corsHeaders) {
  const data = await request.json();
  const bookmarks = Array.isArray(data) ? data : [data];

  const results = [];
  for (const bookmark of bookmarks) {
    const {
      ig_post_id,
      ig_post_url,
      post_type,
      caption,
      thumbnail_url,
      author_username,
      author_profile_pic,
      tags,
    } = bookmark;

    // Validate required fields
    if (!ig_post_id || !ig_post_url || !post_type) {
      results.push({ error: 'Missing required fields', ig_post_id });
      continue;
    }

    try {
      // Insert or replace (upsert)
      const result = await env.DB.prepare(
        `INSERT INTO bookmarks (
          ig_post_id, ig_post_url, post_type, caption, thumbnail_url,
          author_username, author_profile_pic, tags
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(ig_post_id) DO UPDATE SET
          caption = excluded.caption,
          thumbnail_url = excluded.thumbnail_url,
          updated_at = CURRENT_TIMESTAMP`
      )
        .bind(
          ig_post_id,
          ig_post_url,
          post_type,
          caption || null,
          thumbnail_url || null,
          author_username || null,
          author_profile_pic || null,
          tags || null
        )
        .run();

      results.push({
        success: true,
        ig_post_id,
        id: result.meta.last_row_id,
      });
    } catch (error) {
      results.push({ error: error.message, ig_post_id });
    }
  }

  return jsonResponse({ results }, 200, corsHeaders);
}

/**
 * List bookmarks with filters
 */
async function listBookmarks(request, env, corsHeaders) {
  const url = new URL(request.url);
  const tag = url.searchParams.get('tag');
  const visited = url.searchParams.get('visited');
  const limit = parseInt(url.searchParams.get('limit') || '100');
  const offset = parseInt(url.searchParams.get('offset') || '0');

  let query = 'SELECT * FROM bookmarks WHERE 1=1';
  const params = [];

  if (tag) {
    query += ' AND tags LIKE ?';
    params.push(`%${tag}%`);
  }

  if (visited !== null && visited !== undefined) {
    query += ' AND has_visited = ?';
    params.push(visited === 'true' ? 1 : 0);
  }

  query += ' ORDER BY saved_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  const { results } = await env.DB.prepare(query).bind(...params).all();

  // Get total count
  let countQuery = 'SELECT COUNT(*) as total FROM bookmarks WHERE 1=1';
  const countParams = [];

  if (tag) {
    countQuery += ' AND tags LIKE ?';
    countParams.push(`%${tag}%`);
  }

  if (visited !== null && visited !== undefined) {
    countQuery += ' AND has_visited = ?';
    countParams.push(visited === 'true' ? 1 : 0);
  }

  const countResult = await env.DB.prepare(countQuery).bind(...countParams).first();

  return jsonResponse(
    {
      bookmarks: results,
      total: countResult.total,
      limit,
      offset,
    },
    200,
    corsHeaders
  );
}

/**
 * Update bookmark
 */
async function updateBookmark(request, env, corsHeaders, id) {
  const data = await request.json();
  const { tags, caption, has_visited } = data;

  const updates = [];
  const params = [];

  if (tags !== undefined) {
    updates.push('tags = ?');
    params.push(tags);
  }

  if (caption !== undefined) {
    updates.push('caption = ?');
    params.push(caption);
  }

  if (has_visited !== undefined) {
    updates.push('has_visited = ?');
    params.push(has_visited ? 1 : 0);
  }

  if (updates.length === 0) {
    return jsonResponse({ error: 'No fields to update' }, 400, corsHeaders);
  }

  updates.push('updated_at = CURRENT_TIMESTAMP');
  params.push(id);

  const query = `UPDATE bookmarks SET ${updates.join(', ')} WHERE id = ?`;
  await env.DB.prepare(query).bind(...params).run();

  return jsonResponse({ success: true, id }, 200, corsHeaders);
}

/**
 * Delete bookmark
 */
async function deleteBookmark(request, env, corsHeaders, id) {
  await env.DB.prepare('DELETE FROM bookmarks WHERE id = ?').bind(id).run();
  return jsonResponse({ success: true, id }, 200, corsHeaders);
}

/**
 * Toggle visited status
 */
async function toggleVisited(request, env, corsHeaders, id) {
  const data = await request.json();
  const { has_visited } = data;

  await env.DB.prepare('UPDATE bookmarks SET has_visited = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .bind(has_visited ? 1 : 0, id)
    .run();

  return jsonResponse({ success: true, id, has_visited }, 200, corsHeaders);
}

/**
 * Helper: JSON response
 */
function jsonResponse(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  });
}
