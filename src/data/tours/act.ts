import { fromCms, type CmsTour } from './cms';
// Content is edited in Keystatic (/keystatic in dev) and stored as JSON.
import data from '../cms/tours/act.json';

export const actTour = fromCms('act', '/src/assets/annapurna_circuit.webp', data as CmsTour);
