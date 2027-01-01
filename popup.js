// Set this to the developer's verified Buy Me a Coffee page URL.
const DONATION_URL = 'https://buymeacoffee.com/bisnukunduy';

const DEFAULTS = {
  theme: 'midnight', highlight: true, engine: null,
  engineManual: false, groqApiKey: '', geminiApiKey: ''
};
const el = id => document.getElementById(id);
const themeSelect = el('themeSelect');
for (const [id, palette] of Object.entries(BVTThemes.palettes)) {
  const option = document.createElement('option');
  option.value = id; option.textContent = palette.name;
  themeSelect.appendChild(option);
}
function previewTheme() {
  BVTThemes.apply(document.documentElement, themeSelect.value);
}
themeSelect.addEventListener('change', previewTheme);
function syncEngineRows(engine) {
  el('tinySettingsRow').style.display = engine === 'tiny' ? 'block' : 'none';
  el('groqKeyRow').style.display = engine === 'groq' ? 'block' : 'none';
  el('geminiKeyRow').style.display = engine === 'gemini' ? 'block' : 'none';
}
el('engineSelect').addEventListener('change', e => syncEngineRows(e.target.value));
el('tinySettingsBtn').addEventListener('click', () => chrome.runtime.openOptionsPage());
const isBrave = !!(navigator.brave && typeof navigator.brave.isBrave === 'function');
chrome.storage.local.get(DEFAULTS, s => {
  themeSelect.value = BVTThemes.normalize(s.theme);
  previewTheme();
  el('highlightToggle').checked = s.highlight;
  const engine = isBrave && !s.engineManual
    ? (s.geminiApiKey ? 'gemini' : s.groqApiKey ? 'groq' : 'gemini')
    : (s.engine || (isBrave ? 'gemini' : 'web'));
  el('engineSelect').value = engine;
  syncEngineRows(engine);
  el('groqApiKeyInput').value = s.groqApiKey || '';
  el('geminiApiKeyInput').value = s.geminiApiKey || '';
});
el('saveBtn').addEventListener('click', () => {
  const settings = {
    theme: BVTThemes.normalize(themeSelect.value),
    highlight: el('highlightToggle').checked,
    engine: el('engineSelect').value,
    engineManual: true,
    groqApiKey: el('groqApiKeyInput').value.trim(),
    geminiApiKey: el('geminiApiKeyInput').value.trim()
  };
  chrome.storage.local.set(settings, () => {
    const btn = el('saveBtn');
    if (chrome.runtime.lastError) { btn.textContent = 'সেভ করা যায়নি'; return; }
    btn.textContent = '✓ সেভ হয়েছে!';
    setTimeout(() => { btn.textContent = '✓ সেভ করুন'; }, 1800);
    chrome.tabs.query({}, tabs => tabs.forEach(tab => {
      chrome.tabs.sendMessage(tab.id, {
        type: 'SETTINGS_UPDATED',
        settings: { theme: settings.theme,
          highlight: settings.highlight, engine: settings.engine }
      }).catch(() => {});
    }));
  });
});

if (DONATION_URL) {
  const donationUrl = new URL(DONATION_URL);
  if (donationUrl.protocol === 'https:' && donationUrl.hostname === 'buymeacoffee.com' && donationUrl.pathname.length > 1) {
    el('donationLink').href = donationUrl.href;
    el('donationSection').hidden = false;
  }
}

el('donationToggle').addEventListener('click', () => {
  const methods = el('donationMethods');
  methods.hidden = !methods.hidden;
  el('donationToggle').setAttribute('aria-expanded', String(!methods.hidden));
});
