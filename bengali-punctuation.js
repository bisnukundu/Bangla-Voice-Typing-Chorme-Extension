// Normalize punctuation in Bengali speech transcripts while preserving Latin text.
const BVTPunctuation = (() => {
  const bengali = /[\u0980-\u09FF]/u;
  const question = /(?:^|[^\p{L}\p{M}\p{N}])(?:কি|কী|কেন|কখন|কোথায়|কোথায়|কিভাবে|কীভাবে|কত|কেমন(?!\s+যেন)|কে)(?=$|[^\p{L}\p{M}\p{N}])/u;
  function normalize(text, language) {
    const input = String(text || '').trim();
    if (!String(language).startsWith('bn')) return input;
    if (/^[\s।.,?!]+$/u.test(input)) return '';
    if (!bengali.test(input)) return input;
    // Convert sentence dots following Bengali characters. Keep decimal points
    // and punctuation within Latin words intact.
    let out = input.replace(/^[।.,]+\s*/u, '').replace(/([\u0980-\u09FF])\s*([।.,?!](?:\s*[।.,?!])*)(?=\s|$)/gu,
      (_, letter, marks) => {
        const compact = marks.replace(/\s/g, '');
        const mark = compact.includes('?') ? '?' : compact.includes('!') ? '!'
          : /[।.]/u.test(compact) ? '।' : ',';
        return letter + mark;
      });
    // A question cue can turn an ASR-produced danda into a question mark.
    out = out.replace(/([^।?!]+)([।?!])/gu, (whole, sentence, mark) => {
      return mark === '।' && bengali.test(sentence) && question.test(sentence) ? sentence + '?' : whole;
    });
    const tail = out.match(/([^।?!]+)$/u);
    if (tail && bengali.test(tail[1])) {
      const sentence = tail[1].trimEnd().replace(/(?:,|\.)+$/u, '');
      out = out.slice(0, tail.index) + sentence + (question.test(sentence) ? '?' : '।');
    }
    return out;
  }
  return { normalize };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = BVTPunctuation;
