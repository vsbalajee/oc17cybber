import express from 'express';
import { query } from '../db';
import { upload } from '../middleware/upload';

const router = express.Router();

router.post('/', upload.single('attachment'), async (req, res) => {
  try {
    // reporter_name optional
    const { reporter_name, reporter_email, summary, product_affected, severity_guess, honeypot } = req.body;
    if (honeypot) return res.status(400).json({ error: 'bot' });
    if (!reporter_email || !summary) return res.status(400).json({ error: 'reporter_email and summary required' });

    const attachmentUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const result = await query(`INSERT INTO website_kag_tiles.vuln_reports
      (reporter_name, reporter_email, summary, product_affected, severity_guess, attachment_url)
      VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`, [reporter_name || null, reporter_email, summary, product_affected || null, severity_guess || 'low', attachmentUrl]);

    const report = result.rows[0];
    return res.status(201).json({ data: report });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'internal_error' });
  }
});

export default router;
