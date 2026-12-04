/**
 * LAYER    shared/i18n
 * ROLE     i18next setup: every user-facing string lives in locales/<lang>/<namespace>.json (one namespace
 *          per feature + common). Components render t(key); keys come from their .data.json files.
 * RULES    A key exists in EVERY locale (locales.test.ts checks it). The detected language is not persisted
 *          (no storage writes). Add a namespace here when a feature adds its locale files.
 */
import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { env } from '../lib/env';
import enAdmin from './locales/en/admin.json';
import enAssistant from './locales/en/assistant.json';
import enAuth from './locales/en/auth.json';
import enCommon from './locales/en/common.json';
import enHealth from './locales/en/health.json';
import enHome from './locales/en/home.json';
import enModeration from './locales/en/moderation.json';
import enOrganizations from './locales/en/organizations.json';
import enServerStatus from './locales/en/serverStatus.json';
import enSessions from './locales/en/sessions.json';
import enSpots from './locales/en/spots.json';
import frAdmin from './locales/fr/admin.json';
import frAssistant from './locales/fr/assistant.json';
import frAuth from './locales/fr/auth.json';
import frCommon from './locales/fr/common.json';
import frHealth from './locales/fr/health.json';
import frHome from './locales/fr/home.json';
import frModeration from './locales/fr/moderation.json';
import frOrganizations from './locales/fr/organizations.json';
import frServerStatus from './locales/fr/serverStatus.json';
import frSessions from './locales/fr/sessions.json';
import frSpots from './locales/fr/spots.json';

export const resources = {
  en: { admin: enAdmin, assistant: enAssistant, auth: enAuth, common: enCommon, health: enHealth, home: enHome, moderation: enModeration, organizations: enOrganizations, serverStatus: enServerStatus, sessions: enSessions, spots: enSpots },
  fr: { admin: frAdmin, assistant: frAssistant, auth: frAuth, common: frCommon, health: frHealth, home: frHome, moderation: frModeration, organizations: frOrganizations, serverStatus: frServerStatus, sessions: frSessions, spots: frSpots },
} as const;

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    supportedLngs: ['en', 'fr'],
    fallbackLng: env.defaultLocale,
    ns: ['admin', 'assistant', 'auth', 'common', 'health', 'home', 'moderation', 'organizations', 'serverStatus', 'sessions', 'spots'],
    defaultNS: 'common',
    interpolation: { escapeValue: false },
    detection: { order: ['querystring', 'navigator'], caches: [] },
  });

i18n.on('languageChanged', (lng) => {
  if (typeof document !== 'undefined') document.documentElement.lang = lng.startsWith('fr') ? 'fr' : 'en';
});

export { i18n };
