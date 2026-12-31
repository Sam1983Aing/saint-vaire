// one file, two jobs. In the page it starts the page. In the helper thread the same code only sculpts figures and hands them back
import { carver } from './kit.js';
if (typeof document === 'undefined') carver(); else { globalThis.__code = document.currentScript && document.currentScript.textContent; import('./main.js'); }
