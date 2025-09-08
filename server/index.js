const express = require('express');
const admin = require('firebase-admin');
const cors = require('cors');

/*
 * WatchTower Proof‑of‑Concept
 *
 * This Express application exposes a handful of endpoints that demonstrate
 * how a compliance automation platform might register users, accept
 * transactions, automatically flag suspicious payments, and generate
 * summary reports. It uses Firebase's admin SDK to persist data in
 * Firestore and create user accounts in Firebase Authentication. The
 * service account credentials are loaded from a local JSON file. In
 * production you should keep the file out of your code repository and
 * supply it via an environment variable or Render secret.
 */

// Load service account credentials. The filename comes from the
// provided Firebase key. Make sure to place your service account JSON
// into this directory and name it `serviceAccountKey.json`. You can
// customise the path by editing the line below.
const serviceAccount = require('./serviceAccountKey.json');

// Initialise the Firebase admin SDK. Only initialise once per process.
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const auth = admin.auth();

const app = express();
app.use(cors());
app.use(express.json());

/**
 * Register a new user.
 *
 * Accepts an email, password and name and creates a user in Firebase
 * Authentication. Returns the UID of the newly created user. In a real
 * system you would perform additional validation and handle duplicate
 * accounts gracefully. For this proof‑of‑concept the implementation is
 * intentionally minimal.
 */
app.post('/api/register', async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ message: 'Missing email, password or name' });
  }
  try {
    const userRecord = await auth.createUser({
      email,
      password,
      displayName: name
    });
    res.json({ uid: userRecord.uid });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * Record a new transaction.
 *
 * Accepts a userId (UID of the user who submitted the transaction),
 * sender, receiver, amount and an optional description. It stores the
 * transaction in Firestore and flags it if the amount exceeds a simple
 * threshold. In a real compliance platform you would implement far
 * more sophisticated transaction monitoring and risk scoring.
 */
app.post('/api/transaction', async (req, res) => {
  const { userId, sender, receiver, amount, description } = req.body;
  if (!userId || !sender || !receiver || amount == null) {
    return res.status(400).json({ message: 'Missing required fields' });
  }
  try {
    const numericAmount = parseFloat(amount);
    const flagged = numericAmount > 10000; // simple rule: flag anything over 10k
    const docRef = await db.collection('transactions').add({
      userId,
      sender,
      receiver,
      amount: numericAmount,
      description: description || '',
      flagged,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });
    res.json({ transactionId: docRef.id, flagged });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * Retrieve all flagged transactions.
 *
 * Returns a list of transactions that have been automatically flagged by
 * the simple threshold rule. In a production system this endpoint
 * would require authentication and authorisation.
 */
app.get('/api/report', async (req, res) => {
  try {
    const snapshot = await db.collection('transactions').where('flagged', '==', true).get();
    const flagged = [];
    snapshot.forEach(doc => {
      flagged.push({ id: doc.id, ...doc.data() });
    });
    res.json({ flagged });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * Retrieve all transactions for a user.
 *
 * Useful to display a user’s own transaction history. It accepts the
 * user’s UID as a URL parameter. In a full application you would
 * verify that the requesting user has permission to read these
 * records.
 */
app.get('/api/user/:uid/transactions', async (req, res) => {
  try {
    const snapshot = await db.collection('transactions').where('userId', '==', req.params.uid).get();
    const transactions = [];
    snapshot.forEach(doc => {
      transactions.push({ id: doc.id, ...doc.data() });
    });
    res.json({ transactions });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Serve the client application if it exists in ../client. This allows
// you to run a single server that serves both the API and the static
// HTML/JS front end. Comment this out if you prefer to run a separate
// static server.
const path = require('path');
const clientDir = path.join(__dirname, '../client');
app.use(express.static(clientDir));

app.get('/', (req, res) => {
  res.sendFile(path.join(clientDir, 'index.html'));
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`WatchTower POC server listening on port ${PORT}`);
});