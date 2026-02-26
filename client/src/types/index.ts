export interface Signal {
  type: string;
  description: string;
  date: string;
}

export interface Company {
  _id: string;
  name: string;
  website: string;
  description: string;
  summary?: string;
  whatTheyDo?: string[];
  keywords?: string[];
  derivedSignals?: string[];
  sources?: { url: string; timestamp: string }[];
  logo?: string;
  sector: string;
  stage: string;
  location: string;
  fundingTotal?: string;
  thesisScore?: number;
  signals: Signal[];
  notes: string;
  isSaved: boolean;
  lists: string[];
  createdAt: string;
  updatedAt: string;
}

export interface List {
  _id: string;
  name: string;
  description: string;
  companies: Company[];
  createdAt: string;
}

export interface SavedSearch {
  _id: string;
  name: string;
  filters: {
    sector?: string;
    stage?: string;
    location?: string;
    search?: string;
  };
  createdAt: string;
}
