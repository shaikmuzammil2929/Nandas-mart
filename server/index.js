import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import Razorpay from 'razorpay';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'data.json');
const DIST_DIR = path.join(__dirname, '..', 'dist');

const app = express();
app.use(cors());
app.use(express.json({ limit: '20mb' }));

// AWS S3 Client (ap-south-2)
const AWS_REGION = process.env.AWS_REGION || 'ap-south-2';
const AWS_S3_BUCKET = process.env.AWS_S3_BUCKET || 'nandas-mart-assets-2026';
const s3Client =
  process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
    ? new S3Client({
        region: AWS_REGION,
        credentials: {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
        },
      })
    : null;

// Razorpay Client
const razorpay =
  process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
    ? new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      })
    : null;

function readStore() {
  try {
    if (!fs.existsSync(DATA_FILE)) return {};
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  } catch {
    return {};
  }
}

function writeStore(next) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(next, null, 2));
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'Nandas Mart API',
    region: AWS_REGION,
    bucket: AWS_S3_BUCKET,
    s3Configured: Boolean(s3Client),
    razorpayConfigured: Boolean(razorpay),
    timestamp: Date.now(),
  });
});

// Live Store Read/Write (persisted to data.json for real-time cross-panel sync)
app.get('/api/store', (_req, res) => {
  const data = readStore();
  return res.json({ data: Object.keys(data).length ? data : null });
});

app.post('/api/store', (req, res) => {
  try {
    const current = readStore();
    const merged = {
      ...current,
      ...req.body,
      updatedAt: Date.now(),
    };
    writeStore(merged);
    return res.json({ ok: true, updatedAt: merged.updatedAt });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Delivery Partner Authentication (validates against deliveryUsers created in Admin Panel)
app.post('/api/delivery/login', (req, res) => {
  const { userId, password } = req.body || {};
  const uid = String(userId || '').trim();
  const uidDigits = uid.replace(/\D/g, '').slice(-10);
  const pw = String(password || '').trim();
  const store = readStore();
  const users = Array.isArray(store.deliveryUsers) ? store.deliveryUsers : [];
  const found = users.find((u) => {
    if (u.active === false) return false;
    const uPhoneDigits = String(u.phone || '').replace(/\D/g, '').slice(-10);
    const idMatch = String(u.userId || '').trim().toLowerCase() === uid.toLowerCase();
    const phoneMatch = uidDigits.length >= 10 && uPhoneDigits === uidDigits;
    const passMatch = String(u.password || '').trim() === pw;
    return (idMatch || phoneMatch) && passMatch;
  });
  if (!found) {
    return res.status(401).json({ ok: false, error: 'Invalid Delivery Partner ID or Password' });
  }
  const { password: _pw, ...safeUser } = found;
  return res.json({ ok: true, user: safeUser });
});

// AWS S3 Image Upload (accepts base64 dataUrl)
app.post('/api/s3/upload', async (req, res) => {
  try {
    if (!s3Client) {
      return res.status(500).json({ error: 'AWS S3 not configured' });
    }
    const { dataUrl, filename = `img-${Date.now()}.png`, folder = 'uploads' } = req.body;
    if (!dataUrl || !dataUrl.includes('base64,')) {
      return res.status(400).json({ error: 'Invalid base64 image' });
    }
    const [meta, base64Data] = dataUrl.split('base64,');
    const contentType = meta.replace('data:', '').replace(';', '') || 'image/png';
    const buffer = Buffer.from(base64Data, 'base64');
    const cleanName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    const key = `${folder}/${Date.now()}-${cleanName}`;

    await s3Client.send(
      new PutObjectCommand({
        Bucket: AWS_S3_BUCKET,
        Key: key,
        Body: buffer,
        ContentType: contentType,
      })
    );

    const url = `https://${AWS_S3_BUCKET}.s3.${AWS_REGION}.amazonaws.com/${key}`;
    return res.json({ ok: true, key, url });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Razorpay: Create Order
app.post('/api/razorpay/order', async (req, res) => {
  try {
    if (!razorpay) {
      return res.status(500).json({ error: 'Razorpay not configured' });
    }
    const amountInRupees = Number(req.body.amount || 1);
    const receipt = req.body.receipt || `NM_${Date.now()}`;
    const order = await razorpay.orders.create({
      amount: Math.round(amountInRupees * 100),
      currency: 'INR',
      receipt,
    });
    return res.json({
      ok: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Razorpay: Verify Payment Signature
app.post('/api/razorpay/verify', (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expected === razorpay_signature) {
      return res.json({ ok: true, verified: true });
    }
    return res.status(400).json({ ok: false, verified: false, error: 'Signature mismatch' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Serve built Vite frontend if dist/ exists
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

const PORT = Number(process.env.PORT || 5000);
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Nandas Mart API server listening on port ${PORT} (S3: ${AWS_S3_BUCKET}, Region: ${AWS_REGION})`);
});
