import express from 'express';
import cors from 'cors';

const app = express();

app.disable('x-powered-by');
// Render (and most PaaS) sit behind one proxy hop; needed for a correct req.ip.
app.set('trust proxy', 1);

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const GEO_EMAIL = process.env.GEO_EMAIL || 'geoconsultant@gmail.com';
const FROM_EMAIL = process.env.FROM_EMAIL || 'Ask Geo System <system@emails.liaisonit.com>';

// ---------------------------------------------------------------------------
// Limits
// ---------------------------------------------------------------------------
const MAX_SUBJECT_LENGTH = 200;
const MAX_HTML_BYTES = 200 * 1024;
const MAX_ATTACHMENTS = 2;
const MAX_ATTACHMENT_BYTES = 8 * 1024 * 1024;
const MAX_EXTRA_RECIPIENTS = 1; // besides GEO_EMAIL

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const BASE64_REGEX = /^[A-Za-z0-9+/]+={0,2}$/;

// ---------------------------------------------------------------------------
// Security headers
// ---------------------------------------------------------------------------
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (req.path.startsWith('/api')) {
    res.setHeader('Cache-Control', 'no-store');
  }
  next();
});

// ---------------------------------------------------------------------------
// CORS allowlist
// ---------------------------------------------------------------------------
const STATIC_ALLOWED_ORIGINS = new Set([
  'https://www.askgeo.in',
  'https://askgeo.in',
  ...String(process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean),
]);

const isAllowedOrigin = (origin) => {
  if (!origin) return false;
  if (STATIC_ALLOWED_ORIGINS.has(origin)) return true;
  if (/^https:\/\/[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.vercel\.app$/.test(origin)) return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/.test(origin)) return true;
  return false;
};

app.use(
  cors({
    origin: (origin, callback) => callback(null, isAllowedOrigin(origin)),
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept'],
    maxAge: 600,
  })
);

// Non-GET requests must come from an allowed browser origin.
app.use((req, res, next) => {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return next();
  if (!isAllowedOrigin(req.get('origin'))) {
    return res.status(403).json({ success: false, error: 'Origin not allowed.' });
  }
  return next();
});

// ---------------------------------------------------------------------------
// In-memory rate limiting (per IP) for POST endpoints
// ---------------------------------------------------------------------------
const RATE_WINDOWS = [
  { ms: 10 * 60 * 1000, max: 10 },
  { ms: 24 * 60 * 60 * 1000, max: 40 },
];
const LONGEST_WINDOW_MS = Math.max(...RATE_WINDOWS.map((w) => w.ms));
const rateHits = new Map(); // ip -> number[] (timestamps)

const rateLimit = (req, res, next) => {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const hits = (rateHits.get(ip) || []).filter((t) => now - t < LONGEST_WINDOW_MS);

  for (const window of RATE_WINDOWS) {
    const count = hits.filter((t) => now - t < window.ms).length;
    if (count >= window.max) {
      const oldestInWindow = hits.find((t) => now - t < window.ms);
      const retryAfter = Math.max(1, Math.ceil((oldestInWindow + window.ms - now) / 1000));
      res.setHeader('Retry-After', String(retryAfter));
      rateHits.set(ip, hits);
      return res.status(429).json({
        success: false,
        error: 'Too many requests. Please try again later.',
      });
    }
  }

  hits.push(now);
  rateHits.set(ip, hits);
  return next();
};

// Prune stale entries so the map cannot grow without bound.
setInterval(() => {
  const now = Date.now();
  for (const [ip, hits] of rateHits) {
    const fresh = hits.filter((t) => now - t < LONGEST_WINDOW_MS);
    if (fresh.length) rateHits.set(ip, fresh);
    else rateHits.delete(ip);
  }
}, 10 * 60 * 1000).unref();

// ---------------------------------------------------------------------------
// Body parsing
// ---------------------------------------------------------------------------
app.use(express.json({ limit: '12mb' }));

// Malformed / oversized JSON -> generic 400/413 without stack traces.
app.use((err, req, res, next) => {
  if (err) {
    const status = err.type === 'entity.too.large' ? 413 : 400;
    return res.status(status).json({ success: false, error: 'Invalid request body.' });
  }
  return next();
});

// ---------------------------------------------------------------------------
// Validation helpers
// ---------------------------------------------------------------------------
class ValidationError extends Error {}

const normalizeRecipients = (value) => {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value.flatMap((item) => normalizeRecipients(item)).filter(Boolean);
  }

  if (typeof value === 'string') {
    return value
      .split(',')
      .map((email) => email.trim())
      .filter(Boolean);
  }

  return [];
};

const buildRecipients = (to) => {
  const requested = normalizeRecipients(to);
  if (requested.length > MAX_EXTRA_RECIPIENTS + 1) {
    throw new ValidationError('Too many recipients.');
  }

  const geoLower = GEO_EMAIL.toLowerCase();
  const extras = [];
  for (const email of requested) {
    if (email.length > 254 || !EMAIL_REGEX.test(email)) {
      throw new ValidationError('Invalid recipient email address.');
    }
    const lower = email.toLowerCase();
    if (lower !== geoLower && !extras.includes(lower)) extras.push(lower);
  }

  if (extras.length > MAX_EXTRA_RECIPIENTS) {
    throw new ValidationError('Too many recipients.');
  }

  // Always deliver to Geo.
  return [...extras, GEO_EMAIL];
};

const sanitizeSubject = (subject) => {
  if (typeof subject !== 'string') throw new ValidationError('Invalid subject.');
  const clean = subject.replace(/[\r\n]+/g, ' ').trim();
  if (!clean) throw new ValidationError('Missing required fields: subject, html');
  if (clean.length > MAX_SUBJECT_LENGTH) throw new ValidationError('Subject is too long.');
  return clean;
};

const validateHtml = (html) => {
  if (typeof html !== 'string' || !html.trim()) {
    throw new ValidationError('Missing required fields: subject, html');
  }
  if (Buffer.byteLength(html, 'utf8') > MAX_HTML_BYTES) {
    throw new ValidationError('Email body is too large.');
  }
  return html;
};

const sanitizeFilename = (filename) => {
  const clean = String(filename || '')
    .replace(/[^A-Za-z0-9._-]/g, '-')
    .replace(/\.{2,}/g, '.')
    .replace(/^[.-]+/, '')
    .slice(0, 120);
  if (!clean || !/\.pdf$/i.test(clean)) {
    throw new ValidationError('Only PDF attachments are allowed.');
  }
  return clean;
};

const formatAttachmentsForResend = (attachments = []) => {
  if (attachments == null) return [];
  if (!Array.isArray(attachments)) throw new ValidationError('Invalid attachments.');

  const usable = attachments.filter((att) => att && (att.content || att.dataUri));
  if (usable.length > MAX_ATTACHMENTS) throw new ValidationError('Too many attachments.');

  return usable.map((att) => {
    let content = att.content || att.dataUri || '';
    if (typeof content !== 'string') throw new ValidationError('Invalid attachment content.');

    // If frontend sends a data URI, remove the prefix.
    if (content.startsWith('data:')) {
      const comma = content.indexOf(',');
      content = comma >= 0 ? content.slice(comma + 1) : '';
    }
    content = content.replace(/\s+/g, '');

    if (!content || content.length % 4 !== 0 || !BASE64_REGEX.test(content)) {
      throw new ValidationError('Attachment must be valid base64.');
    }

    const buffer = Buffer.from(content, 'base64');
    if (buffer.length > MAX_ATTACHMENT_BYTES) {
      throw new ValidationError('Attachment is too large.');
    }
    if (buffer.subarray(0, 4).toString('latin1') !== '%PDF') {
      throw new ValidationError('Only PDF attachments are allowed.');
    }

    return {
      filename: sanitizeFilename(att.filename),
      content,
    };
  });
};

// ---------------------------------------------------------------------------
// Handler
// ---------------------------------------------------------------------------
const sendEmailHandler = async (req, res) => {
  try {
    if (!RESEND_API_KEY) {
      console.error('Email API: RESEND_API_KEY is not configured.');
      return res.status(500).json({ success: false, error: 'Email delivery failed' });
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    // cc / bcc from the client are intentionally ignored (anti-relay).
    const subject = sanitizeSubject(body.subject);
    const html = validateHtml(body.html);
    const finalTo = buildRecipients(body.to);
    const resendAttachments = formatAttachmentsForResend(body.attachments);

    const payload = {
      from: FROM_EMAIL,
      to: finalTo,
      subject,
      html,
      attachments: resendAttachments.length ? resendAttachments : undefined,
    };

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const responseText = await response.text();

    if (!response.ok) {
      console.error(`Email API: Resend responded with status ${response.status}.`);
      return res.status(502).json({ success: false, error: 'Email delivery failed' });
    }

    let data = {};
    try {
      data = JSON.parse(responseText);
    } catch {
      data = {};
    }

    console.log(
      `Email API: sent (recipients=${finalTo.length}, attachments=${resendAttachments.length}, id=${data.id || 'n/a'})`
    );

    return res.status(200).json({
      success: true,
      messageId: data.id,
      sentTo: finalTo,
      attachments: resendAttachments.length,
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      return res.status(400).json({ success: false, error: error.message });
    }
    console.error('Email API: unexpected error:', error?.name || 'Error');
    return res.status(500).json({ success: false, error: 'Email delivery failed' });
  }
};

// Keep both endpoints because the frontend tries both.
app.post('/api/submit', rateLimit, sendEmailHandler);
app.post('/api/send-email', rateLimit, sendEmailHandler);

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Ask Geo email backend is running.',
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    hasResendKey: Boolean(RESEND_API_KEY),
  });
});

// Unknown routes -> 404 JSON.
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Not found.' });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Email backend running on port ${PORT}`);
});
