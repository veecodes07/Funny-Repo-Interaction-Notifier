# 🔔 Funny Repo Interaction Notifier

> Your laptop screams whenever someone stars your GitHub repo.

Because normal notifications are boring.

---

## 😂 What is this?

This project listens for GitHub repository interactions using webhooks and instantly plays a meme sound on your laptop.

Someone stars your repo?

💥 Your speakers explode.

Built using:

* Node.js
* GitHub Webhooks
* ngrok
* pure chaos

---

## 🎬 Demo

```txt
GitHub Star → Webhook → ngrok → Local Server → MEME AUDIO 🔥
```

Current default sound:

```txt
"MAA kA bhosada AAG meme"
```

(you can replace it with literally anything)

---

## ⚡ Features

* ⭐ GitHub star detection
* 🔊 Instant meme audio playback
* 🌐 Public webhook support using ngrok
* 💻 Runs locally on your laptop
* 😂 Maximum dopamine for indie developers

---

## 🚀 Setup

### 1. Clone the repo

```bash
git clone https://github.com/veecodes07/Funny-Repo-Interaction-Notifier.git
cd Funny-Repo-Interaction-Notifier
```

---

### 2. Install dependencies

```bash
npm install
```

---

### 3. Add your sound file

Place your meme audio file in the project root:

```txt
voice.mp3
```

---

### 4. Create `.env`

```env
PORT=3000
VOICE_FILE=./voice.mp3
```

---

### 5. Start the server

```bash
node index.js
```

---

### 6. Start ngrok

```bash
ngrok http 3000
```

Copy the forwarding URL.

Example:

```txt
https://something.ngrok-free.app
```

---

## 🔗 GitHub Webhook Setup

Go to:

```txt
Repo → Settings → Webhooks → Add webhook
```

Payload URL:

```txt
https://YOUR-NGROK-URL/webhook/github
```

Content Type:

```txt
application/json
```

Select:

```txt
Watch event
```

Save webhook.

---

## 🧪 Test Locally

Health check:

```txt
http://localhost:3000/health
```

Trigger the sound manually:

```txt
http://localhost:3000/test
```

---

## 🧠 How it works

```txt
GitHub Event
   ↓
Webhook
   ↓
ngrok Tunnel
   ↓
Local Node.js Server
   ↓
Meme Audio Playback
```

---

## 💡 Future Ideas

* 🍴 Fork notifications
* 💬 Issue notifications
* 🚀 Deployment alerts
* 💸 Stripe payment sounds
* 🖥 Desktop notifications
* 🎙 AI voice reactions
* 📊 Live dashboard
* 📦 Publish as npm package

---

## 🛠 Tech Stack

* Node.js
* GitHub Webhooks
* ngrok
* play-sound
* dopamine engineering

---

## ⚠ Disclaimer

This project may:

* scare people nearby
* destroy your focus
* make GitHub stars way too addictive

Use responsibly.

---

## ⭐ Star the repo

If you star this repo, somewhere a laptop may scream.
