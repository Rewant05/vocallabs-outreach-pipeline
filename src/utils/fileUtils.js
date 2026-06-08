const fs = require('fs');
const path = require('path');

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
}

function listFiles(dirPath, extensions = []) {
  if (!fs.existsSync(dirPath)) return [];
  return fs.readdirSync(dirPath)
    .filter(file => {
      if (!extensions.length) return true;
      return extensions.includes(path.extname(file).toLowerCase());
    })
    .map(file => path.join(dirPath, file));
}

function readTextSafe(filePath) {
  if (!fs.existsSync(filePath)) return '';
  return fs.readFileSync(filePath, 'utf8');
}

module.exports = { ensureDir, listFiles, readTextSafe };
