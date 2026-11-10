export interface SearchLink {
  name: string;
  url: string;
  category?: 'library' | 'digital' | 'international';
}

export interface SearchLinkConfig {
  name: string;
  urlTemplate: string;
  category: 'library' | 'digital' | 'international';
}

// Translations for UI text
export const TRANSLATIONS: Record<string, {
  title: string;
  searchFor: string;
  noMatch: string;
  suggestionsTitle: string;
  suggestion1: string;
  suggestion2: string;
  alternativeTitle: string;
  copyButton: string;
  copiedFeedback: string;
  helpPageText: string;
  helpPageUrl: string;
  contactText: string;
  contactUrl: string;
}> = {
  en: {
    title: 'No results found',
    searchFor: 'Your search for',
    noMatch: 'did not match any resources.',
    suggestionsTitle: 'Suggestions:',
    suggestion1: 'Make sure all words are spelled correctly',
    suggestion2: 'Try different or more general keywords',
    alternativeTitle: 'Try searching in these resources:',
    copyButton: 'Copy',
    copiedFeedback: 'Copied!',
    helpPageText: 'See Hints on the Help page',
    helpPageUrl: 'https://nb-helveticat.primo.exlibrisgroup.com/discovery/custom/41SNL_51_INST-helveticat/html/hints-en.html',
    contactText: 'Question? Please contact our Research Services',
    contactUrl: 'https://www.nb.admin.ch/snl/en/home/dienstleistungen/beratung/recherchedienst.html'
  },
  de: {
    title: 'Keine Ergebnisse gefunden',
    searchFor: 'Ihre Suche nach',
    noMatch: 'ergab keine Treffer.',
    suggestionsTitle: 'Vorschläge:',
    suggestion1: 'Stellen Sie sicher, dass alle Wörter richtig geschrieben sind',
    suggestion2: 'Versuchen Sie andere oder allgemeinere Suchbegriffe',
    alternativeTitle: 'Versuchen Sie die Suche in diesen Ressourcen:',
    copyButton: 'Kopieren',
    copiedFeedback: 'Kopiert!',
    helpPageText: 'Siehe Suchtipps auf der Tipps Seite',
    helpPageUrl: 'https://nb-helveticat.primo.exlibrisgroup.com/discovery/custom/41SNL_51_INST-helveticat/html/hints-de.html',
    contactText: 'Fragen? Wenden Sie sich bitte an unseren Recherchedienst',
    contactUrl: 'https://www.nb.admin.ch/snl/de/home/dienstleistungen/beratung/recherchedienst.html'
  },
  fr: {
    title: 'Aucun résultat trouvé',
    searchFor: 'Votre recherche pour',
    noMatch: 'n\'a donné aucun résultat.',
    suggestionsTitle: 'Suggestions:',
    suggestion1: 'Vérifiez l\'orthographe de tous les mots',
    suggestion2: 'Essayez des mots-clés différents ou plus généraux',
    alternativeTitle: 'Essayez de rechercher dans ces ressources:',
    copyButton: 'Copier',
    copiedFeedback: 'Copié!',
    helpPageText: 'Voir les astuces sur la page d\'aide',
    helpPageUrl: 'https://nb-helveticat.primo.exlibrisgroup.com/discovery/custom/41SNL_51_INST-helveticat/html/hints-fr.html',
    contactText: 'Des questions? Veuillez contacter notre service de recherche',
    contactUrl: 'https://www.nb.admin.ch/snl/fr/home/dienstleistungen/beratung/recherchedienst.html'
  },
  it: {
    title: 'Nessun risultato trovato',
    searchFor: 'La tua ricerca per',
    noMatch: 'non ha prodotto alcun risultato.',
    suggestionsTitle: 'Suggerimenti:',
    suggestion1: 'Assicurati che tutte le parole siano scritte correttamente',
    suggestion2: 'Prova parole chiave diverse o più generali',
    alternativeTitle: 'Prova a cercare in queste risorse:',
    copyButton: 'Copia',
    copiedFeedback: 'Copiato!',
    helpPageText: 'Vedi i suggerimenti per la ricerca sulla pagina di aiuto',
    helpPageUrl: 'https://nb-helveticat.primo.exlibrisgroup.com/discovery/custom/41SNL_51_INST-helveticat/html/hints-it.html',
    contactText: 'Domande? Contatta il nostro Servizio ricerche',
    contactUrl: 'https://www.nb.admin.ch/snl/it/home/dienstleistungen/beratung/recherchedienst.html'
  }
};

// Get browser language (check URL param first, then navigator.languages)
export function getBrowserLanguage(): string {
  try {
    const supportedLanguages = ['en', 'de', 'fr', 'it'];
    
    // First check URL parameter lang=xx
    const urlParams = new URLSearchParams(window.location.search);
    const urlLang = urlParams.get('lang');
    if (urlLang && supportedLanguages.includes(urlLang.toLowerCase())) {
      return urlLang.toLowerCase();
    }
    
    // Then check navigator.languages
    const languages = navigator.languages || [navigator.language];
    for (const lang of languages) {
      const langCode = lang.substring(0, 2).toLowerCase();
      if (supportedLanguages.includes(langCode)) {
        return langCode;
      }
    }
    return 'en';
  } catch {
    return 'en';
  }
}

// Default query mapper for external search systems
export function defaultQueryMapper(term: string): string {
  return encodeURIComponent(term);
}

// Configuration for all external search systems
export const SEARCH_LINKS_CONFIG: SearchLinkConfig[] = [
  // Swiss Library Catalogs
  {
    name: 'HelveticAll',
    urlTemplate: 'https://www.helveticat.ch/discovery/search?search_scope=MyInstitution&vid=41SNL_51_INST:helveticall&query=any,contains,{term}',
    category: 'library'
  },
  {
    name: 'Swisscovery',
    urlTemplate: 'https://swisscovery.slsp.ch/discovery/search?tab=41SLSP_NETWORK&search_scope=DN_and_CI&vid=41SLSP_NETWORK:VU1_UNION&query=any,contains,{term}',
    category: 'library'
  },
  {
    name: 'RenouVaud',
    urlTemplate: 'https://renouvaud1.primo.exlibrisgroup.com/discovery/search?tab=Everything&search_scope=MyInst_and_CI&vid=41BCULAUSA_LIB:VU2&query=any,contains,{term}',
    category: 'library'
  },
  {
    name: 'Réseau romand',
    urlTemplate: 'https://bib.rero.ch/global/search/documents?q={term}',
    category: 'library'
  },
  {
    name: 'réroDoc',
    urlTemplate: 'http://doc.rero.ch/search?&sc=1&p={term}&ln=en',
    category: 'library'
  },
  {
    name: 'Sistema bibliotecario ticinese',
    urlTemplate: 'https://41sbt-aleph.hosted.exlibrisgroup.com/F/?func=find-b&find_code=WRD&x=0&y=0&request={term}',
    category: 'library'
  },
  
  // Swiss Digital Collections
  {
    name: 'swisscollections',
    urlTemplate: 'https://swisscollections.ch/Search/Results?lookfor={term}',
    category: 'digital'
  },
  {
    name: 'e-npa',
    urlTemplate: 'https://www.e-newspaperarchives.ch/?a=q&hs=1&r=1&results=1&txf=txIN&txq={term}',
    category: 'digital'
  },
  {
    name: 'e-manuscripta',
    urlTemplate: 'https://www.e-manuscripta.ch/search/quick?query={term}',
    category: 'digital'
  },
  {
    name: 'e-rara',
    urlTemplate: 'https://www.e-rara.ch/search/quick?query={term}',
    category: 'digital'
  },
  
  // International Databases
  {
    name: 'DNB',
    urlTemplate: 'https://portal.dnb.de/opac.htm?method=simpleSearch&query={term}',
    category: 'international'
  },
  {
    name: 'BnF',
    urlTemplate: 'https://catalogue.bnf.fr/rechercher.do?motRecherche={term}',
    category: 'international'
  },
  {
    name: 'WorldCat',
    urlTemplate: 'https://www.worldcat.org/search?qt=worldcat_org_all&q={term}',
    category: 'international'
  },
  {
    name: 'Google Scholar',
    urlTemplate: 'https://scholar.google.com/scholar?q={term}',
    category: 'international'
  }
];

// Build search links from configuration
export function buildSearchLinks(searchTerm: string): SearchLink[] {
  const encodedTerm = defaultQueryMapper(searchTerm);
  
  return SEARCH_LINKS_CONFIG.map(config => ({
    name: config.name,
    url: config.urlTemplate.replace('{term}', encodedTerm),
    category: config.category
  }));
}
