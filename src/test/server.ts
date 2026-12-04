/**
 * TEST     MSW in Node mode (never a browser service worker - no PWA, ever). Started in setup.ts.
 *          Add each feature's handlers here.
 */
import { setupServer } from 'msw/node';
import { assistantHandlers } from './handlers/assistantHandlers';
import { authHandlers } from './handlers/authHandlers';
import { dataHandlers } from './handlers/dataHandlers';
import { healthHandlers } from './handlers/healthHandlers';
import { moderationHandlers } from './handlers/moderationHandlers';
import { orgAnalyticsHandlers } from './handlers/orgAnalyticsHandlers';
import { organizationHandlers } from './handlers/organizationHandlers';
import { orgBillingHandlers } from './handlers/orgBillingHandlers';
import { photoHandlers } from './handlers/photoHandlers';

export const server = setupServer(...authHandlers, ...moderationHandlers, ...photoHandlers, ...dataHandlers, ...assistantHandlers, ...healthHandlers, ...organizationHandlers, ...orgAnalyticsHandlers, ...orgBillingHandlers);
