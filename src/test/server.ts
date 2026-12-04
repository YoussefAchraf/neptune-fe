/**
 * TEST     MSW in Node mode (never a browser service worker - no PWA, ever). Started in setup.ts.
 *          Add each feature's handlers here.
 */
import { setupServer } from 'msw/node';
import { authHandlers } from './handlers/authHandlers';
import { dataHandlers } from './handlers/dataHandlers';

export const server = setupServer(...authHandlers, ...dataHandlers);
