import http from 'http';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import player from 'play-sound';
import nodemailer from 'nodemailer';

dotenv.config();

const PORT = process.env.PORT || 3000;
const VOICE_FILE = process.env.VOICE_FILE || path.resolve('./voice.mp3');
const PACKAGE_NAME = '@vedsu/foldin';

// ─── Audio ────────────────────────────────────────────────────────────────────

const audio = player({});

function playVoiceNote() {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(VOICE_FILE)) {
      return reject(new Error(`Voice file not found: ${VOICE_FILE}`));
    }
    audio.play(VOICE_FILE, (err) => {
      if (err) return reject(err);
      resolve();
    });
  });
}

function triggerAlert(message) {
  console.log(`ALERT: ${message}`);
  playVoiceNote()
    .then(() => console.log('Played voice note successfully.'))
    .catch((err) => console.error('Could not play voice note:', err.message));
}

// ─── Email ────────────────────────────────────────────────────────────────────

const mailer = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

async function sendEmail(subject, text) {
  try {
    await mailer.sendMail({
      from: process.env.GMAIL_USER,
      to: process.env.GMAIL_USER,
      subject,
      text,
    });
    console.log(`Email sent: ${subject}`);
  } catch (err) {
    console.error('Email failed:', err.message);
  }
}

// ─── npm download tracker ─────────────────────────────────────────────────────

let lastDownloadCount = 0;

async function checkNpmDownloads() {
  try {
    const res = await fetch(`https://api.npmjs.org/downloads/point/last-day/${PACKAGE_NAME}`);
    const data = await res.json();
    const count = data.downloads ?? 0;

    console.log(`npm downloads today: ${count}`);

    if (count > lastDownloadCount) {
      const diff = count - lastDownloadCount;
      lastDownloadCount = count;

      const subject = `📦 Foldin downloaded ${diff} new time${diff > 1 ? 's' : ''}!`;
      const text = `Your package ${PACKAGE_NAME} has ${count} downloads today. ${diff} new since last check.`;

      await sendEmail(subject, text);
      triggerAlert(`Foldin downloaded ${diff} new time${diff > 1 ? 's' : ''}!`);
    }
  } catch (err) {
    console.error('npm check failed:', err.message);
  }
}

// Check immediately on start, then every hour
checkNpmDownloads();
setInterval(checkNpmDownloads, 60 * 60 * 1000);

// ─── Server ───────────────────────────────────────────────────────────────────

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ ok: true }));
  }

  if (req.method === 'GET' && req.url === '/test') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, message: 'Voice note triggered.' }));
    setTimeout(() => triggerAlert('Manual test trigger'), 0);
    return;
  }

  if (req.method === 'POST' && req.url === '/webhook/github') {
    const event = req.headers['x-github-event'];
    console.log('EVENT:', event);

    let raw = '';
    req.setEncoding('utf8');

    req.on('data', (chunk) => {
      raw += chunk;
    });

    req.on('end', () => {
      console.log('RAW BODY:', raw);

      let payload = {};
      try {
        payload = raw ? JSON.parse(raw) : {};
      } catch (err) {
        console.error('JSON parse failed:', err.message);
      }

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));

      if (event === 'watch' && payload.action === 'started') {
        setTimeout(() => {
          triggerAlert(`GitHub star on ${payload?.repository?.full_name || 'your repo'}`);
        }, 0);
      }
    });

    req.on('error', (err) => {
      console.error('Request error:', err.message);
      if (!res.headersSent) {
        res.writeHead(400, { 'Content-Type': 'text/plain' });
      }
      res.end('bad request');
    });

    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('not found');
});

server.listen(PORT, () => {
  console.log(`Notify Bell running on http://localhost:${PORT}`);
  console.log(`Voice file: ${VOICE_FILE}`);
  console.log(`Watching npm package: ${PACKAGE_NAME}`);
});