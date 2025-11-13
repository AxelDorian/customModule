// Centralized constants and fallbacks for Metagrid logic

export type Locale = 'de' | 'en' | 'fr' | 'it';

export const PERSONS_TTL_MS = 45 * 60 * 1000; // 45 minutes
export const PERSONS_MAX_ENTRIES = 150;       // LRU size cap

// Enable debug logging (set to false for production or use environment detection)
export const METAGRID_DEBUG = false; // Set to true only during development

// GND (Gemeinsame Normdatei) identifier constants
export const GND_MARKER = '(DE-588)';
export const GND_PREFIX_URL = 'd-nb.info/gnd/';

// Primo PNX field names
export const FIELD_LDS50 = 'lds50';
export const FIELD_RECORDID = 'recordid';

// Default excluded providers
export const DEFAULT_EXCLUDED_PROVIDERS = ['helveticat', 'histhub'] as const;

// Providers for which returned HTTP links should be force-upgraded to HTTPS
export const HTTPS_ENFORCED_PROVIDERS = ['sudoc'] as const;

// Domain patterns that should always use HTTPS (regardless of provider slug)
export const HTTPS_ENFORCED_DOMAINS = ['idref.fr', 'sudoc.fr', 'www.idref.fr', 'www.sudoc.fr'] as const;

export const providerLabels: { [key: string]: string } = {
  'alfred-escher': 'Alfred Escher-Briefedition',
  'archprofs': 'Professeurs UNIL',
  'besenval': 'Musée des Suisses dans le Monde, Archives',
  'bsg': 'Bibliographie der Schweizergeschichte',
  'burgerbibliothek': 'Burgerbibliothek',
  'diju': 'Dictionnaire du Jura',
  'dodis': 'Diplomatische Dokumente der Schweiz',
  'elites-suisses-au-xxe-siecle': 'Elites suisses au XXe siècle',
  'ethz': 'ETH Bibliothek',
  'fotostiftung': 'Fotostiftung',
  'fotoch': 'fotoCH',
  'georgfischer': 'Georg Fischer Archiv',
  'geschichtedersozialensicherheit': 'Geschichte der sozialen Sicherheit',
  'gnd': 'Gemeinsame Normdatei (GND)',
  'gosteli': 'Gosteli-Stiftung',
  'hallernet': 'hallerNet',
  'helveticat': 'Helveticat',
  'hfls': 'Historisches Familienlexikon der Schweiz',
  'histhub': 'histHub',
  'histoirerurale': 'Archiv für Agrargeschichte',
  'history-state': 'U.S. Principal Officers and Chiefs of Mission',
  'hls-dhs-dss': 'Historisches Lexikon der Schweiz',
  'huygens': 'Huygens ING',
  'kba': 'Karl Barth-Archiv',
  'kbga': 'Karl Barth-Gesamtausgabe',
  'loc': 'Library of Congress',
  'lonsea': 'League of Nations Search Engine Lonsea',
  'parlamentch': 'parlamentch',
  'RAG': 'Repertorium Academicum Germanicum',
  'sikart': 'SIKART Lexikon zur Kunst in der Schweiz',
  'ssrq': 'Sammlung Schweizerischer Rechtsquellen',
  'sudoc': "Agence Bibliographique de l'Enseignement Supérieur",
  'swa': 'Swisscollections',
  'viaf': 'Virtual International Authority File (VIAF)',
  'vitrosearch': 'Vitrocentre Romont',
  'winterthurglossar': 'Winterthur Glossar'
};
