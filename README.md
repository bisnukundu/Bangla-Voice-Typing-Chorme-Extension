# 🎙️ বাংলা ভয়েস টাইপিং — Bangla Voice Typing

> A lightweight Chromium extension for voice-based typing in **Bangla and English** on any website — with built-in translation, emoji picker, custom themes, and more.

![Version](https://img.shields.io/badge/version-2.1.0-blue)
![Manifest](https://img.shields.io/badge/Manifest-V3-green)
![License](https://img.shields.io/badge/license-MIT-purple)
![Platform](https://img.shields.io/badge/platform-Chrome%20%7C%20Brave-yellow)

---

## TinyASR offline voice typing

বাংলা ও ইংরেজির জন্য স্থানীয় TinyASR ইঞ্জিন যোগ করা হয়েছে। সেটআপ ও মডেল ডাউনলোডের নির্দেশনা [TINYASR.md](TINYASR.md) ফাইলে আছে।

## 📌 Overview

**বাংলা ভয়েস টাইপিং** is a floating widget that appears on every webpage. Simply speak — and your words appear directly in any text box on the page. No typing required. Works on Facebook, Gmail, Google Docs, WhatsApp Web, and all other websites.

---

## ✨ Features

### 🎤 Voice Typing
- **Brave support** — uses Google Gemini by default because Brave may block its built-in Web Speech service
- Optional **Groq Whisper** transcription; choose either provider in the extension popup and add its API key
- Cloud transcription sends recorded audio to the selected provider; API quotas and provider privacy terms apply
- Speak in **Bangla (bn-BD)** or **English (en-US)** — switchable with a single tap
- **Continuous listening** — keeps recording until you stop it
- Inserts text precisely at your **cursor position** in any input field
- Works with complex editors including **React, Lexical (Facebook)**, and standard `<textarea>` / `<input>` fields
- **Microphone Level** — shows live audio input level while listening
- **Keyboard shortcut** — press Ctrl+Space to start or stop dictation

### 🌐 Built-in Translator
- Translate text using **Google Translate** (no API key needed)
- Supports **20 languages**:
  - বাংলা, ইংরেজি, হিন্দি, আরবি, চীনা, ফরাসি, জার্মান, স্প্যানিশ
  - পর্তুগিজ, রুশিয়ান, জাপানি, কোরিয়ান, তুর্কি, ইতালিয়ান
  - উর্দু, ফারসি, মালায়, ইন্দোনেশিয়ান, ডাচ, থাই
- **Select text on any page** → click translate → auto-fills the panel
- **⇄ Swap** button to reverse source and target language
- **Copy** or **Insert at cursor** the translated result instantly
- Shortcut: `Ctrl + Enter` inside the panel to translate quickly

### 😊 Emoji Picker
- 150+ emoji across categories: faces, gestures, animals, food, flags, travel, and more
- Click any emoji to insert it at the active cursor position

### 🎨 Themes
- 10টি গাঢ় টোনের প্রস্তুত থিম
- Settings-এর থিম ড্রপডাউন থেকে নির্বাচন করলে পপআপে প্রিভিউ দেখা যায়
- Save করলে খোলা পেজের উইজেটেও থিম প্রয়োগ হয়

### 🖱️ Draggable & Collapsible
- Drag the widget anywhere on screen using the `⠿` handle
- **Minimize** to a small floating circle to save screen space
- Hover the minimized widget to see a "ক্লিক করুন" tooltip
- Click the circle to expand back to full widget

### ⚙️ Settings Panel (Popup)
- Toggle **Active Input Box Highlight** (glows around the text field being typed into)
- Changes sync instantly to the active page — no reload needed

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Platform | Chrome Extension (Manifest V3) |
| Content Script | Vanilla JavaScript |
| Speech Recognition | Web Speech API (`SpeechRecognition`) |
| Translation | Google Translate unofficial API |
| Styling | Vanilla CSS with CSS Variables |
| Storage | `chrome.storage.local` |
| Font | Noto Sans Bengali (Google Fonts) |

---

## 📦 Installation (Developer Mode)

Since this extension is not on the Chrome Web Store, install it manually:

### Step 1 — Download the Extension

```bash
git clone https://github.com/your-username/bangla-voice-extension.git
```

Or download the ZIP and extract it.

### Step 2 — Open Chrome Extensions Page

1. Open **Chrome** or **Brave**
2. Go to the address bar and type the matching extensions page:
   ```
   chrome://extensions
   ```
   For Brave, use `brave://extensions`.
3. Press **Enter**

### Step 3 — Enable Developer Mode

- In the top-right corner of the Extensions page, toggle **Developer mode** → `ON`

### Step 4 — Load the Extension

1. Click the **"Load unpacked"** button (top-left)
2. Browse to the folder where you extracted/cloned the extension
3. Select the `bangla-voice-extension` folder
4. Click **"Select Folder"**

### Step 5 — Pin the Extension (Optional)

1. Click the **puzzle piece icon** 🧩 in Chrome toolbar
2. Find **"বাংলা ভয়েস টাইপিং"**
3. Click the **pin icon** 📌 to keep it visible

---

## 🚀 How to Use

### 🎤 Voice Typing — Step by Step

1. **Open any website** (Facebook, Gmail, Google Docs, etc.)
2. The floating widget appears on the **bottom-right** of the screen
3. **Click inside a text box** on the page where you want to type
4. **Select your language** from the widget:
   - `বাং` → Bangla mode
   - `ENG` → English mode
5. **Click the microphone button** 🎙️ — it turns red and starts listening
6. **Speak** — your words appear in the text box in real time
7. **Click the microphone again** to stop

> **Tip:** The active text box will glow with a colored outline so you know where text is going.

---

### 🌐 Translator — Step by Step

1. **Optional:** Select/highlight any text on the page first
2. Click the **"অনুবাদ" button** on the widget
3. The translation panel slides open — selected text is auto-filled in the input
4. **Choose source language** from the left dropdown (default: স্বয়ংক্রিয় = auto-detect)
5. **Choose target language** from the right dropdown (default: বাংলা)
6. Click **"▶ অনুবাদ করুন"** or press `Ctrl + Enter`
7. The translation appears below
8. Use the action buttons:
   - **📋 কপি** — copies the translation to clipboard
   - **✏️ ঢোকাও** — inserts the translation directly into the last active text box

> **Swap:** Click **⇄** to flip source and target languages. The translated text moves back to the input automatically.

---

### 😊 Emoji Picker — Step by Step

1. Click the **😊 emoji button** in the top corner of the widget
2. The emoji panel slides open to the left
3. **Scroll** to browse categories
4. **Click any emoji** — it is inserted at your cursor position instantly

---

### 🎨 Theme নির্বাচন
1. Extension popup খুলুন।
2. **কালার থিম** ড্রপডাউন থেকে পছন্দের থিম বেছে নিন।
3. প্রিভিউ দেখে **সেভ করুন** চাপুন।

---

### ⚙️ Settings — Step by Step

1. Click the **extension icon** in Chrome toolbar
2. Under **"⚙️ ফিচার"**:
   - Toggle **🎯 Active Box Highlight** — shows which input box is being typed into
3. Click **"✓ সেভ করুন"**

---

### 🖱️ Minimize & Move the Widget

| Action | How |
|---|---|
| **Move** | Drag the `⠿` handle at the top |
| **Minimize** | Click the `−` button (top right of widget) |
| **Expand** | Click the small floating circle |

---

## ❓ Troubleshooting

| Problem | Solution |
|---|---|
| Microphone not working | Click "Allow" when browser asks for microphone permission. Check `chrome://settings/content/microphone` |
| Speech not recognized in Brave | Open the extension popup, choose **Google Gemini** or **Groq Whisper**, add that provider's API key, and save. Allow microphone access for the site. |
| Text not appearing in box | Click inside the text box first, then start the mic |
| Translation fails | Check your internet connection. The translator requires internet access |
| Widget not showing | Reload the page. If needed, go to `chrome://extensions` or `brave://extensions` and reload the extension |
| Speech not recognized in Chrome | Select **Web Speech (Chrome)** in the popup; if unavailable, select Gemini or Groq and add its API key. |

---

## 🔐 Permissions Used

| Permission | Reason |
|---|---|
| `activeTab` | To communicate between popup and the active web page |
| `storage` | To save your theme, colors, and settings locally |
| `<all_urls>` (host permission) | To inject the voice widget on all websites |
| Microphone (runtime) | For speech recognition — only active while the mic button is on |

> ⚠️ No data is sent to any external server. All settings are stored locally in your browser via `chrome.storage.local`. Translation requests go directly from your browser to Google Translate's public endpoint.

---

## 📁 File Structure

```
bangla-voice-extension/
├── manifest.json       # Extension configuration (Manifest V3)
├── content.js          # Main widget: voice, translate, emoji logic
├── style.css           # Widget styling and animations
├── popup.html          # Settings popup UI
├── popup.js            # Settings popup logic
├── icon16.png          # Extension icons
├── icon48.png
└── icon128.png
```

---

## 🙏 Credits
- **Developer**: [Bishnu Kundu](https://bisnukundu.netlify.app/) 
- **Speech Recognition**: [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) by W3C
- **Translation**: [Google Translate](https://translate.google.com)
- **Font**: [Noto Sans Bengali](https://fonts.google.com/noto/specimen/Noto+Sans+Bengali) by Google Fonts

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

<p align="center">Made with ❤️ for Bangla speakers everywhere</p>

## GitHub Release

রিলিজের আগে `manifest.json`-এর `version` বাড়ান এবং পরিবর্তনগুলো কমিট করে `main`-এ পুশ করুন। তারপর একই ভার্সনের ট্যাগ পুশ করুন, যেমন `git tag v2.2.0 && git push origin v2.2.0`।

GitHub Actions কনট্রাস্ট পরীক্ষা চালিয়ে extension ZIP তৈরি করে GitHub Release প্রকাশ করবে। ট্যাগের সঙ্গে manifest version না মিললে কাজটি থামবে। স্থানীয়ভাবে ZIP বানাতে `python3 scripts/package.py` চালান। ZIP `dist/` ফোল্ডারে পাওয়া যাবে।

## Donation button

The optional Buy Me a Coffee section in the extension popup is shown after
the maintainer sets `DONATION_URL` in `popup.js` to their verified
`https://buymeacoffee.com/<username>` page. Leave it empty to hide the
section. Donations open on Buy Me a Coffee in a new tab.

### bKash and Rocket

The donation menu also supports manually copying a public wallet number or
opening an official payment link. Set `DONATION_WALLETS` in `popup.js` to
the recipient's approved public number and/or HTTPS payment link for each
wallet. Empty entries show a setup message. These options do not process
or verify payments inside the extension. Supporters complete payments in
the wallet's official app or payment page.
