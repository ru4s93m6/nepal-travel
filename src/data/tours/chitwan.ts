import { fromCms, type CmsTour } from './cms';
// Content is edited in Keystatic (/keystatic in dev) and stored as JSON.
import data from '../cms/tours/chitwan.json';

export const chitwanTour = fromCms('chitwan', '/src/assets/chitwan.webp', data as CmsTour);
