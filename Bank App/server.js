// server.js
require('dotenv').config();
const express = require('express');
const fetch = require('node-fetch'); // or native fetch on newer Node
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const DOJAH_BASE = process.env.DOJAH_BASE || 'https://api.dojah.io';
const APP_ID = process.env.DOJAH_APP_ID;       // from Dojah dashboard
const SECRET_KEY = process.env.DOJAH_SECRET;   // from Dojah dashboard

if (!APP_ID || !SECRET_KEY) {
  console.warn('Dojah keys not set. Set DOJAH_APP_ID and DOJAH_SECRET in .env');
}

// Helper to call Dojah
async function callDojah(path, params = {}) {
  const url = new URL(`${DOJAH_BASE}${path}`);
  // Add query params for GET endpoints
  Object.keys(params).forEach(k => url.searchParams.append(k, params[k]));

  const res = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'AppId': APP_ID,
      'Authorization': SECRET_KEY
    }
  });

  const json = await res.json();
  return { ok: res.ok, status: res.status, body: json };
}

// POST /api/verify-id
app.post('/api/verify-id', async (req, res) => {
  try {
    const { idType, idNumber, firstName, lastName, dob } = req.body;

    if (!idType || !idNumber) {
      return res.status(400).json({ success: false, message: 'idType and idNumber required' });
    }

    // Basic server-side format checks
    if (idType === 'BVN' && idNumber.length !== 11) {
      return res.status(400).json({ success: false, message: 'BVN must be 11 digits' });
    }
    if (idType === 'NIN' && idNumber.length !== 12) {
      return res.status(400).json({ success: false, message: 'NIN must be 12 digits' });
    }

    // Choose endpoint & params
    let path, params;
    if (idType === 'BVN') {
      path = '/api/v1/kyc/bvn';
      params = { bvn: idNumber };
    } else { // NIN
      path = '/api/v1/kyc/nin';
      params = { nin: idNumber };
    }

    const result = await callDojah(path, params);

    // Return Dojah response back to client
    if (result.ok) {
      // Dojah usually returns data in result.body.data or similar — forward whole body
      return res.json({ success: true, provider: 'dojah', data: result.body });
    } else {
      return res.status(result.status).json({ success: false, provider: 'dojah', data: result.body });
    }
  } catch (err) {
    console.error('verify-id error', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Verification server running on http://localhost:${PORT}`));
