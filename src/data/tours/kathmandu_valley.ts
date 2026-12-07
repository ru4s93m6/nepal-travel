import { fromCms, type CmsTour } from './cms';
// Content is edited in Keystatic (/keystatic in dev) and stored as JSON.
import data from '../cms/tours/kathmandu_valley.json';

export const kathmanduValleyTour = fromCms('kathmandu_valley', '/src/assets/kathmandu_valley.webp', data as CmsTour);
