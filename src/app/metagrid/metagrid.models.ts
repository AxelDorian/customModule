// Consolidated Metagrid data contracts

export interface ApiResults {
  meta: { total: number };
  concordances: Array<{
    id: string;
    name: string;
    uri: string;
    resources: Array<{
      link: { uri: string };
      metadata: {
        first_name: string;
        last_name: string;
        birth_date?: string;
        death_date?: string;
      };
      provider: { slug: string };
    }>;
  }>;
}

export interface Person {
  id: string;
  name: string;
  uri: string;
  resources: Resource[];
}

export interface Resource {
  link: { uri: string };
  metadata: { first_name: string; last_name: string; birth_date?: string; death_date?: string };
  provider: Provider;
}

export interface Provider {
  slug: string;
  label: string;
}

// Providers API models
export interface ProvidersApiResponse {
  meta: {
    total: number;
    start: number;
    limit: number;
    uri: string;
  };
  providers: ProviderDetail[];
}

export interface ProviderDetail {
  id: number;
  slug: string;
  provider_details: ProviderTranslation[];
}

export interface ProviderTranslation {
  name: string;
  short_description: string;
  long_description: string;
  lang: 'de' | 'fr' | 'it' | 'en';
  fallback: boolean;
}

// Primo record structure
export type Doc = {
  pnx: {
    display: {
      title: string[];
      lds50: string[];
    };
    addata: {
      doi: string[];
    };
  };
};
