import { initArcade } from './arcade.js';
import { initMotion } from './motion.js';
import { initTheme } from './theme.js';

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();
initTheme();
if (document.getElementById('avatar')) initMotion();
initArcade();
