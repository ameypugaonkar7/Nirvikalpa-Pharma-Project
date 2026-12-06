import { content as home } from '../index.js';
import { content as about } from '../about/script.js';
import { content as products } from '../products/script.js';
import { content as manufacturing } from '../manufacturing/script.js';
import { content as research } from '../research/script.js';
import { content as quality } from '../quality/script.js';
import { content as contact } from '../contact/script.js';

export const pageContent = Object.freeze({
  ...home,
  ...about,
  ...products,
  ...manufacturing,
  ...research,
  ...quality,
  ...contact
});
