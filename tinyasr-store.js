const TinyStore = (() => {
  const files = { bn: 'bn.tzf.gz', en: 'en-ru-uk.tzf.gz' };
  function db() {
    return new Promise((resolve, reject) => {
      const r = indexedDB.open('bvt-tinyasr', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('models');
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
  }
  async function run(mode, action) {
    const d = await db();
    return new Promise((resolve, reject) => {
      const t = d.transaction('models', mode);
      const r = action(t.objectStore('models'));
      t.oncomplete = () => { d.close(); resolve(r.result); };
      t.onerror = t.onabort = () => { d.close(); reject(t.error || new Error('Storage error')); };
    });
  }
  function check(lang) { if (!files[lang]) throw new Error('Unknown language'); }
  return {
    files,
    get(lang) { check(lang); return run('readonly', s => s.get(lang)); },
    put(lang, data) { check(lang); return run('readwrite', s => s.put(data, lang)); },
    remove(lang) { check(lang); return run('readwrite', s => s.delete(lang)); },
    url(lang) { check(lang); return 'https://huggingface.co/TelegramMessenger/TinyASR/resolve/main/models/' + files[lang]; }
  };
})();
