require('dotenv').config();
const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const DATA_FILE = path.join(__dirname, 'data.json');
const JWT_SECRET = process.env.JWT_SECRET;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (!JWT_SECRET) {
  console.warn('⚠️  JWT_SECRET manquant — définissez-en un avant de déployer.');
}
if (!ADMIN_PASSWORD) {
  console.warn('⚠️  ADMIN_PASSWORD manquant — définissez votre mot de passe admin (voir README).');
}

function loadData() {
  if (!fs.existsSync(DATA_FILE)) return { garde: {} };
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (e) {
    return { garde: {} };
  }
}
function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Constant-time comparison so a wrong guess can't be timed to leak info.
function passwordsMatch(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// ---- Auth ----
app.post('/api/login', (req, res) => {
  const { password } = req.body || {};
  if (!ADMIN_PASSWORD || !JWT_SECRET) {
    return res.status(500).json({ error: "Le serveur n'est pas encore configuré (voir README)." });
  }
  if (!password) return res.status(400).json({ error: 'Mot de passe requis.' });

  if (!passwordsMatch(password, ADMIN_PASSWORD)) {
    return res.status(401).json({ error: 'Mot de passe incorrect.' });
  }

  const token = jwt.sign({ role: 'admin' }, JWT_SECRET, { expiresIn: '12h' });
  res.json({ token });
});

function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Non authentifié.' });
  try {
    jwt.verify(token, JWT_SECRET);
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Session expirée ou invalide, reconnectez-vous.' });
  }
}

// ---- Public read: garde list for a region + week ----
// weekStart format: YYYY-MM-DD (Monday of that week)
app.get('/api/garde/:region/:weekStart', (req, res) => {
  const { region, weekStart } = req.params;
  const data = loadData();
  const key = `${region}:${weekStart}`;
  res.json(data.garde[key] || {});
});

// ---- Protected write: add/update one day's pharmacy ----
app.post('/api/garde', requireAdmin, (req, res) => {
  const { region, weekStart, dayIdx, entry } = req.body || {};
  if (!region || !weekStart || dayIdx === undefined || !entry || !entry.name) {
    return res.status(400).json({ error: 'Champs manquants (région, semaine, jour, nom).' });
  }
  const data = loadData();
  const key = `${region}:${weekStart}`;
  if (!data.garde[key]) data.garde[key] = {};
  data.garde[key][String(dayIdx)] = {
    name: entry.name,
    addr: entry.addr || '',
    phone: entry.phone || '',
  };
  saveData(data);
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Serveur "Vigi Pharma" lancé sur le port ${PORT}`));
