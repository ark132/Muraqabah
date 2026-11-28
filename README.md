# 🌙 Muraqabah

A minimal daily self-accountability tracker. Tick your daily goals, watch your streak grow, and keep honest records, all on your own device.

## ✨ Features

- 📅 **Monthly calendar** with Gregorian and Hijri dates
- ✅ **Daily checks** that lock once marked, so the record stays honest
- 🔒 **Day-end lock:** past days become read-only at midnight
- 🔥 **Streak and summary** dashboard at the top
- 😊🌸 **Status emojis** on each day for a quick glance
- 📝 **Daily notes** for context
- 💾 **Backup and restore** with JSON export and import
- 📴 **Works offline** and installs on your phone like an app
- 🔐 **Private by design:** no account, no server, no tracking, no ads

## 📱 Install on your phone

1. Open the live link in **Chrome** (Android) or **Safari** (iPhone).
2. Android: ⋮ menu → **Install app** or **Add to Home screen**.
3. iPhone: Share → **Add to Home Screen**.

Open it once while online so it can cache itself for offline use.

## 🗂️ Files

| File | Purpose |
|---|---|
| `index.html` | Page structure |
| `style.css` | Design |
| `app.js` | App logic |
| `manifest.json` | Install details (name, icon, colors) |
| `sw.js` | Offline caching |
| `icon-192.png`, `icon-512.png` | App icons |

## 🚀 Deploy with GitHub Pages

1. Put all files in the repo root.
2. Go to **Settings → Pages**.
3. Set the source to the `main` branch and `/ (root)`, then save.
4. Open `https://<username>.github.io/<repo>/` after a minute or two.

After changing any file, bump the version in `sw.js` (for example `muraqabah-v2` to `muraqabah-v3`) so phones pick up the update.

## 💡 Good to know

- 🧠 Data is stored in your browser only. Clearing site data erases it.
- 📤 **Export a backup weekly** and keep the file outside your phone, such as in cloud storage.
- 🕌 The Hijri date is computed on the device and can differ by a day. Use the adjustment control at the bottom of the app.
- 🛠️ The locks are a discipline aid, not security. Editing a backup file by hand can bypass them.

## 🧱 Built with

Plain HTML, CSS and vanilla JavaScript. No frameworks, no dependencies, no build step.
