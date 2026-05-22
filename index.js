import http from 'http';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import player from 'play-sound';

dotenv.config();

const PORT = process.env.PORT || 3000;
const VOICE_FILE = process.env.VOICE_FILE || path.resolve('./voice.mp3');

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
});