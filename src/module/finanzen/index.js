// Modul „Finanzen“: meldet sich beim Router an.
import { register } from '../../core/router.js';
import { kennzahlen } from './kennzahlen.js';
import { finanzenAnsicht } from './view.js';

register({ id: 'finanzen', titel: 'Finanzen', symbol: 'finanzen', ansicht: finanzenAnsicht, kennzahlen });
