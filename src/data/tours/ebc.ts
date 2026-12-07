import { fromCms, type CmsTour } from './cms';
// Content is edited in Keystatic (/keystatic in dev) and stored as JSON.
import data from '../cms/tours/ebc.json';

export const ebcTour = fromCms('ebc', '/src/assets/everest.webp', data as CmsTour);
