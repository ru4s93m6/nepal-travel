import { fromCms, type CmsTour } from './cms';
// Content is edited in Keystatic (/keystatic in dev) and stored as JSON.
import data from '../cms/tours/poon_hill.json';

export const poonHillTour = fromCms('poon_hill', '/src/assets/poon_hill.webp', data as CmsTour);
