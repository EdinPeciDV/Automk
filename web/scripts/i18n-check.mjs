/** CLI i18n key check: `npm run i18n:check` (exits non-zero on any missing key). */
import sq from '../src/i18n/sq.js';
import en from '../src/i18n/en.js';
import { compareDictionaries } from '../src/i18n/check.js';

const { total, problems } = compareDictionaries({ sq, en });
if (problems.length) {
  console.log(`${problems.length} problem(s):\n` + problems.join('\n'));
  process.exit(1);
}
console.log(`i18n key check: ${total} keys in both sq and en, 0 missing`);
