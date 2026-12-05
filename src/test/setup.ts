/**
 * TEST     Vitest setupFiles (runs before every test file): jest-dom matchers, real i18n ('en'), MSW
 *          lifecycle (unhandled requests FAIL the test), state reset and DOM cleanup after each test.
 */
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { resetAssistantDb } from './handlers/assistantHandlers';
import { resetAuthDb } from './handlers/authHandlers';
import { resetDataDb } from './handlers/dataHandlers';
import { resetHealthDb } from './handlers/healthHandlers';
import { resetModerationDb } from './handlers/moderationHandlers';
import { resetAnalyticsDb } from './handlers/orgAnalyticsHandlers';
import { resetOrgDb } from './handlers/organizationHandlers';
import { resetBillingDb } from './handlers/orgBillingHandlers';
import { resetPhotoDb } from './handlers/photoHandlers';
import { server } from './server';
import { i18n } from '@/shared/i18n';

beforeAll(async () => {
  server.listen({ onUnhandledRequest: 'error' });
  await i18n.changeLanguage('en');
  resetAuthDb();
  resetDataDb();
  resetAssistantDb();
  resetHealthDb();
  resetOrgDb();
  resetAnalyticsDb();
  resetBillingDb();
  resetModerationDb();
  resetPhotoDb();
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  resetAuthDb();
  resetDataDb();
  resetAssistantDb();
  resetHealthDb();
  resetOrgDb();
  resetAnalyticsDb();
  resetBillingDb();
  resetModerationDb();
  resetPhotoDb();
});

afterAll(() => {
  server.close();
});
