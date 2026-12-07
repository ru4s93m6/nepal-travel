import { fromCms, type CmsTour } from './cms';
// Content is edited in Keystatic (/keystatic in dev) and stored as JSON.
import data from '../cms/tours/langtang.json';

export const langtangTour = fromCms('langtang', '/src/assets/langtang.webp', data as CmsTour);
