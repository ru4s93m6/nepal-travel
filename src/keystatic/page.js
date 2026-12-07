import { makePage } from '@keystatic/astro/ui';
// @ts-ignore: virtual module provided by the Keystatic integration
import config from 'virtual:keystatic-config';

export const Keystatic = makePage(config);
