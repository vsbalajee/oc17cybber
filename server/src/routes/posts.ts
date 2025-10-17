import express from 'express';
import { query } from '../db';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { search, tag, limit = 10, offset = 0 } = req.query as any;
    let baseSql = `SELECT id, type, slug, title, body_md, tags, published_at, author, hero_url FROM website_kag_tiles.posts`;
    const clauses: string[] = [];
    const params: any[] = [];
    if (search) {
      params.push(`%${search}%`);
      clauses.push(`(title ILIKE $${params.length} OR body_md ILIKE $${params.length})`);
    }
    if (tag) {
      params.push(tag);
      clauses.push(`$${params.length} = ANY(tags)`);
    }
    if (clauses.length) baseSql += ' WHERE ' + clauses.join(' AND ');
    baseSql += ' ORDER BY published_at DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(Number(limit));
    params.push(Number(offset));

    const result = await query(baseSql, params);
    return res.json({ data: result.rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'internal_error' });
  }
});

router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const result = await query(`SELECT id, type, slug, title, body_md, tags, published_at, author, hero_url FROM website_kag_tiles.posts WHERE slug = $1`, [slug]);
    if (!result.rowCount) return res.status(404).json({ error: 'not_found' });
    return res.json({ data: result.rows[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'internal_error' });
  }
});

export default router;
