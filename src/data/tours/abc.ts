import { fromCms, type CmsTour } from './cms';
// Content is edited in Keystatic (/keystatic in dev) and stored as JSON.
import data from '../cms/tours/abc.json';

export const abcTour = fromCms('abc', '/src/assets/annapurna.webp', data as CmsTour);
