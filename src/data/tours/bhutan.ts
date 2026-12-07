import { fromCms, type CmsTour } from './cms';
// Content is edited in Keystatic (/keystatic in dev) and stored as JSON.
import data from '../cms/tours/bhutan.json';

export const bhutanTour = fromCms('bhutan', '/src/assets/bhutan.webp', data as CmsTour);
