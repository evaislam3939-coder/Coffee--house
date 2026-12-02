import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname);
const PORT = Number(process.env.PORT) || 3000;

const ALLOWED_ROOT_FILES = [
  'index.html',
  'package.json',
  'tsconfig.json',
  'vite.config.ts',
  'metadata.json',
  '.env.example',
  'server.ts',
  '.github/workflows/deploy.yml',
];

const MAX_ZIP_SOURCE_BYTES = 80 * 1024 * 1024;

function isInsideDir(targetPath: string, baseDir: string): boolean {
  const resolvedTarget = path.resolve(targetPath);
  const resolvedBase = path.resolve(baseDir);
  return resolvedTarget.startsWith(resolvedBase + path.sep);
}

function addDirectoryToZip(
  zip: JSZip,
  sourceDir: string,
  zipFolderName: string,
  totalBytesRef: { count: number },
): void {
  if (!fs.existsSync(sourceDir)) return;

  const entries = fs.readdirSync(sourceDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    if (entry.isSymbolicLink()) continue;

    const fullPath = path.resolve(sourceDir, entry.name);
    if (!isInsideDir(fullPath, sourceDir)) continue;

    const archivePath = `${zipFolderName}/${entry.name}`;
    if (entry.isDirectory()) {
      addDirectoryToZip(zip, fullPath, archivePath, totalBytesRef);
    } else if (entry.isFile()) {
      const stat = fs.statSync(fullPath);
      if (totalBytesRef.count + stat.size > MAX_ZIP_SOURCE_BYTES) {
        continue;
      }
      totalBytesRef.count += stat.size;
      const content = fs.readFileSync(fullPath);
      zip.file(archivePath, content);
    }
  }
}

async function buildProjectZipBuffer(): Promise<Buffer> {
  const zip = new JSZip();
  const rootFolder = zip.folder('coffee-house-website');
  if (!rootFolder) {
    throw new Error('Failed to initialize ZIP archive');
  }

  const totalBytesRef = { count: 0 };

  for (const fileName of ALLOWED_ROOT_FILES) {
    const filePath = path.resolve(ROOT_DIR, fileName);
    if (!isInsideDir(filePath, ROOT_DIR)) continue;
    if (!fs.existsSync(filePath)) continue;

    const stat = fs.lstatSync(filePath);
    if (stat.isSymbolicLink() || !stat.isFile()) continue;

    totalBytesRef.count += stat.size;
    rootFolder.file(fileName, fs.readFileSync(filePath));
  }

  const srcDir = path.resolve(ROOT_DIR, 'src');
  if (fs.existsSync(srcDir) && isInsideDir(srcDir, ROOT_DIR)) {
    addDirectoryToZip(rootFolder, srcDir, 'src', totalBytesRef);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    if (fs.existsSync(distDir) && isInsideDir(distDir, ROOT_DIR)) {
      addDirectoryToZip(rootFolder, distDir, 'dist', totalBytesRef);
    }
  }

  return zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });
}

async function handleDownloadZip(_req: Request, res: Response): Promise<void> {
  try {
    const zipBuffer = await buildProjectZipBuffer();
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="coffee-house-website.zip"',
    );
    res.setHeader('Content-Length', String(zipBuffer.length));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).send(zipBuffer);
  } catch (error) {
    console.error('ZIP archive error:', error);
    res.status(500).json({ error: 'Unable to prepare project ZIP archive.' });
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.get('/api/download-zip', (req, res) => {
    void handleDownloadZip(req, res);
  });

  app.get('/coffee-house-website.zip', (req, res) => {
    void handleDownloadZip(req, res);
  });

  const isProduction = process.env.NODE_ENV === 'production';

  if (isProduction) {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
