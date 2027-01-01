const assert = require('node:assert/strict');
const { normalize } = require('../bengali-punctuation.js');
const cases = [
  ['হ্যালো. আচ্ছা আমার কথা কি পরিষ্কার শোনা যায়।. আচ্ছা এখন কেমন যেন লেখার শেষে কোমা আসতেছে।',
    'হ্যালো। আচ্ছা আমার কথা কি পরিষ্কার শোনা যায়? আচ্ছা এখন কেমন যেন লেখার শেষে কোমা আসতেছে।'],
  ['আপনি কেমন আছেন,', 'আপনি কেমন আছেন?'],
  ['আমি ভালো আছি,', 'আমি ভালো আছি।'],
  ['এটা কি ঠিক।', 'এটা কি ঠিক?'],
  ['হ্যালো।.', 'হ্যালো।'],
  ['আজ ১২.৫ টাকা।', 'আজ ১২.৫ টাকা।'],
  ['।.', ''],
  ['Hello world.', 'Hello world.']
];
for (const [input, expected] of cases) assert.equal(normalize(input, 'bn-BD'), expected);
assert.equal(normalize('Are you there?', 'en-US'), 'Are you there?');
console.log('Bengali punctuation tests passed');
