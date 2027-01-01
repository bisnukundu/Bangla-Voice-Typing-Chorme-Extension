// Set this to the developer's verified Buy Me a Coffee page URL.
const DONATION_URL = 'https://buymeacoffee.com/bisnukunduy';
// Only add numbers or official payment links intended for public display.
const DONATION_WALLETS = {
  bkash: { name: 'bKash', number: '', url: '' },
  rocket: { name: 'Rocket', number: '', url: '' }
};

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

let selectedWallet = null;
document.querySelectorAll('[data-wallet]').forEach(button => {
  button.addEventListener('click', () => {
    selectedWallet = DONATION_WALLETS[button.dataset.wallet];
    const status = el('donationStatus');
    const details = el('walletDetails');
    details.hidden = true;
    status.textContent = '';
    if (!selectedWallet) return;
    let paymentUrl = null;
    try {
      const parsed = new URL(selectedWallet.url);
      if (parsed.protocol === 'https:') paymentUrl = parsed.href;
    } catch (_) { /* No payment link configured. */ }
    if (!selectedWallet.number && !paymentUrl) {
      status.textContent = selectedWallet.name + ' এখনো সেটআপ করা হয়নি।';
      return;
    }
    el('walletInstructions').textContent = selectedWallet.number
      ? 'নম্বরটি কপি করে অফিসিয়াল অ্যাপে প্রাপকের তথ্য যাচাই করুন।'
      : 'অফিসিয়াল পেমেন্ট পেজ খুলে প্রাপকের তথ্য যাচাই করুন।';
    el('walletNumber').textContent = selectedWallet.number;
    el('walletNumber').hidden = !selectedWallet.number;
    el('copyWallet').hidden = !selectedWallet.number;
    el('walletLink').hidden = !paymentUrl;
    if (paymentUrl) el('walletLink').href = paymentUrl;
    details.hidden = false;
  });
});
el('copyWallet').addEventListener('click', async () => {
  if (!selectedWallet?.number) return;
  try {
    await navigator.clipboard.writeText(selectedWallet.number);
    el('donationStatus').textContent = 'নম্বর কপি হয়েছে।';
  } catch (_) {
    el('donationStatus').textContent = 'নম্বর কপি করা যায়নি। প্রদর্শিত নম্বরটি নির্বাচন করে কপি করুন।';
  }
});
