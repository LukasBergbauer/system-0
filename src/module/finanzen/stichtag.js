// Gewählter Tag der Voraussicht – gemeinsam für Ansicht und Kopfleiste.
import { heuteISO } from './data.js';

let tag = heuteISO();
export const stichtag = () => tag;
export const setzeStichtag = (d) => { tag = d; };
