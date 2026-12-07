import { fromCms, type CmsTour } from './cms';
// Content is edited in Keystatic (/keystatic in dev) and stored as JSON.
import data from '../cms/tours/gokyo.json';

export const gokyoTour = fromCms('gokyo', '/src/assets/gokyo_lake.webp', data as CmsTour);
