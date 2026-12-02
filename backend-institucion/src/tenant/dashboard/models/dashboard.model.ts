export type Days = {
  [key: number]: number;
};

export type HomeDetailsRequest = {
  key: string;
  page: number;
  parameters?: {
    id: number;
    dbSource?: string;
  };
};

export type HomeDetailsResponse = {
  paginate: {
    page: number;
    pageSize: number;
    total: number;
  };
  headers: string[];
  body: {
    email?: string;
    institution?: string;
    lastVisits?: string;
    book?: string;
    category?: number;
  }[];
};

export type HomeMoreRequest = {
  key: string;
  page: number;
};

export type HomeMoreResponse = {
  paginate: {
    page: number;
    pageSize: number;
    total: number;
  };
  headers: string[];
  body: {
    num?: number;
    career?: string;
    books?: number;
  }[];
};

export type DownloadRequest = {
  key: string;
  parameters?: {
    id: number;
    dbSource?: string;
  };
};
