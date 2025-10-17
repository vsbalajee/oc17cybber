import multer from 'multer';
import path from 'path';
import fs from 'fs';

const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Restrict file types: pdf, zip, txt
const fileFilter: multer.FileFilterCallback = (req, file, cb) => {
  const allowed = ['application/pdf', 'application/zip', 'application/x-zip-compressed', 'text/plain', 'application/octet-stream'];
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new Error('Unsupported file type'));
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
    cb(null, name);
  }
});

export const upload = multer({ storage, fileFilter, limits: { fileSize: 10 * 1024 * 1024 } });
