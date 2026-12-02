import { Request } from 'express';
export interface RequestCoreModel extends Request {
  institution: InstitutionRequest;
}

export interface InstitutionRequest {
  id: number;
  subdomain: string;
  origin: string;
  databaseName: string;
}