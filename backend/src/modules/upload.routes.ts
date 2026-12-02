import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { config } from '../config';
import { authRequired } from '../auth/auth';
import { execute } from '../database/oracle';

export const uploadRouter = Router();

const ALLOWED = /^(image\/(jpeg|png|webp|gif|svg\+xml)|application\/(pdf|msword|vnd\.openxmlformats-officedocument\.wordprocessingml\.document))$/;

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(config.uploadDir, { recursive: true });
    cb(null, config.uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: config.uploadMaxMb * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    cb(null, ALLOWED.test(file.mimetype));
  },
});

// Public admission upload (photo / birth certificate) — unauthenticated but validated
export const publicUpload = multer({
  storage,
  limits: { fileSize: config.uploadMaxMb * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, ALLOWED.test(file.mimetype)),
});

uploadRouter.post('/', authRequired, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file or disallowed type' });
  const rel = `/uploads/${req.file.filename}`;
  try {
    await execute(`INSERT INTO MEDIA_FILES (FILE_NAME, FILE_PATH, MIME_TYPE, FILE_SIZE, UPLOADED_BY)
                    VALUES (:1,:2,:3,:4,:5)`,
      [req.file.originalname, rel, req.file.mimetype, req.file.size, req.user?.userId ?? null]);
  } catch { /* metadata log is best-effort */ }
  res.status(201).json({ path: rel, url: rel, fileName: req.file.filename });
});
