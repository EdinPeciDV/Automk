const multer = require('multer');
const path   = require('path');
const { uploadFile } = require('../lib/supabase');

// Store in memory buffer, then push to Supabase Storage (bucket `car-images`)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.avif'];
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, allowed.includes(ext));
  }
});

async function uploadToSupabase(file) {
  return uploadFile(file);
}

module.exports = { upload, uploadToSupabase };
