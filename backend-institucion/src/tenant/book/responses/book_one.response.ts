import { EditionResponse } from "./edition.response";

export interface BookOneResponse {
  id?: number;
  title: string;
  categoryId: number;
  isBought: boolean,
  isPrintable: boolean,
  careers: {
    id: number;
    name: string;
  }[];
  editions: EditionResponse[];
}

