import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';
import {
  MENU_PRICE_CATALOG,
  ORDER_STATUS_LIST,
  type OrderItemSummary,
  type OrderRecord,
  type OrderStatus,
  type PublicOrderTrack,
} from './src/data/orderTypes.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname);
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const ORDERS_FILE = path.resolve(DATA_DIR, 'orders.json');
const ADMIN_AUTH_FILE = path.resolve(DATA_DIR, 'admin.json');

function resolvePort(): number {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--port' && args[i + 1]) {
      const parsed = Number(args[i + 1]);
      if (Number.isInteger(parsed) && parsed > 0) return parsed;
    }
    if (arg.startsWith('--port=')) {
      const parsed = Number(arg.slice('--port='.length));
      if (Number.isInteger(parsed) && parsed > 0) return parsed;
    }
  }

  const defaultAppPort = Number(process.env.DEFAULT_APP_PORT);
  const envPort = Number(process.env.PORT);
  const nginxPort = Number(process.env.NGINX_PORT);

  if (Number.isInteger(nginxPort) && nginxPort > 0 && envPort === nginxPort) {
    return Number.isInteger(defaultAppPort) && defaultAppPort > 0 ? defaultAppPort : 3000;
  }

  if (process.env.NODE_ENV !== 'production') {
    return Number.isInteger(defaultAppPort) && defaultAppPort > 0 ? defaultAppPort : 3000;
  }

  return Number.isInteger(envPort) && envPort > 0 ? envPort : 3000;
}

const PORT = resolvePort();

const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 16
    ? process.env.ADMIN_SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 8;
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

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

interface StoredAdminCredential {
  salt: string;
  hash: string;
  createdAt: string;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function writeJsonAtomic(filePath: string, payload: unknown): void {
  ensureDataDir();
  const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function readOrders(): OrderRecord[] {
  try {
    if (!fs.existsSync(ORDERS_FILE)) return [];
    const raw = fs.readFileSync(ORDERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as OrderRecord[]) : [];
  } catch {
    return [];
  }
}

function saveOrders(orders: OrderRecord[]): void {
  writeJsonAtomic(ORDERS_FILE, orders);
}

function readClaimedAdmin(): StoredAdminCredential | null {
  try {
    if (!fs.existsSync(ADMIN_AUTH_FILE)) return null;
    const raw = fs.readFileSync(ADMIN_AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAdminCredential>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return parsed as StoredAdminCredential;
    }
    return null;
  } catch {
    return null;
  }
}

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE ?? '').trim();
}

function hashPasscode(passcode: string, saltHex: string): string {
  return crypto.scryptSync(passcode, saltHex, 64).toString('hex');
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyAdminPasscode(passcode: string): boolean {
  const envPass = getEnvPasscode();
  if (envPass.length > 0) {
    return safeEqualStrings(passcode, envPass);
  }
  const claimed = readClaimedAdmin();
  if (!claimed) return false;
  const candidateHash = hashPasscode(passcode, claimed.salt);
  return safeEqualStrings(candidateHash, claimed.hash);
}

function signAdminToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp: expiresAt, nonce: crypto.randomBytes(8).toString('hex') }),
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');
  if (!safeEqualStrings(sigB64, expectedSig)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.header('authorization') ?? '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Admin sign-in required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  next();
}

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(clientKey);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(clientKey, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_LOGIN_ATTEMPTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

function toPublicTrack(order: OrderRecord): PublicOrderTrack {
  return {
    orderCode: order.orderCode,
    customerName: order.customerName,
    mode: order.mode,
    items: order.items,
    subtotal: order.subtotal,
    vat: order.vat,
    total: order.total,
    status: order.status,
    statusNote: order.statusNote,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}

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
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  // --- Customer Order Routes ---
  app.post('/api/orders', (req, res) => {
    const body = req.body as {
      customerName?: unknown;
      customerPhone?: unknown;
      mode?: unknown;
      items?: unknown;
    };

    const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';
    const customerPhone =
      typeof body.customerPhone === 'string' ? body.customerPhone.trim().slice(0, 24) : '';
    const mode = body.mode === 'Dine-In' ? 'Dine-In' : body.mode === 'Pickup' ? 'Pickup' : null;

    if (!customerName || customerName.length > 80) {
      res.status(400).json({ error: 'Please provide a valid customer name (1–80 characters).' });
      return;
    }
    if (!mode) {
      res.status(400).json({ error: 'Order mode must be Pickup or Dine-In.' });
      return;
    }
    if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 50) {
      res.status(400).json({ error: 'Please include at least one valid menu item.' });
      return;
    }

    const validatedItems: OrderItemSummary[] = [];
    for (const rawItem of body.items) {
      if (!rawItem || typeof rawItem !== 'object') {
        res.status(400).json({ error: 'Invalid menu item payload.' });
        return;
      }
      const itemObj = rawItem as { id?: unknown; quantity?: unknown };
      const id = typeof itemObj.id === 'string' ? itemObj.id : '';
      const quantity = typeof itemObj.quantity === 'number' ? Math.floor(itemObj.quantity) : 0;
      const catalogItem = MENU_PRICE_CATALOG[id];

      if (!catalogItem || quantity < 1 || quantity > 30) {
        res.status(400).json({ error: 'Unrecognized menu item or invalid quantity.' });
        return;
      }

      validatedItems.push({
        id,
        name: catalogItem.name,
        unitPrice: catalogItem.price,
        quantity,
      });
    }

    const subtotal = validatedItems.reduce(
      (sum, entry) => sum + entry.unitPrice * entry.quantity,
      0,
    );
    const vat = Math.round(subtotal * 0.05);
    const total = subtotal + vat;

    const existing = readOrders();
    const nextNumber = 1041 + existing.length;
    const orderCode = `CH-${nextNumber}`;
    const now = new Date().toISOString();

    const newOrder: OrderRecord = {
      id: crypto.randomUUID(),
      orderCode,
      customerName,
      customerPhone,
      mode,
      items: validatedItems,
      subtotal,
      vat,
      total,
      status: 'Pending',
      statusNote: 'Waiting for café confirmation.',
      createdAt: now,
      updatedAt: now,
    };

    saveOrders([newOrder, ...existing]);
    res.status(201).json({ order: toPublicTrack(newOrder) });
  });

  app.get('/api/orders/track/:code', (req, res) => {
    const rawCode = (req.params.code ?? '').trim().toUpperCase();
    if (!/^CH-\d{3,8}$/.test(rawCode)) {
      res.status(400).json({ error: 'Invalid order code format (e.g. CH-1041).' });
      return;
    }

    const orders = readOrders();
    const found = orders.find((o) => o.orderCode.toUpperCase() === rawCode);
    if (!found) {
      res.status(404).json({ error: `No order found with code ${rawCode}.` });
      return;
    }

    res.status(200).json({ order: toPublicTrack(found) });
  });

  // --- Admin Auth & Order Management Routes ---
  app.get('/api/admin/auth-status', (_req, res) => {
    const envPass = getEnvPasscode();
    if (envPass.length > 0) {
      res.status(200).json({ configured: true, source: 'env' });
      return;
    }
    const claimed = readClaimedAdmin();
    if (claimed) {
      res.status(200).json({ configured: true, source: 'claimed' });
      return;
    }
    res.status(200).json({ configured: false, source: 'unconfigured' });
  });

  app.post('/api/admin/bootstrap', (req, res) => {
    if (getEnvPasscode().length > 0 || readClaimedAdmin() !== null) {
      res.status(409).json({ error: 'Admin passcode is already configured. Please sign in.' });
      return;
    }

    const body = req.body as { passcode?: unknown };
    const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
    if (passcode.length < 8 || passcode.length > 128) {
      res.status(400).json({ error: 'Passcode must be between 8 and 128 characters.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPasscode(passcode, salt);
    writeJsonAtomic(ADMIN_AUTH_FILE, {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    });

    const session = signAdminToken();
    res.status(201).json(session);
  });

  app.post('/api/admin/login', (req, res) => {
    const clientKey = req.ip || 'local';
    if (!checkRateLimit(clientKey)) {
      res.status(429).json({ error: 'Too many sign-in attempts. Please wait a few minutes.' });
      return;
    }

    if (getEnvPasscode().length === 0 && readClaimedAdmin() === null) {
      res.status(400).json({ error: 'Admin passcode is not set up yet.' });
      return;
    }

    const body = req.body as { passcode?: unknown };
    const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
    if (!passcode || !verifyAdminPasscode(passcode)) {
      res.status(401).json({ error: 'Incorrect admin passcode.' });
      return;
    }

    loginAttempts.delete(clientKey);
    const session = signAdminToken();
    res.status(200).json(session);
  });

  app.get('/api/admin/orders', requireAdmin, (_req, res) => {
    const orders = readOrders();
    res.status(200).json({ orders });
  });

  app.patch('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
    const orderId = (req.params.id ?? '').trim();
    const body = req.body as { status?: unknown; statusNote?: unknown };
    const nextStatus = typeof body.status === 'string' ? (body.status as OrderStatus) : null;

    if (!nextStatus || !ORDER_STATUS_LIST.includes(nextStatus)) {
      res.status(400).json({ error: 'Invalid order status value.' });
      return;
    }

    const statusNote =
      typeof body.statusNote === 'string'
        ? body.statusNote.trim().slice(0, 160)
        : '';

    const orders = readOrders();
    const idx = orders.findIndex((o) => o.id === orderId);
    if (idx === -1) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    const defaultNoteByStatus: Record<OrderStatus, string> = {
      Pending: 'Waiting for café confirmation.',
      Confirmed: 'Order confirmed by barista team.',
      Preparing: 'Currently being prepared at the espresso bar.',
      Ready: 'Ready for pickup at the Banani counter.',
      Completed: 'Order handed over and completed.',
      Cancelled: 'Order cancelled by café staff.',
    };

    const updated: OrderRecord = {
      ...orders[idx],
      status: nextStatus,
      statusNote: statusNote || defaultNoteByStatus[nextStatus],
      updatedAt: new Date().toISOString(),
    };

    orders[idx] = updated;
    saveOrders(orders);
    res.status(200).json({ order: updated });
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
