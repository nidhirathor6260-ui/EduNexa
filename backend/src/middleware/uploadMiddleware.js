import fs from 'fs';
import path from 'path';
import multer from 'multer';

const UPLOAD_ROOT = path.resolve(process.cwd(), 'uploads');

const DOCUMENT_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'image/png',
  'image/jpeg',
  'image/webp',
]);

const IMAGE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
]);

const createStorage = (subdir) =>
  multer.diskStorage({
    destination(_req, _file, cb) {
      const targetDir = path.join(UPLOAD_ROOT, subdir);
      fs.mkdirSync(targetDir, { recursive: true });
      cb(null, targetDir);
    },
    filename(_req, file, cb) {
      const ext = path.extname(file.originalname).toLowerCase();
      const safeExt = /^[.a-z0-9]+$/.test(ext) ? ext : '';
      const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExt}`;
      cb(null, uniqueName);
    },
  });

export const uploadAssignmentFile = multer({
  storage: createStorage('assignments'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    if (!DOCUMENT_MIME_TYPES.has(file.mimetype)) {
      return cb(new Error('Unsupported file type. Allowed: PDF, DOC, DOCX, TXT, PNG, JPG, WEBP.'));
    }
    return cb(null, true);
  },
});

export const uploadSubmissionFile = multer({
  storage: createStorage('submissions'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    if (!DOCUMENT_MIME_TYPES.has(file.mimetype)) {
      return cb(new Error('Unsupported file type. Allowed: PDF, DOC, DOCX, TXT, PNG, JPG, WEBP.'));
    }
    return cb(null, true);
  },
});

export const uploadProfileImage = multer({
  storage: createStorage('profiles'),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    if (!IMAGE_MIME_TYPES.has(file.mimetype)) {
      return cb(new Error('Only PNG, JPG, or WEBP images up to 2MB are allowed.'));
    }
    return cb(null, true);
  },
});
