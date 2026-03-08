const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
const PORT = 5000;

// ── Log Redirection ─────────────────────────────────────────────────────────
const logFile = path.join(__dirname, 'logs.txt');
const logStream = fs.createWriteStream(logFile, { flags: 'a' });

const originalLog = console.log;
const originalError = console.error;

const formatArgs = (args) => {
  return args.map(arg => typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)).join(' ');
};

console.log = (...args) => {
  const msg = `[${new Date().toISOString()}] LOG: ${formatArgs(args)}\n`;
  logStream.write(msg);
  originalLog.apply(console, args);
};

console.error = (...args) => {
  const msg = `[${new Date().toISOString()}] ERR: ${formatArgs(args)}\n`;
  logStream.write(msg);
  originalError.apply(console, args);
};

console.log('--- Server Logging Initialized ---');

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Multer Storage ──────────────────────────────────────────────────────────
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// ── In-Memory Store ─────────────────────────────────────────────────────────
let claims = [];
const imageHashes = new Map(); // hash -> claimId

// ── AI Simulation ───────────────────────────────────────────────────────────
const DAMAGE_TYPES = ['Pest Attack', 'Flood Damage', 'Drought Stress', 'Disease'];
const SEVERITIES = ['Low', 'Medium', 'High'];
const CAUSES = {
  'Pest Attack':    'Infestation by insects such as aphids, stem borers or whiteflies causing tissue damage.',
  'Flood Damage':   'Waterlogging due to excess rainfall leading to root asphyxiation and nutrient leaching.',
  'Drought Stress': 'Prolonged dry spell causing cell dehydration, wilting, and reduced photosynthesis.',
  'Disease':        'Fungal or bacterial pathogen infection causing lesions, blight, or rot.',
};

function simulateAI() {
  const damageType = DAMAGE_TYPES[Math.floor(Math.random() * DAMAGE_TYPES.length)];
  return {
    damageType,
    possibleCause: CAUSES[damageType],
    confidenceScore: Math.floor(Math.random() * 16) + 80, // 80–95
    severity: SEVERITIES[Math.floor(Math.random() * SEVERITIES.length)],
  };
}

function hashFile(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

// ── Routes ──────────────────────────────────────────────────────────────────

// Submit new claim
app.post('/api/claims', upload.array('images', 5), (req, res) => {
  console.log('--- New Claim Submission ---');
  console.log('Body:', req.body);
  console.log('Files:', req.files ? req.files.length : 0);
  try {
    const { farmerName, cropType, notes, latitude, longitude } = req.body;
    if (!farmerName || !cropType || !req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'farmerName, cropType, and at least one image are required.' });
    }

    // Fraud detection (checking the first image for duplicate)
    const firstFile = req.files[0];
    const hash = hashFile(firstFile.path);
    let isFraud = false;
    let duplicateClaimId = null;
    if (imageHashes.has(hash)) {
      isFraud = true;
      duplicateClaimId = imageHashes.get(hash);
    }

    const aiResult = simulateAI();
    const claim = {
      id: uuidv4(),
      farmerName,
      cropType,
      notes: notes || '',
      location: {
        lat: latitude ? parseFloat(latitude) : null,
        lng: longitude ? parseFloat(longitude) : null
      },
      imageUrls: req.files.map(f => `/uploads/${f.filename}`),
      imageFilenames: req.files.map(f => f.filename),
      ...aiResult,
      status: 'Pending Review',
      isFraud,
      duplicateClaimId,
      submittedAt: new Date().toISOString(),
      timeline: [
        { step: 'Submitted',       completedAt: new Date().toISOString() },
        { step: 'AI Verified',     completedAt: new Date().toISOString() },
        { step: 'Officer Review',  completedAt: null },
        { step: 'Approved',        completedAt: null },
      ],
    };

    if (!isFraud) imageHashes.set(hash, claim.id);
    claims.push(claim);

    res.status(201).json(claim);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// List all claims
app.get('/api/claims', (req, res) => {
  res.json(claims.slice().reverse());
});

// Get single claim
app.get('/api/claims/:id', (req, res) => {
  const claim = claims.find(c => c.id === req.params.id);
  if (!claim) return res.status(404).json({ error: 'Claim not found.' });
  res.json(claim);
});

// Update claim status (approve / reject)
app.put('/api/claims/:id/status', (req, res) => {
  const claim = claims.find(c => c.id === req.params.id);
  if (!claim) return res.status(404).json({ error: 'Claim not found.' });

  const { status } = req.body; // 'Approved' | 'Rejected'
  if (!['Approved', 'Rejected'].includes(status)) {
    return res.status(400).json({ error: 'Status must be Approved or Rejected.' });
  }

  claim.status = status;
  const now = new Date().toISOString();

  // Update timeline
  const reviewStep = claim.timeline.find(t => t.step === 'Officer Review');
  if (reviewStep) reviewStep.completedAt = now;

  if (status === 'Approved') {
    const approvedStep = claim.timeline.find(t => t.step === 'Approved');
    if (approvedStep) approvedStep.completedAt = now;
  }

  res.json(claim);
});

// ── Start ───────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅  AgriClaim API running on http://localhost:${PORT}`);
});
