async function refresh(lang) {
  const data = await TinyStore.get(lang);
  document.getElementById(lang + '-status').textContent = data
    ? 'ডাউনলোড সম্পন্ন · ' + (data.byteLength / 1048576).toFixed(1) + ' MiB'
    : 'এখনও ডাউনলোড হয়নি';
}
for (const lang of ['bn', 'en']) refresh(lang).catch(console.error);
document.querySelectorAll('[data-download]').forEach(btn => btn.addEventListener('click', async () => {
  const lang = btn.dataset.download, out = document.getElementById(lang + '-status');
  btn.disabled = true;
  try {
    const res = await fetch(TinyStore.url(lang));
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const reader = res.body.getReader(), chunks = [];
    let size = 0;
    for (;;) {
      const part = await reader.read();
      if (part.done) break;
      chunks.push(part.value); size += part.value.byteLength;
      out.textContent = 'ডাউনলোড হচ্ছে · ' + (size / 1048576).toFixed(1) + ' MiB';
    }
    if (size < 1024) throw new Error('মডেল ফাইল অসম্পূর্ণ');
    await TinyStore.put(lang, await new Blob(chunks).arrayBuffer());
    await refresh(lang);
  } catch (e) { out.textContent = 'ডাউনলোড ব্যর্থ: ' + e.message; }
  finally { btn.disabled = false; }
}));
document.querySelectorAll('[data-remove]').forEach(btn => btn.addEventListener('click', async () => {
  try { await TinyStore.remove(btn.dataset.remove); await refresh(btn.dataset.remove); }
  catch (e) { document.getElementById(btn.dataset.remove + '-status').textContent = e.message; }
}));
document.getElementById('mic-permission').addEventListener('click', async () => {
  const out = document.getElementById('mic-status');
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach(t => t.stop());
    out.textContent = 'মাইক্রোফোনের অনুমতি পাওয়া গেছে।';
  } catch (e) { out.textContent = 'অনুমতি পাওয়া যায়নি: ' + e.message; }
});
