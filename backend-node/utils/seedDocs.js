const fs = require('fs');
const path = require('path');
const Document = require('../models/Document');

const uploadDir = path.join(__dirname, '..', 'uploads');
const seedDir = path.join(__dirname, '..', 'seed_docs');

const DEMO_SEED_FILES = [
  { file: 'Master_Service_Agreement.txt', mimeType: 'text/plain', classification: 'Vendor Agreement' },
  { file: '2_Financial_Forecast_Data.csv', mimeType: 'text/csv', classification: 'Financial Report' },
  { file: 'test_employee_contract.txt', mimeType: 'text/plain', classification: 'Employment Contract' },
  { file: 'suspicious_invoice.txt', mimeType: 'text/plain', classification: 'Vendor Agreement' },
];

function restoreSeedFileIfNeeded(filename) {
  if (!filename || !filename.startsWith('demo-')) return;
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  const base = filename.slice('demo-'.length);
  const srcPath = path.join(seedDir, path.basename(base));
  const dstPath = path.join(uploadDir, path.basename(filename));
  if (fs.existsSync(srcPath) && !fs.existsSync(dstPath)) {
    fs.copyFileSync(srcPath, dstPath);
  }
}

async function ensureDemoDocuments(workspaceId) {
  if (!fs.existsSync(seedDir)) return;
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  for (const item of DEMO_SEED_FILES) {
    const srcPath = path.join(seedDir, item.file);
    if (!fs.existsSync(srcPath)) continue;
    const demoFilename = `demo-${item.file}`;
    const dstPath = path.join(uploadDir, demoFilename);
    if (!fs.existsSync(dstPath)) {
      fs.copyFileSync(srcPath, dstPath);
    }
    const exists = await Document.findOne({ workspaceId, filename: demoFilename });
    if (!exists) {
      const stats = fs.statSync(srcPath);
      await Document.create({
        workspaceId,
        filename: demoFilename,
        originalName: item.file,
        mimeType: item.mimeType,
        size: stats.size,
        status: 'classified',
        classification: item.classification,
      });
    }
  }
}

module.exports = {
  restoreSeedFileIfNeeded,
  ensureDemoDocuments,
};
