import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function readCSV(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n').filter((line) => line.trim());

  const translations = {};

  for (const line of lines) {
    const parts = line.split('\t');
    if (parts.length >= 3) {
      const english = parts[0].trim();
      const korean = parts[1].trim();
      const chinese = parts[2].trim();

      if (english && korean && chinese) {
        translations[english] = {
          ko: korean,
          zh: chinese,
        };
      }
    }
  }

  return translations;
}

function readJSON(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(content);
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error.message);
    return {};
  }
}

function findMatchingKey(englishText, enKeys) {
  if (enKeys[englishText]) {
    return englishText;
  }

  const variants = [
    englishText,
    englishText.replace(/\s+/g, '_'),
    englishText.replace(/\s+/g, ''),
    englishText.toLowerCase(),
    englishText.toUpperCase(),
    englishText.replace(/\s+/g, '_').toUpperCase(),
    englishText.replace(/\s+/g, '_').toLowerCase(),
  ];

  for (const variant of variants) {
    if (enKeys[variant]) {
      return variant;
    }
  }

  return englishText;
}

function updateTranslations() {
  const csvPath = path.join(__dirname, 'text.csv');
  const enPath = path.join(__dirname, '..', 'messages', 'en.json');
  const zhPath = path.join(__dirname, '..', 'messages', 'zh.json');
  const koPath = path.join(__dirname, '..', 'messages', 'ko.json');

  console.log('Reading CSV file...');
  const csvTranslations = readCSV(csvPath);

  console.log('Reading existing JSON files...');
  const enTranslations = readJSON(enPath);
  const zhTranslations = readJSON(zhPath);
  const koTranslations = readJSON(koPath);

  let zhUpdated = 0;
  let koUpdated = 0;
  let notFound = 0;

  console.log('Updating translations...');

  for (const [english, translations] of Object.entries(csvTranslations)) {
    const key = findMatchingKey(english, enTranslations);

    if (enTranslations[key] && zhTranslations[key] && koTranslations[key]) {
      if (zhTranslations[key] !== translations.zh) {
        zhUpdated++;
        console.log(
          `Updated ZH: "${key}" from "${zhTranslations[key]}" to "${translations.zh}"`,
        );
        zhTranslations[key] = translations.zh;
      }

      if (koTranslations[key] !== translations.ko) {
        koUpdated++;
        console.log(
          `Updated KO: "${key}" from "${koTranslations[key]}" to "${translations.ko}"`,
        );
        koTranslations[key] = translations.ko;
      }
    } else if (enTranslations[key]) {
      notFound++;
      console.log(
        `Found in en.json but missing in translation files: "${english}"`,
      );
    } else {
      notFound++;
      console.log(`Not found in en.json: "${english}"`);
    }
  }

  console.log('\nWriting updated files...');

  fs.writeFileSync(
    zhPath,
    JSON.stringify(zhTranslations, null, 2) + '\n',
    'utf8',
  );
  fs.writeFileSync(
    koPath,
    JSON.stringify(koTranslations, null, 2) + '\n',
    'utf8',
  );

  console.log('\nSummary:');
  console.log(`Chinese (zh.json): ${zhUpdated} updated entries`);
  console.log(`Korean (ko.json): ${koUpdated} updated entries`);
  console.log(`Not found or missing in translation files: ${notFound} entries`);
  console.log('\nTranslation files updated successfully!');
}

try {
  updateTranslations();
} catch (error) {
  console.error('Error:', error.message);
  process.exit(1);
}
