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

const formatArgs = (args) =>
  args.map(arg => typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)).join(' ');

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

// ── AI Simulation Data ──────────────────────────────────────────────────────
const DAMAGE_TYPES = ['Pest Attack', 'Flood Damage', 'Drought Stress', 'Disease'];
const SEVERITIES   = ['Low', 'Medium', 'High'];

const CAUSES = {
  'Pest Attack':    'Infestation by insects such as aphids, stem borers or whiteflies causing tissue damage.',
  'Flood Damage':   'Waterlogging due to excess rainfall leading to root asphyxiation and nutrient leaching.',
  'Drought Stress': 'Prolonged dry spell causing cell dehydration, wilting, and reduced photosynthesis.',
  'Disease':        'Fungal or bacterial pathogen infection causing lesions, blight, or rot.',
};

// Risk level: severity + damage-type penalty
const RISK_LEVEL = {
  Low:    { 'Pest Attack': 'Medium Risk', 'Flood Damage': 'Medium Risk', 'Drought Stress': 'Low Risk',    'Disease': 'Low Risk'    },
  Medium: { 'Pest Attack': 'High Risk',   'Flood Damage': 'High Risk',   'Drought Stress': 'Medium Risk', 'Disease': 'Medium Risk' },
  High:   { 'Pest Attack': 'High Risk',   'Flood Damage': 'High Risk',   'Drought Stress': 'High Risk',   'Disease': 'High Risk'   },
};

const RISK_REASON = {
  'Low Risk':    'Minor crop stress detected. Damage appears limited and manageable with timely intervention.',
  'Medium Risk': 'Moderate crop damage detected. Financial impact is possible if not addressed promptly.',
  'High Risk':   'Severe crop damage detected. Significant financial loss is likely without immediate assistance.',
};

const PREVENTIVE_SUGGESTIONS = {
  'Flood Damage': [
    'Improve drainage channels and bunds around your crop fields.',
    'Consider flood-resistant crop varieties for the next season.',
    'Monitor rainfall forecasts and prepare water diversion systems.',
    'Elevate seedbeds where possible to reduce waterlogging.',
  ],
  'Drought Stress': [
    'Install drip or sprinkler irrigation systems to conserve water.',
    'Sow drought-resistant and short-duration crop varieties.',
    'Use mulching to retain soil moisture around the crop base.',
    'Monitor soil moisture levels regularly and irrigate in early morning.',
  ],
  'Pest Attack': [
    'Apply integrated pest management (IPM) techniques immediately.',
    'Regularly inspect crop leaves and stems for early pest signs.',
    'Use bio-pesticides as a first line of eco-friendly defence.',
    'Practice crop rotation to reduce pest carryover between seasons.',
  ],
  'Disease': [
    'Use certified disease-resistant seeds for future planting.',
    'Remove and destroy infected plants to prevent further spreading.',
    'Apply appropriate fungicide or bactericide as recommended.',
    'Ensure proper spacing between plants for adequate air circulation.',
  ],
};

// Climate risk simulated from lat/lng (null-safe)
function simulateClimateRisk(lat, lng) {
  if (!lat || !lng) {
    return {
      zone: 'General Agricultural Zone',
      message: 'No GPS location provided. Climate risk assessment unavailable.',
      indicator: 'Unknown',
    };
  }
  // India approximate zones (lat-based simulation)
  if (lat >= 20 && lat <= 25 && lng >= 80 && lng <= 90) {
    return {
      zone: 'Eastern Flood-Prone Zone',
      message: 'Your farm is located in a region prone to seasonal flooding and water-logging.',
      indicator: 'High Flood Risk',
    };
  } else if (lat >= 15 && lat < 20 && lng >= 73 && lng <= 80) {
    return {
      zone: 'Deccan Plateau – Drought Sensitive Region',
      message: 'Your farm is in a drought-sensitive region with below-average annual rainfall.',
      indicator: 'High Drought Risk',
    };
  } else if (lat >= 8 && lat < 15 && lng >= 76 && lng <= 80) {
    return {
      zone: 'South India – Heavy Rainfall Zone',
      message: 'Your region receives heavy seasonal rainfall. Risk of flooding during monsoon periods.',
      indicator: 'Moderate Flood Risk',
    };
  } else if (lat >= 25 && lat < 32 && lng >= 73 && lng <= 80) {
    return {
      zone: 'North-West Arid Zone',
      message: 'Semi-arid conditions detected. Your region is vulnerable to drought and heat stress.',
      indicator: 'High Drought Risk',
    };
  } else {
    return {
      zone: 'Mixed Agricultural Zone',
      message: 'Your region has moderate seasonal variation. Standard crop management practices recommended.',
      indicator: 'Moderate Risk',
    };
  }
}

const FINANCIAL_IMPACT = {
  Low: {
    estimate: 'Minor financial impact expected. Crop yield reduction of up to 15% is possible.',
    recommendation: 'Standard crop recovery practices should minimize income loss this season.',
  },
  Medium: {
    estimate: 'Moderate financial impact expected. Crop yield reduction of 20–50% is likely.',
    recommendation: 'Consider applying for partial crop insurance payout and replanting where possible.',
  },
  High: {
    estimate: 'Significant financial impact expected. Crop yield reduction of over 50% is likely.',
    recommendation: 'Priority insurance claim recommended. Consider renewing full coverage for the upcoming season.',
  },
};

// ── AI Simulation Function ───────────────────────────────────────────────────
function simulateAI(lat, lng, farmerName) {
  const damageType = DAMAGE_TYPES[Math.floor(Math.random() * DAMAGE_TYPES.length)];
  const severity   = SEVERITIES[Math.floor(Math.random() * SEVERITIES.length)];
  const riskLevel  = RISK_LEVEL[severity][damageType];
  const climateRisk = simulateClimateRisk(lat, lng);

  return {
    damageType,
    possibleCause:           CAUSES[damageType],
    confidenceScore:         Math.floor(Math.random() * 16) + 80, // 80–95
    severity,
    riskLevel,
    riskReason:              RISK_REASON[riskLevel],
    preventiveSuggestions:   PREVENTIVE_SUGGESTIONS[damageType],
    climateRisk,
    financialImpact:         FINANCIAL_IMPACT[severity],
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

    const lat = latitude ? parseFloat(latitude) : null;
    const lng = longitude ? parseFloat(longitude) : null;
    const aiResult = simulateAI(lat, lng, farmerName);

    const claim = {
      id: uuidv4(),
      farmerName,
      cropType,
      notes: notes || '',
      location: { lat, lng },
      imageUrls:       req.files.map(f => `/uploads/${f.filename}`),
      imageFilenames:  req.files.map(f => f.filename),
      ...aiResult,
      status: 'Pending Review',
      isFraud,
      duplicateClaimId,
      submittedAt: new Date().toISOString(),
      timeline: [
        { step: 'Submitted',      completedAt: new Date().toISOString() },
        { step: 'AI Verified',    completedAt: new Date().toISOString() },
        { step: 'Officer Review', completedAt: null },
        { step: 'Approved',       completedAt: null },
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

  const { status } = req.body;
  if (!['Approved', 'Rejected'].includes(status)) {
    return res.status(400).json({ error: 'Status must be Approved or Rejected.' });
  }

  claim.status = status;
  const now = new Date().toISOString();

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
