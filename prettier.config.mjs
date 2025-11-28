/**
 * @see https://prettier.io/docs/configuration
 * @type {import("prettier").Config}
 */
const config = {
  trailingComma: 'all',
  semi: true,
  tabWidth: 2,
  singleQuote: true,
  printWidth: 80,
  endOfLine: 'auto',
  arrowParens: 'always',
  plugins: ['prettier-plugin-tailwindcss'],
};

export default config;
