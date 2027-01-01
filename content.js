// বাংলা ভয়েস টাইপিং — Content Script v4
// Features: real-time typing, active box highlight, theme, live microphone feedback

(function () {
  if (document.getElementById('bvt-root')) return;

  // ─── Themes ────────────────────────────────────────────────────


  // ─── State ─────────────────────────────────────────────────────
  let settings = {
    highlight: true,
    collapsed: false,
    engine: 'web'
  };

  let recognition = null;
  let isListening = false;
  let currentLang = 'bn-BD';
  let activeInput = null;
  let tinyTarget = null, tinyStarting = false, tinyActive = false;

  // ─── Build Widget HTML ────────────────────────────────────────
  const root = document.createElement('div');
  root.id = 'bvt-root';
  root.innerHTML = `
    <style id="bvt-theme-style"></style>
    <div id="bvt-widget">
      <div id="bvt-controls">
        <div id="bvt-drag-handle">⠿</div>
        <div style="display:flex; gap:6px;">
          <div id="bvt-emoji-btn" title="ইমোজি">😊</div>
          <div id="bvt-minimize" title="ছোট করুন">−</div>
        </div>
      </div>

      <div id="bvt-lang-toggle">
        <button class="bvt-lang" data-lang="bn-BD">বাং</button>
        <button class="bvt-lang" data-lang="en-US">ENG</button>
      </div>

      <button id="bvt-mic" title="ক্লিক করে চালু করুন অথবা Ctrl+Space চাপুন" aria-label="মাইক্রোফোন">
        <svg viewBox="0 0 24 24" fill="none">
          <rect x="9" y="2" width="6" height="12" rx="3" fill="currentColor"/>
          <path d="M5 11a7 7 0 0 0 14 0" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
          <line x1="12" y1="18" x2="12" y2="22" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
          <line x1="8" y1="22" x2="16" y2="22" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
        </svg>
        <div id="bvt-ring"></div>
      </button>

      <div id="bvt-level" role="meter" aria-label="মাইক্রোফোন লেভেল" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <i></i><i></i><i></i><i></i><i></i>
      </div>
      <div id="bvt-status" role="status">ক্লিক করুন</div>
      <div id="bvt-processing" role="status" aria-live="polite" aria-atomic="true">
        <div class="bvt-processing-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
        <span>লেখা তৈরি হচ্ছে</span>
      </div>

      <!-- Translate Button -->
      <button id="bvt-translate-btn" title="অনুবাদ করুন">
        <svg viewBox="0 0 24 24" fill="none" width="15" height="15">
          <path d="M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0 0 14.07 6H17V4h-7V2H8v2H1v2h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z" fill="currentColor"/>
        </svg>
        <span>অনুবাদ</span>
      </button>

      <!-- Translate Panel -->
      <div id="bvt-translate-panel">
        <div id="bvt-tl-header">
          <select id="bvt-tl-from" title="সোর্স ভাষা">
            <option value="auto">স্বয়ংক্রিয়</option>
            <option value="bn">বাংলা</option>
            <option value="en">ইংরেজি</option>
            <option value="hi">হিন্দি</option>
            <option value="ar">আরবি</option>
            <option value="zh-CN">চীনা (সরল)</option>
            <option value="fr">ফরাসি</option>
            <option value="de">জার্মান</option>
            <option value="es">স্প্যানিশ</option>
            <option value="pt">পর্তুগিজ</option>
            <option value="ru">রুশিয়ান</option>
            <option value="ja">জাপানি</option>
            <option value="ko">কোরিয়ান</option>
            <option value="tr">তুর্কি</option>
            <option value="it">ইতালিয়ান</option>
            <option value="ur">উর্দু</option>
            <option value="fa">ফারসি</option>
            <option value="ms">মালায়</option>
            <option value="id">ইন্দোনেশিয়ান</option>
            <option value="nl">ডাচ</option>
            <option value="th">থাই</option>
          </select>
          <button id="bvt-tl-swap" title="ভাষা বদলান">⇄</button>
          <select id="bvt-tl-to" title="টার্গেট ভাষা">
            <option value="bn">বাংলা</option>
            <option value="en">ইংরেজি</option>
            <option value="hi">হিন্দি</option>
            <option value="ar">আরবি</option>
            <option value="zh-CN">চীনা (সরল)</option>
            <option value="fr">ফরাসি</option>
            <option value="de">জার্মান</option>
            <option value="es">স্প্যানিশ</option>
            <option value="pt">পর্তুগিজ</option>
            <option value="ru">রুশিয়ান</option>
            <option value="ja">জাপানি</option>
            <option value="ko">কোরিয়ান</option>
            <option value="tr">তুর্কি</option>
            <option value="it">ইতালিয়ান</option>
            <option value="ur">উর্দু</option>
            <option value="fa">ফারসি</option>
            <option value="ms">মালায়</option>
            <option value="id">ইন্দোনেশিয়ান</option>
            <option value="nl">ডাচ</option>
            <option value="th">থাই</option>
          </select>
        </div>
        <textarea id="bvt-tl-input" placeholder="এখানে লিখুন বা সিলেক্ট করুন..."></textarea>
        <button id="bvt-tl-go">▶ অনুবাদ করুন</button>
        <div id="bvt-tl-output-wrap">
          <div id="bvt-tl-output"></div>
          <div id="bvt-tl-actions">
            <button id="bvt-tl-copy">📋 কপি</button>
            <button id="bvt-tl-insert">✏️ ঢোকাও</button>
          </div>
        </div>
      </div>

      <div id="bvt-emoji-panel">
        <div id="bvt-emoji-grid"></div>
      </div>
    </div>
  `;
  document.body.appendChild(root);

  const widget = document.getElementById('bvt-widget');
  const micBtn = document.getElementById('bvt-mic');
  const statusEl = document.getElementById('bvt-status');
  const levelEl = document.getElementById('bvt-level');
  const processingReasons = new Set();
  function setProcessing(reason, active) {
    if (active) processingReasons.add(reason);
    else processingReasons.delete(reason);
    widget.classList.toggle('bvt-processing', processingReasons.size > 0);
  }
  function setLevel(value) {
    const level = Math.max(0, Math.min(1, Number(value) || 0));
    widget.style.setProperty('--bvt-level', level.toFixed(3));
    widget.classList.toggle('bvt-speaking', level > 0.08);
    levelEl.setAttribute('aria-valuenow', String(Math.round(level * 100)));
    [...levelEl.children].forEach((bar, i) => bar.classList.toggle('lit', level > i / 5));
  }
  function listeningUI(on) {
    micBtn.classList.toggle('listening', on);
    widget.classList.toggle('bvt-listening', on);
    if (!on) setLevel(0);
  }

  let meterContext, meterStream, meterFrame, meterGeneration = 0;
  function stopMeter() {
    meterGeneration++;
    if (meterFrame) cancelAnimationFrame(meterFrame);
    meterFrame = null;
    if (meterContext) meterContext.close().catch(() => {});
    meterContext = null;
    if (meterStream) meterStream.getTracks().forEach(t => t.stop());
    meterStream = null;
    setLevel(0);
  }
  async function startMeter(existingStream) {
    stopMeter();
    const generation = meterGeneration;
    let ownStream;
    try {
      const stream = existingStream || (ownStream = await navigator.mediaDevices.getUserMedia({ audio: true }));
      if (generation !== meterGeneration || !isListening) {
        ownStream?.getTracks().forEach(t => t.stop()); return;
      }
      meterStream = ownStream || null;
      meterContext = new AudioContext();
      const analyser = meterContext.createAnalyser();
      analyser.fftSize = 512;
      meterContext.createMediaStreamSource(stream).connect(analyser);
      await meterContext.resume();
      const samples = new Float32Array(analyser.fftSize);
      let last = 0;
      const tick = time => {
        if (generation !== meterGeneration) return;
        if (time - last > 80) {
          analyser.getFloatTimeDomainData(samples);
          const rms = Math.sqrt(samples.reduce((sum, x) => sum + x*x, 0) / samples.length);
          setLevel(Math.min(1, rms * 5)); last = time;
        }
        meterFrame = requestAnimationFrame(tick);
      };
      meterFrame = requestAnimationFrame(tick);
    } catch (_) {
      ownStream?.getTracks().forEach(t => t.stop());
      if (generation === meterGeneration) stopMeter();
    }
  }
  const emojiBtn = document.getElementById('bvt-emoji-btn');
  const emojiPanel = document.getElementById('bvt-emoji-panel');
  const emojiGrid = document.getElementById('bvt-emoji-grid');
  const translateBtn = document.getElementById('bvt-translate-btn');
  const translatePanel = document.getElementById('bvt-translate-panel');
  const tlInput = document.getElementById('bvt-tl-input');
  const tlGo = document.getElementById('bvt-tl-go');
  const tlOutput = document.getElementById('bvt-tl-output');
  const tlOutputWrap = document.getElementById('bvt-tl-output-wrap');
  const tlCopy = document.getElementById('bvt-tl-copy');
  const tlInsert = document.getElementById('bvt-tl-insert');
  const tlFromSel = document.getElementById('bvt-tl-from');  // <select>
  const tlToSel = document.getElementById('bvt-tl-to');    // <select>
  const tlSwap = document.getElementById('bvt-tl-swap');

  // ─── Translate Language Logic ──────────────────────────────────
  // Swap: exchange the two dropdown values, move result back to input
  tlSwap.addEventListener('click', (e) => {
    e.stopPropagation();
    const prevFrom = tlFromSel.value;
    const prevTo = tlToSel.value;
    // Move translated text back to input
    const outText = tlOutput.textContent.trim();
    if (outText) {
      tlInput.value = outText;
      tlOutput.textContent = '';
      tlOutputWrap.style.display = 'none';
    }
    // Swap dropdown selections (can't set 'auto' as target)
    const newFrom = prevTo === 'auto' ? 'bn' : prevTo;
    const newTo = prevFrom === 'auto' ? 'bn' : prevFrom;
    tlFromSel.value = newFrom;
    tlToSel.value = newTo;
  });

  // Set dropdowns to sensible defaults when opening panel (but don't override user choices)
  let tlDefaultsSet = false;
  function syncTlFromVoiceLang() {
    if (tlDefaultsSet) return;  // user has already chosen — don't override
    if (currentLang === 'bn-BD') { tlFromSel.value = 'auto'; tlToSel.value = 'bn'; }
    else { tlFromSel.value = 'auto'; tlToSel.value = 'en'; }
  }
  // Once user touches either dropdown, lock them
  tlFromSel.addEventListener('change', () => { tlDefaultsSet = true; });
  tlToSel.addEventListener('change', () => { tlDefaultsSet = true; });

  // Open / close translate panel
  translateBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = translatePanel.classList.contains('visible');
    // Close other panels
    emojiPanel.classList.remove('visible');
    if (isOpen) {
      translatePanel.classList.remove('visible');
      return;
    }
    translatePanel.classList.add('visible');
    syncTlFromVoiceLang();
    // Pre-fill with page selection
    const sel = window.getSelection()?.toString().trim();
    if (sel) {
      tlInput.value = sel;
      tlOutput.textContent = '';
      tlOutputWrap.style.display = 'none';
    }
    tlInput.focus();
  });

  // Translate function — reads language directly from dropdowns
  async function doTranslate() {
    const text = tlInput.value.trim();
    const srcLang = tlFromSel.value;
    const tgtLang = tlToSel.value;
    if (!text) return;
    tlGo.disabled = true;
    tlGo.textContent = '⏳ অনুবাদ হচ্ছে...';
    tlOutput.textContent = '';
    tlOutputWrap.style.display = 'none';

    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${srcLang}&tl=${tgtLang}&dt=t&q=${encodeURIComponent(text)}`;
      const res = await fetch(url);
      const data = await res.json();
      const translated = data[0].map(seg => seg[0]).join('');
      tlOutput.textContent = translated;
      tlOutputWrap.style.display = 'flex';
    } catch (err) {
      tlOutput.textContent = '⚠️ অনুবাদ ব্যর্থ হয়েছে। ইন্টারনেট চেক করুন।';
      tlOutputWrap.style.display = 'flex';
    } finally {
      tlGo.disabled = false;
      tlGo.textContent = '▶ অনুবাদ করুন';
    }
  }

  tlGo.addEventListener('click', (e) => { e.stopPropagation(); doTranslate(); });

  // Translate on Enter (Ctrl+Enter inside textarea)
  tlInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      doTranslate();
    }
  });

  // Copy
  tlCopy.addEventListener('click', (e) => {
    e.stopPropagation();
    const t = tlOutput.textContent.trim();
    if (!t) return;
    navigator.clipboard.writeText(t).then(() => {
      tlCopy.textContent = '✓ কপি হয়েছে!';
      setTimeout(() => { tlCopy.textContent = '📋 কপি'; }, 1500);
    });
  });

  // Insert at cursor
  tlInsert.addEventListener('click', (e) => {
    e.stopPropagation();
    const t = tlOutput.textContent.trim();
    if (!t) return;
    const target = activeInput || findInput();
    if (!target) { showStatus('আগে text box-এ ক্লিক করুন', 2000); return; }
    typeInto(target, t);
    translatePanel.classList.remove('visible');
    showStatus('অনুবাদ ঢোকানো হয়েছে ✓', 1800);
  });


  const emojiList = [
    // Smileys & emotions (existing + new)
    '😀', '😂', '🥰', '😎', '🤔', '🙄', '😭', '🙏', '👍', '❤️', '🔥', '✅', '🎉', '✨', '👀', '💯', '🙌', '👏', '😊', '😉', '😍', '🤩', '😘', '😜', '🤫', '🤗', '🤭', '🥳', '😔', '😕', '😒', '😡', '🤬', '🤯', '🥶', '🥵', '👋', '✌️', '🤘', '🤞', '🤙', '👎', '🤝', '🎁', '💡', '🚀',

    // Additional popular emojis
    '💀', '👻', '🎃', '😈', '👿', '🤡', '💩', '👽', '🤖', '😺', '😸', '😹', '😻', '😼', '😽', '🙀', '😿', '😾',

    // Hearts & emotions
    '💔', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💗', '💓', '💖', '💘', '💝',

    // Gestures & people
    '🙋', '🙆', '🙅', '🤷', '🤦', '🙇', '👌', '🤌', '🤏', '🫰', '🫱', '🫲', '🫳', '🫴', '🫶',

    // Animals & nature
    '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🐤', '🐴', '🐝', '🐛', '🦋', '🐌', '🐞', '🐜', '🪰', '🪱', '🦟', '🐙', '🦑', '🪼', '🐬', '🐳', '🐋', '🦈', '🌲', '🌵', '🌸', '🌼', '🌻', '🌺', '🌹', '💐',

    // Food & drink
    '🍎', '🍕', '🍔', '🍟', '🌮', '🌯', '🥗', '🍣', '🍩', '🍪', '☕', '🍺', '🍻', '🥂', '🥃', '🍷', '🧋', '🥤', '🧃',

    // Activities & objects
    '⚽', '🏀', '🏈', '⚾', '🎾', '🏐', '🎮', '🎲', '🎯', '🎳', '🎨', '🎭', '🎪', '🎬', '📷', '📸', '📱', '💻', '🖥️', '🖨️', '⌨️', '🖱️', '🖲️', '📀', '💿', '📹', '🎥', '📞', '📺', '🕹️',

    // Travel & places
    '🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐', '🚚', '🚛', '🚜', '✈️', '🚀', '🛸', '🚁', '⛵', '🚢', '🚤', '🚲', '🛴', '🏍️', '🚂', '🚆', '🚇', '🚉',

    // Flags & symbols
    '🏳️', '🏴', '🏁', '🚩', '🎌', '🏴‍☠️', '🇺🇸', '🇬🇧', '🇨🇦', '🇦🇺', '🇯🇵', '🇰🇷', '🇨🇳', '🇮🇳', '🇫🇷', '🇩🇪', '🇮🇹', '🇪🇸', '🇧🇷', '🇲🇽',

    // More everyday emojis
    '💪', '🦵', '🦶', '👂', '👃', '🧠', '🦷', '🦴', '👀', '👁️', '👅', '👄', '💋', '👤', '👥', '🗣️', '👶', '🧒', '👦', '👧', '🧑', '👩', '👨', '🧔', '👵', '🧓', '🙍', '🙎', '💁', '🙋', '🧏', '🙇', '🤲', '🧑‍🤝‍🧑', '👭', '👬', '👫'
  ];

  emojiList.forEach(em => {
    const span = document.createElement('span');
    span.textContent = em;
    span.className = 'bvt-emoji-item';
    emojiGrid.appendChild(span);
  });

  // Prevent focus theft when clicking non-interactive parts of the widget
  widget.addEventListener('mousedown', (e) => {
    const tag = e.target.tagName;
    const interactive = ['SELECT', 'TEXTAREA', 'INPUT', 'BUTTON', 'OPTION'];
    if (!interactive.includes(tag)) {
      e.preventDefault();
    }
  });

  // Emoji Panel Toggle — also closes translate panel
  emojiBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    translatePanel.classList.remove('visible');
    emojiPanel.classList.toggle('visible');
  });

  // Insert Emoji
  emojiGrid.addEventListener('click', (e) => {
    if (e.target.classList.contains('bvt-emoji-item')) {
      e.stopPropagation();
      const em = e.target.textContent;
      const target = activeInput || findInput();
      if (!target) {
        showStatus('আগে text box-এ ক্লিক করুন', 2200);
        return;
      }
      typeInto(target, em);
    }
  });

  // Click outside to hide any open panel
  document.addEventListener('mousedown', (e) => {
    if (!widget.contains(e.target)) {
      emojiPanel.classList.remove('visible');
      translatePanel.classList.remove('visible');
    }
  });

  // ─── Apply Theme ──────────────────────────────────────────────
  function applyTheme(themeName) {
    BVTThemes.apply(root, themeName);
    document.getElementById('bvt-theme-style').textContent =
      '.bvt-active-box { outline: 2.5px solid ' + BVTThemes.palettes[BVTThemes.normalize(themeName)].accent
      + ' !important; outline-offset: 2px !important; }';
  }

  // ─── Load Settings & Init ─────────────────────────────────────
  const isBraveEnv = !!(navigator.brave && typeof navigator.brave.isBrave === 'function');
  chrome.storage.local.get({
    theme: 'dark', highlight: true, collapsed: false,
    engine: null, engineManual: false, geminiApiKey: '', groqApiKey: '',
  }, (s) => {
    const preferredEngine = isBraveEnv && !s.engineManual
      ? (s.geminiApiKey ? 'gemini' : s.groqApiKey ? 'groq' : 'gemini')
      : (s.engine || (isBraveEnv ? 'gemini' : 'web'));
    settings = {
      theme: s.theme,
      highlight: s.highlight,
      collapsed: s.collapsed,
      engine: preferredEngine,
    };
    applyTheme(s.theme);
    setLang(currentLang);
    if (s.collapsed) {
      widget.classList.add('bvt-collapsed');
    }
  });

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.target === 'tiny-router') {
      if (msg.type === 'TINY_LEVEL' && tinyActive) setLevel(msg.level);
      else if (msg.type === 'TINY_TEXT' && tinyTarget && document.contains(tinyTarget)) {
        const text = msg.text;
        if (text) typeInto(tinyTarget, text + ' ');
      } else if (msg.type === 'TINY_ERROR' || msg.type === 'TINY_STOPPED') {
        setProcessing('tiny', false);
        tinyActive = false; isListening = false;
        listeningUI(false); clearHighlight();
        if (msg.type === 'TINY_ERROR') showStatus(msg.error, 4000);
        else { tinyTarget = null; showStatus('ক্লিক করুন'); }
      }
      return;
    }
    if (msg.type === 'SETTINGS_UPDATED') {
      settings = { ...settings, ...msg.settings };
      applyTheme(settings.theme);
    }
  });

  // ─── Collapse / Expand logic ──────────────────────────────────
  document.getElementById('bvt-minimize').addEventListener('click', (e) => {
    e.stopPropagation();
    widget.classList.add('bvt-collapsed');
    emojiPanel.classList.remove('visible');
    translatePanel.classList.remove('visible');
    chrome.storage.local.set({ collapsed: true });
  });

  widget.addEventListener('click', (e) => {
    if (widget.classList.contains('bvt-collapsed')) {
      widget.classList.remove('bvt-collapsed');
      chrome.storage.local.set({ collapsed: false });
    }
  });

  // ─── Dragging ─────────────────────────────────────────────────
  let drag = false, dsx, dsy, dwx, dwy;
  document.getElementById('bvt-drag-handle').addEventListener('mousedown', (e) => {
    drag = true; dsx = e.clientX; dsy = e.clientY;
    const r = widget.getBoundingClientRect();
    dwx = r.left; dwy = r.top;
    document.body.style.userSelect = 'none';
    e.preventDefault();
  });
  document.addEventListener('mousemove', (e) => {
    if (!drag) return;
    widget.style.left = (dwx + e.clientX - dsx) + 'px';
    widget.style.top = (dwy + e.clientY - dsy) + 'px';
    widget.style.right = widget.style.bottom = 'auto';
  });
  document.addEventListener('mouseup', () => { drag = false; document.body.style.userSelect = ''; });

  // ─── Language ─────────────────────────────────────────────────
  function setLang(lang) {
    currentLang = lang;
    document.querySelectorAll('.bvt-lang').forEach(b => {
      b.classList.toggle('active', b.dataset.lang === lang);
    });
  }

  document.querySelectorAll('.bvt-lang').forEach(btn => btn.addEventListener('click', () => {
    setLang(btn.dataset.lang);
    if (isListening) { stopListening(); setTimeout(startListening, 300); }
    showStatus(currentLang === 'bn-BD' ? 'বাংলা মোড' : 'English Mode', 1200);
  }));

  function showStatus(msg, duration) {
    statusEl.textContent = msg;
    if (duration) setTimeout(() => { statusEl.textContent = isListening ? 'শুনছি...' : 'ক্লিক করুন'; }, duration);
  }

  // ─── Active Input Highlight ───────────────────────────────────
  let prevHighlighted = null;

  function highlightInput(el) {
    if (!settings.highlight) return;
    if (prevHighlighted && prevHighlighted !== el) {
      prevHighlighted.classList.remove('bvt-active-box');
    }
    if (el) {
      el.classList.add('bvt-active-box');
      prevHighlighted = el;
    }
  }

  function clearHighlight() {
    if (prevHighlighted) {
      prevHighlighted.classList.remove('bvt-active-box');
      prevHighlighted = null;
    }
  }

  document.addEventListener('focusin', (e) => {
    const el = e.target;
    if (el && (el.isContentEditable || el.tagName === 'TEXTAREA' || el.tagName === 'INPUT')) {
      activeInput = el;
      if (isListening) highlightInput(el);
    }
  });

  // ─── Find input ───────────────────────────────────────────────
  function findInput() {
    if (activeInput && document.contains(activeInput)) return activeInput;
    const f = document.activeElement;
    if (f && (f.isContentEditable || f.tagName === 'TEXTAREA' || f.tagName === 'INPUT') && f.id !== 'bvt-mic') return f;
    for (const s of ['[data-lexical-editor="true"]', '[contenteditable="true"]', '[role="textbox"]', 'textarea']) {
      const el = document.querySelector(s);
      if (el) return el;
    }
    return null;
  }

  // ─── Type into Field ───────────────────────────────────────
  function typeInto(target, text) {
    if (!target) return;
    if (target !== document.activeElement) {
      target.focus();
    }

    if (target.isContentEditable) {
      // Using execCommand is the only reliable way to insert text into React/Lexical
      // editors like Facebook's while preserving internal state and cursor position.
      document.execCommand('insertText', false, text);
    } else {
      const start = target.selectionStart ?? target.value.length;
      const end = target.selectionEnd ?? start;
      const nextValue = target.value.slice(0, start) + text + target.value.slice(end);
      const prototype = target.tagName === 'TEXTAREA'
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype;
      const valueSetter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;
      if (valueSetter) valueSetter.call(target, nextValue);
      else target.value = nextValue;
      target.setSelectionRange(start + text.length, start + text.length);
      target.dispatchEvent(new InputEvent('input', {
        bubbles: true,
        inputType: 'insertText',
        data: text
      }));
    }
  }

  // ─── Cloud transcription engines (run through the MV3 worker) ───
  let mediaRecorder = null;
  let transcriptionQueue = Promise.resolve();
  let pendingTranscriptions = 0;

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || '');
        const comma = dataUrl.indexOf(',');
        if (comma < 0) reject(new Error('অডিও প্রস্তুত করা যায়নি'));
        else resolve(dataUrl.slice(comma + 1));
      };
      reader.onerror = () => reject(new Error('অডিও পড়া যায়নি'));
      reader.readAsDataURL(blob);
    });
  }

  async function sendAudioForTranscription(blob, session) {
    try {
      const audioBase64 = await blobToBase64(blob);
      const result = await chrome.runtime.sendMessage({
        type: 'BVT_TRANSCRIBE_AUDIO',
        engine: session.engine,
        language: session.language,
        mimeType: (blob.type || 'audio/webm').split(';')[0],
        audioBase64
      });
      if (!result || !result.ok) {
        throw new Error(result?.error || 'ট্রান্সক্রিপশন হয়নি');
      }
      if (result.text && document.contains(session.target)) {
        const text = result.text;
        if (text) typeInto(session.target, text + ' ');
      }
    } catch (err) {
      console.error('BVT transcription error:', err);
      showStatus(err.message || 'ইন্টারনেট/API সমস্যা হয়েছে', 4000);
    } finally {
      pendingTranscriptions = Math.max(0, pendingTranscriptions - 1);
      setProcessing('cloud', pendingTranscriptions > 0);
      if (!isListening && pendingTranscriptions === 0) {
        statusEl.textContent = 'ক্লিক করুন';
      }
    }
  }

  async function startCloudListening() {
    const target = findInput();
    if (!target) { showStatus('আগে text box-এ ক্লিক করুন', 2200); return; }
    activeInput = target;
    highlightInput(target);

    const engine = settings.engine;
    const language = currentLang;
    const status = await chrome.runtime.sendMessage({
      type: 'BVT_ENGINE_STATUS',
      engine
    }).catch(() => null);
    if (!status?.ready) {
      showStatus(status?.error || 'Popup-এ API Key দিন', 3500);
      clearHighlight();
      return;
    }

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const session = { engine, language, target };

      recorder.ondataavailable = (event) => {
        if (!event.data || event.data.size === 0) return;
        pendingTranscriptions += 1;
        setProcessing('cloud', true);
        if (isListening) showStatus(engine === 'gemini' ? 'শুনছি (Google)...' : 'শুনছি (Groq)...');
        transcriptionQueue = transcriptionQueue.then(
          () => sendAudioForTranscription(event.data, session)
        );
      };
      recorder.onerror = (event) => {
        console.error('BVT recorder error:', event.error);
        showStatus('অডিও রেকর্ড করা যায়নি', 3000);
        stopCloudListening();
      };
      recorder.onstop = () => stream.getTracks().forEach(track => track.stop());

      mediaRecorder = recorder;
      recorder.start(5000);
      isListening = true;
      listeningUI(true);
      startMeter(stream);
      showStatus(engine === 'gemini' ? 'শুনছি (Google)...' : 'শুনছি (Groq)...');
    } catch (err) {
      console.error('Mic permission error:', err);
      if (stream) stream.getTracks().forEach(track => track.stop());
      showStatus('মাইক্রোফোন অনুমতি দিন', 3500);
      stopCloudListening();
    }
  }

  function stopCloudListening() {
    isListening = false;
    const recorder = mediaRecorder;
    mediaRecorder = null;
    if (recorder && recorder.state !== 'inactive') {
      try { recorder.stop(); } catch (_) {
        recorder.stream?.getTracks().forEach(track => track.stop());
      }
    } else {
      recorder?.stream?.getTracks().forEach(track => track.stop());
    }
    stopMeter(); listeningUI(false);
    clearHighlight();
    statusEl.textContent = pendingTranscriptions > 0 ? 'প্রসেস হচ্ছে...' : 'ক্লিক করুন';
  }

  // ─── Speech Recognition ───────────────────────────────────────
  function buildRecognition() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { showStatus('সাপোর্ট নেই!'); micBtn.disabled = true; return null; }
    const r = new SR();
    r.lang = currentLang;
    r.continuous = true;
    r.interimResults = false;

    r.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (!e.results[i].isFinal) continue;
        const text = e.results[i][0].transcript;
        if (text) typeInto(activeInput || findInput(), text + ' ');
      }
    };

    r.onerror = (e) => {
      console.warn('BVT Speech Error:', e.error);
      if (e.error === 'not-allowed') {
        showStatus('মাইক অনুমতি দিন!');
        stopListening();
      } else if (e.error === 'network' || e.error === 'service-not-allowed' || e.error === 'aborted') {
        showStatus('Brave-এ Google বা Groq ইঞ্জিন বেছে নিন', 3500);
        stopListening();
      } else if (e.error !== 'no-speech') {
        showStatus('সমস্যা হয়েছে');
        stopListening();
      }
    };

    r.onend = () => {
      setProcessing(r, false);
      if (isListening) {
        setTimeout(() => {
          if (isListening && recognition === r) {
            try {
              r.start();
            } catch (_) {
              try {
                recognition = buildRecognition();
                if (recognition) recognition.start();
              } catch (err) {
                stopListening();
              }
            }
          }
        }, 200);
      }
    };
    return r;
  }

  async function startTinyListening() {
    if (tinyStarting || tinyActive) return;
    const target = findInput();
    if (!target) { showStatus('আগে text box-এ ক্লিক করুন', 2200); return; }
    tinyTarget = target; activeInput = target; tinyStarting = true;
    highlightInput(target); showStatus('TinyASR চালু হচ্ছে...');
    try {
      const result = await chrome.runtime.sendMessage({
        target: 'tiny-background', action: 'start',
        lang: currentLang.startsWith('bn') ? 'bn' : 'en'
      });
      if (!result?.ok) throw new Error(result?.error || 'TinyASR চালু হয়নি');
      tinyActive = true; isListening = true;
      listeningUI(true); showStatus('শুনছি (অফলাইন)...');
    } catch (e) {
      tinyTarget = null; clearHighlight(); showStatus(e.message, 4000);
    } finally { tinyStarting = false; }
  }

  function stopTinyListening() {
    isListening = false; tinyActive = false;
    listeningUI(false); clearHighlight();
    setProcessing('tiny', true);
    chrome.runtime.sendMessage({ target: 'tiny-background', action: 'stop' })
      .then(result => {
        if (!result?.ok) throw new Error(result?.error || 'TinyASR বন্ধ করা যায়নি');
        setProcessing('tiny', false);
      })
      .catch(err => {
        setProcessing('tiny', false);
        tinyTarget = null;
        showStatus(err.message, 4000);
      });
  }

  window.addEventListener('pagehide', () => {
    if (tinyActive) stopTinyListening();
  });

  async function startListening() {
    if (settings.engine === 'tiny') { await startTinyListening(); return; }
    if (settings.engine === 'gemini' || settings.engine === 'groq') {
      await startCloudListening();
      return;
    }
    const target = findInput();
    if (!target) { showStatus('আগে text box-এ ক্লিক করুন', 2200); return; }
    activeInput = target;
    highlightInput(target);

    recognition = buildRecognition();
    if (!recognition) return;
    recognition.lang = currentLang;

    try {
      recognition.start();
      isListening = true;
      listeningUI(true);
      startMeter();
      showStatus('শুনছি...');
    } catch { showStatus('শুরু করা যায়নি'); }
  }

  function stopListening() {
    stopMeter(); listeningUI(false);
    if (tinyActive) { stopTinyListening(); return; }
    if (mediaRecorder) { stopCloudListening(); return; }
    isListening = false;
    if (recognition) {
      const stopping = recognition;
      setProcessing(stopping, true);
      try { stopping.stop(); } catch (_) { setProcessing(stopping, false); }
      // Some browsers do not deliver onend after an interrupted session.
      setTimeout(() => setProcessing(stopping, false), 5000);
      recognition = null;
    }
    clearHighlight();
    statusEl.textContent = 'ক্লিক করুন';
  }

  micBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // prevent parent click
    if (isListening) stopListening();
    else startListening();
  });

  // Ctrl+Space toggles dictation. Ignore keyboard auto-repeat.
  let shortcutStarting = false;
  document.addEventListener('keydown', async e => {
    if (!e.ctrlKey || e.code !== 'Space' || e.altKey || e.metaKey) return;
    e.preventDefault();
    if (e.repeat || shortcutStarting) return;
    if (isListening) { stopListening(); return; }
    shortcutStarting = true;
    try { await startListening(); } finally { shortcutStarting = false; }
  });

})();
