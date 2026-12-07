import { fromCms, type CmsTour } from './cms';
// Content is edited in Keystatic (/keystatic in dev) and stored as JSON.
import data from '../cms/tours/lumbini.json';

export const lumbiniTour = fromCms('lumbini', '/src/assets/lumbini.webp', data as CmsTour);
