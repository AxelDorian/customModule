/* export type Persons = {
  name: string;

  resources: {
    link: {
      uri: string;
    };
    metadata: {
      first_name: string;
      last_name: string;
    };
    provider: {
      slug: string;
    };
  }[];
}[];

export type ApiResults = {
  results: {
    provider: string;
    resp: {
    concordances: Persons;
    };
  }[];
}; */

// persons.model.ts

export interface ApiResults {
  meta: {
    total: number;
  };
  // Assuming that concordances is an array of objects containing the person data
  concordances: Array<{
    id: string;
    name: string;
    uri: string;
    resources: Array<{
      link: { uri: string };
      metadata: { first_name: string; last_name: string };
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
  provider: Provider; // Ensure this matches the actual structure
}

export interface Provider {
  slug: string;
  label: string;
}


