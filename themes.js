// Shared tonal palettes for the popup and page widget.
const BVTThemes = (() => {
  const palettes = {
    midnight: { name: 'মিডনাইট নেভি', bg: '#192435', surface: '#24344a', raised: '#30445e', border: '#61758e', text: '#f1f5fa', muted: '#b9c8da', accent: '#9bc6ff', onAccent: '#14263d' },
    ocean: { name: 'ডিপ ওশান', bg: '#12303d', surface: '#193f50', raised: '#245268', border: '#527c90', text: '#edf8fc', muted: '#b4d0dd', accent: '#82d6ef', onAccent: '#10303c' },
    forest: { name: 'ফরেস্ট', bg: '#1c3028', surface: '#263e33', raised: '#325242', border: '#628571', text: '#f0f8f1', muted: '#bfd5c5', accent: '#a2dcae', onAccent: '#163421' },
    plum: { name: 'প্লাম', bg: '#302238', surface: '#402e49', raised: '#523b5e', border: '#80668d', text: '#f9f1fc', muted: '#d5bfdf', accent: '#e0b5f6', onAccent: '#35203f' },
    graphite: { name: 'গ্রাফাইট', bg: '#23282e', surface: '#30373f', raised: '#404952', border: '#697681', text: '#f3f5f7', muted: '#c4cdd5', accent: '#a8d5df', onAccent: '#19323a' },
    indigo: { name: 'ইন্ডিগো', bg: '#242641', surface: '#303354', raised: '#41466c', border: '#7076a1', text: '#f2f2ff', muted: '#c5c8ec', accent: '#b5baff', onAccent: '#24264a' },
    cocoa: { name: 'কোকো', bg: '#352923', surface: '#45352d', raised: '#584438', border: '#896e5c', text: '#fff4e9', muted: '#dec6b6', accent: '#f1be92', onAccent: '#3b281b' },
    aurora: { name: 'অরোরা', bg: '#173332', surface: '#204441', raised: '#2b5853', border: '#58877f', text: '#edfaf5', muted: '#b6d6cc', accent: '#80ddc3', onAccent: '#12352b' },
    slate: { name: 'স্লেট', bg: '#26323f', surface: '#344557', raised: '#465a6f', border: '#70869b', text: '#f0f6fc', muted: '#c1d0df', accent: '#a8cbed', onAccent: '#1c3044' },
    ember: { name: 'এমবার', bg: '#38272a', surface: '#493238', raised: '#5f4249', border: '#916b73', text: '#fff1f2', muted: '#e4c3c8', accent: '#ffb4b6', onAccent: '#412126' }
  };
  function normalize(id) {
    if (Object.hasOwn(palettes, id)) return id;
    return ({ dark: 'midnight', light: 'slate', sunset: 'ember' })[id] || 'midnight';
  }
  function apply(element, id) {
    const palette = palettes[normalize(id)];
    for (const [key, value] of Object.entries(palette)) {
      if (key !== 'name') element.style.setProperty('--bvt-' + key.replace(/[A-Z]/g, c => '-' + c.toLowerCase()), value);
    }
  }
  return { palettes, normalize, apply };
})();
