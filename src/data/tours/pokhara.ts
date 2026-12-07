import { fromCms, type CmsTour } from './cms';
// Content is edited in Keystatic (/keystatic in dev) and stored as JSON.
import data from '../cms/tours/pokhara.json';

export const pokharaTour = fromCms('pokhara', '/src/assets/pokhara.webp', data as CmsTour);
