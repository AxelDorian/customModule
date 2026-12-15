/**
 * External Search Constants
 * Configuration for external search targets
 */

/** Enable debug logging for external search component */
export const EXTERNAL_SEARCH_DEBUG = false;

/** Facet title to display in the facet panel */
export const FACET_TITLE = 'Findit';

/**
 * Interface for search target configuration
 */
export interface SearchTarget {
  name: string;
  url: string;
  img: string;
  img_2: string;
  alt: string;
  language?: string;
  mapping: (queries: string[], filters: string[]) => string;
}

/**
 * Get browser language code (2-letter ISO code)
 */
function getBrowserLanguage(): string {
  if (typeof navigator === 'undefined') return 'en';
  
  return (
    (navigator.languages && navigator.languages[0]?.slice(0, 2)) || // Chrome / Firefox
    navigator.language?.slice(0, 2) || // All browsers
    'en' // fallback
  );
}

/**
 * Default query mapper - extracts search terms from query
 * Handles both simple queries ("test") and Primo format ("field,operator,value")
 */
function defaultQueryMapper(queries: string[], filters: string[]): string {
  try {
    return queries
      .map(part => {
        // Check if it's Primo format (contains commas)
        if (part.includes(',')) {
          return part.split(',')[2] || '';
        }
        // Otherwise it's a simple query string
        return part;
      })
      .join(' ');
  } catch (e) {
    return '';
  }
}

/**
 * Search targets configuration
 * Each target defines an external system to search
 */
export const SEARCH_TARGETS: SearchTarget[] = [
    {
    name: 'Helveticat',
    url: 'https://nb-helveticat.primo.exlibrisgroup.com/nde/search?tab=LibraryCatalog&search_scope=MyInstitution&vid=41SNL_51_INST:helveticat_nde&query=',
    img: 'assets/images/swiss.png',
    img_2: 'assets/images/logo_placeholder.png',
    alt: 'Helveticat',
    language: `&lang=${getBrowserLanguage()}`,
    mapping: defaultQueryMapper
  },
  {
    name: 'swisscovery',
    url: 'https://swisscovery.slsp.ch/discovery/search?tab=41SLSP_NETWORK&search_scope=DN_and_CI&vid=41SLSP_NETWORK:VU1_UNION&query=any,contains,',
    img: 'assets/images/logo_swisscovery.png',
    img_2: 'assets/images/logo_placeholder.png',
    alt: 'swisscovery',
    language: `&lang=${getBrowserLanguage()}`,
    mapping: defaultQueryMapper
  },
  {
    name: 'WorldCat',
    url: 'https://www.worldcat.org/search?qt=worldcat_org_all&q=',
    img: 'assets/images/logo_worldcat.png',
    img_2: 'assets/images/logo_placeholder.png',
    alt: 'WorldCat',
    mapping: defaultQueryMapper
  },
  {
    name: 'fonoteca',
    url: 'https://www.fonoteca.ch/cgi-bin/oecgi4.exe/inet_fnbasesearch?SEARCH_LINE=',
    img: 'assets/images/logo_fonoteca.png',
    img_2: 'assets/images/logo_placeholder.png',
    alt: 'Fonoteca nazionale svizzera',
    mapping: defaultQueryMapper
  },
  {
    name: 'e-npa',
    url: 'https://www.e-newspaperarchives.ch/?a=q&hs=1&r=1&results=1&txf=txIN&txq=',
    img: 'assets/images/logo_npa.png',
    img_2: 'assets/images/logo_placeholder.png',
    alt: 'E-NEWSPAPER',
    language: `&l=${getBrowserLanguage()}`,
    mapping: defaultQueryMapper
  },
  {
    name: 'e-periodica',
    url: 'https://www.e-periodica.ch/digbib/dossearch?ssearchtext=',
    img: 'assets/images/logo_eperiodica.png',
    img_2: 'assets/images/logo_placeholder.png',
    alt: 'e-periodica',
    language: `&lang=${getBrowserLanguage()}`,
    mapping: defaultQueryMapper
  },
  {
    name: 'e-manuscripta',
    url: 'https://www.e-manuscripta.ch/search/quick?query=',
    img: 'assets/images/logo_emanuscripta.png',
    img_2: 'assets/images/logo_placeholder.png',
    alt: 'e-manuscripta',
    language: `&lang=${getBrowserLanguage()}`,
    mapping: defaultQueryMapper
  },
  {
    name: 'e-rara',
    url: 'https://www.e-rara.ch/search/quick?query=',
    img: 'assets/images/logo_emanuscripta.png',
    img_2: 'assets/images/logo_placeholder.png',
    alt: 'e-rara',
    mapping: defaultQueryMapper
  },
  {
    name: 'BSG',
    url: 'https://nb-bsg.primo.exlibrisgroup.com/nde/search?tab=LibraryCatalog&search_scope=MyInstitution&vid=41SNL_54_INST:bsg_nde&query=',
    img: 'assets/images/swiss.png',
    img_2: 'assets/images/logo_placeholder.png',
    alt: 'BSG',
    language: `&lang=${getBrowserLanguage()}`,
    mapping: defaultQueryMapper
  },
  {
    name: 'Posters',
    url: 'https://nb-posters.primo.exlibrisgroup.com/nde/search?tab=LibraryCatalog&search_scope=MyInstitution&vid=41SNL_53_INST:posters_nde&query=',
    img: 'assets/images/swiss.png',
    img_2: 'assets/images/logo_placeholder.png',
    alt: 'Posters',
    language: `&lang=${getBrowserLanguage()}`,
    mapping: defaultQueryMapper
  },
  {
    name: 'HelveticArchives',
    url: 'https://www.helveticarchives.ch/parametersuche.aspx?Volltext=',
    img: 'assets/images/swiss.png',
    img_2: 'assets/images/logo_placeholder.png',
    alt: 'HelveticArchives',
    mapping: defaultQueryMapper
  },
  {
    name: 'Google Scholar',
    url: 'https://scholar.google.com/scholar?q=',
    img: 'assets/images/logo-googlescholar.png',
    img_2: 'assets/images/logo_placeholder.png',
    alt: 'Google Scholar',
    mapping: defaultQueryMapper
  },
  {
    name: 'DNB',
    url: 'https://portal.dnb.de/opac.htm?method=simpleSearch&query=',
    img: 'assets/images/logo_dnb.png',
    img_2: 'assets/images/logo_placeholder.png',
    alt: 'Deutsche Nationalbibliothek',
    mapping: defaultQueryMapper
  },
  {
    name: 'BnF',
    url: 'https://catalogue.bnf.fr/rechercher.do?motRecherche=',
    img: 'assets/images/Logo_bnf.png',
    img_2: 'assets/images/logo_placeholder.png',
    alt: 'Bibliothèque nationale de France',
    mapping: defaultQueryMapper
  },
  {
    name: 'sonar',
    url: 'http://sonar.ch/global/search/documents?q=',
    img: 'assets/images/logo_rerodoc.png',
    img_2: 'assets/images/logo_placeholder.png',
    alt: 'sonar',
    language: `&ln=${getBrowserLanguage()}`,
    mapping: defaultQueryMapper
  }
];

export function getSearchTargetsForBuild(buildAssetBaseUrl: string): SearchTarget[] {
  const hiddenTargetsByBuild: Record<string, string[]> = {
    '-helveticat_nde': ['Helveticat'],
    '-bsg_nde': ['BSG'],
    '-helveticall_nde': ['BSG', 'Helveticat', 'Posters']
  };
  const hiddenTargets = Object.entries(hiddenTargetsByBuild)
    .find(([buildSuffix]) => buildAssetBaseUrl.endsWith(buildSuffix))?.[1] || [];

  return SEARCH_TARGETS.filter(target => !hiddenTargets.includes(target.name));
}
