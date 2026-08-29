const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'db.json');

// Inloggegevens — pas deze aan via omgevingsvariabelen (zeker als je live gaat op Render),
// zie README.md. Zonder omgevingsvariabelen gelden onderstaande standaardwaarden.
const APP_USER = process.env.APP_USER || 'trainer';
const APP_PASS = process.env.APP_PASS || 'vormkracht123';

function checkAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Basic ')) {
    const decoded = Buffer.from(authHeader.slice(6), 'base64').toString('utf-8');
    const sepIndex = decoded.indexOf(':');
    const user = decoded.slice(0, sepIndex);
    const pass = decoded.slice(sepIndex + 1);
    if (user === APP_USER && pass === APP_PASS) {
      return next();
    }
  }
  res.set('WWW-Authenticate', 'Basic realm="Trainers App"');
  res.status(401).send('Inloggen vereist om Trainers App te openen.');
}

// Dezelfde keys als voorheen in localStorage — nu centraal opgeslagen op de server.
const DEFAULT_STATE = {
  fab_schemas: [],
  fab_food_log: {},
  fab_planner: {},
  fab_workout_history: [],
  fab_goal_kcal: '',
  fab_goal_prot: ''
};

function loadState() {
  try {
    if (!fs.existsSync(DATA_FILE)) return { ...DEFAULT_STATE };
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch (e) {
    console.error('Kon data/db.json niet lezen — gestart met lege data.', e);
    return { ...DEFAULT_STATE };
  }
}

function saveState(state) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2));
}

let state = loadState();

app.use(checkAuth);
app.use(express.json({ limit: '5mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Hele dataset in één keer ophalen (gebruikt bij het openen van de app)
app.get('/api/state', (req, res) => {
  res.json(state);
});

// Eén onderdeel bijwerken (schema's, voeding, planner, workout-geschiedenis, doelen)
app.post('/api/state/:key', (req, res) => {
  const key = req.params.key;
  if (!(key in DEFAULT_STATE)) {
    return res.status(400).json({ error: `Onbekende sleutel: ${key}` });
  }
  state[key] = req.body.value;
  try {
    saveState(state);
  } catch (e) {
    console.error('Opslaan naar schijf mislukt:', e);
    return res.status(500).json({ error: 'Opslaan mislukt' });
  }
  res.json({ ok: true });
});

// Simpele gezondheidscheck, handig om te testen of de server bereikbaar is
app.get('/api/health', (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Vormkracht-server draait op http://localhost:${PORT}`);
  console.log(`Data wordt opgeslagen in ${DATA_FILE}`);
});
