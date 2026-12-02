import { Injectable } from '@nestjs/common';
import { InstitutionRequest } from '@/config/request.model';
import { EditionHelper } from '../helpers/edition.helper';

@Injectable()
export class ViewQuoteService {
  constructor(
    private readonly editionHelper: EditionHelper,
  ) { }

  async findAll(editionId: number, isAssignedString: string, institution: InstitutionRequest) {

    const isAssigned: boolean = (isAssignedString == 'true') ? true : false
    const { findEdition } = await this.editionHelper.validate(editionId, isAssigned, institution)

    const result = findEdition.quotes
    return result

  }

}
