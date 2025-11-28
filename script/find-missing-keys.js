#!/usr/bin/env node

// eslint-disable-next-line @typescript-eslint/no-require-imports
const fs = require('fs');

// Read t-call-strings.txt
const tCallStrings = fs
  .readFileSync('t-call-strings.txt', 'utf8')
  .split('\n')
  .filter((line) => line.trim() !== '');

// Read existing keys from en.json
const enJson = JSON.parse(fs.readFileSync('messages/en.json', 'utf8'));
const existingKeys = Object.keys(enJson);

// Find missing keys
const missingKeys = tCallStrings.filter((key) => !existingKeys.includes(key));

console.log('Missing keys that need to be added:');
console.log('='.repeat(50));

missingKeys.forEach((key) => {
  console.log(`"${key}": "${key}",`);
});

console.log(`\nTotal missing keys: ${missingKeys.length}`);
console.log(`Total t() call strings: ${tCallStrings.length}`);
console.log(`Existing keys in en.json: ${existingKeys.length}`);
