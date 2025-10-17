import express from 'express';
import { query } from '../db';

const router = express.Router();

router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const result = await query(`SELECT id, slug, title, body_md, updated_at FROM website_kag_tiles.pages WHERE slug = $1`, [slug]);
    if (!result.rowCount) return res.status(404).json({ error: 'not_found' });
    return res.json({ data: result.rows[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'internal_error' });
  }
});

export default router;
