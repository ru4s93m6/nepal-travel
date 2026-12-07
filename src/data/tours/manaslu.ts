import { fromCms, type CmsTour } from './cms';
// Content is edited in Keystatic (/keystatic in dev) and stored as JSON.
import data from '../cms/tours/manaslu.json';

export const manasluTour = fromCms('manaslu', '/src/assets/manaslu.webp', data as CmsTour);
