import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Transaction } from 'sequelize';
import { EditionEntity } from '../entities/edition.entity';
import { QuoteEntity } from '../entities/quote.entity';
import { EditionHelper } from '../helpers/edition.helper';
import { QuoteResponse } from '../responses/quote.response';
import { QuoteFormatService } from './quote_format.service';

@Injectable()
export class QuoteService {
  constructor(
    @InjectModel(QuoteEntity, ConnectionEnum.TENANT_CONNECTION)
    private _quoteEntity: typeof QuoteEntity,
    @InjectModel(EditionEntity, ConnectionEnum.TENANT_CONNECTION)
    private _editionEntity: typeof EditionEntity,
    private readonly quoteFormatService: QuoteFormatService,
    private readonly editionHelper: EditionHelper,
  ) { }

  async findAllByEdition(editionId: number) {
    const findQuotes = await this._quoteEntity.findAll({
      where: { editionId },
      include: [{ association: 'quote_format' }],
    });
    const quotes: QuoteResponse[] = findQuotes.map((i) => ({
      id: i.id,
      editionId: i.editionId,
      quote: i.quote,
      formatId: i.quote_format.id,
      format: i.quote_format.format,
    }));
    return quotes;
  }

  async create(editionId: number, transaction: Transaction) {
    const findEdition = await this.editionHelper.findOne({
      where: { id: editionId },
      include: [
        {
          association: 'author_edition',
          include: [{ association: 'author' }],
        },
        { association: 'dublin_core' },
      ],
      transaction
    });

    const dataQuote = {
      editionId,
      authors: findEdition.author_edition,
      date: findEdition.dublin_core.date,
      title: findEdition.dublin_core.title,
      numberEdition: findEdition.numberEdition,
      source: findEdition.dublin_core.source,
      editorial: findEdition.editorial,
      isbn: findEdition.isbn,
    };

    const findFormats = await this.quoteFormatService.findAll()

    const data = await Promise.all(findFormats.map(async (i) => ({
      editionId,
      formatId: i.id,
      quote: await this.generateQuote(i.format, dataQuote)
    })))

    await this._quoteEntity.destroy({
      where: { editionId },
      transaction
    })

    await this._quoteEntity.bulkCreate(data, { transaction })
  }

  async generateQuote(format: string, data: any) {
    let result: string

    switch (format) {
      case 'APA 7° ed.': {
        result = await this.generateApa(data)
        break;
      }
      case 'IEEE': {
        result = await this.generateIeee(data)
        break;
      }
      case 'MLA 8° ed.': {
        result = await this.generateMla(data)
        break;
      }
      case 'UNE-ISO 690': {
        result = await this.generateUne(data)
        break;
      }
      case 'Vancouver': {
        result = await this.generateVancouver(data)
        break;
      }
      case 'Chicago 17° ed.': {
        result = await this.generateChicago(data)
        break;
      }
      default: {
        result = 'Formato de cita no definido'
        break;
      }
    }

    return result
  }

  async generateApa(data: any) {
    const { authors, date, title, numberEdition, editorial } = data;
    const _authors = await this.formatAuthors(authors, '&');

    // Autores. (Fecha). Titulo. (# ed.). Editorial.
    let result: string = ''
    result += `${_authors}.`
    result += ` (${date}).`
    result += ` ${title}.`
    result += ` (${numberEdition} ed.).`
    result += editorial ? ` ${editorial}.` : ''

    return result
  }

  async generateIeee(data: any) {
    const { authors, date, title, numberEdition, editorial, source } = data;
    const _authors = await this.formatAuthors(authors, 'y');

    // Autores. Titulo, # ed. Lugar: Editorial, Fecha.
    let result: string = ''
    result += `${_authors}.`
    result += ` ${title},`
    result += ` ${numberEdition} ed.`
    result += source ? ` ${source}:` : ''
    result += editorial ? ` ${editorial},` : ''
    result += (date == 's.f.') ? ` ${date}` : ` ${date}.`

    return result
  }

  async generateMla(data: any) {
    const { authors, date, title, numberEdition, editorial } = data;
    const _authors = await this.formatAuthors(authors, 'y');

    // Autores. Titulo. # ed., Editorial, Fecha.
    let result: string = ''
    result += `${_authors}.`
    result += ` ${title}.`
    result += ` ${numberEdition} ed.,`
    result += editorial ? ` ${editorial},` : ''
    result += (date == 's.f.') ? ` ${date}` : ` ${date}.`

    return result
  }

  async generateUne(data: any) {
    const { authors, date, title, numberEdition, editorial, source, isbn } = data;
    const _authors = await this.formatAuthors(authors, 'y');

    // Autores. Titulo. (# ed.). Lugar de edición: editorial, fecha. ISBN.
    let result: string = ''
    result += `${_authors}.`
    result += ` ${title}.`
    result += ` (${numberEdition} ed.).`
    result += source ? ` ${source}:` : ''
    result += editorial ? ` ${editorial},` : ''
    result += (date == 's.f.') ? ` ${date}` : ` ${date}.`
    result += isbn ? ` ISBN: ${isbn}.` : ''

    return result
  }

  async generateVancouver(data: any) {
    const { authors, date, title, numberEdition, source, editorial } = data;
    const _authors = await this.formatAuthors(authors, 'y');

    // Autores. Titulo. # ed. Lugar: Editorial; Fecha.
    let result: string = ''
    result += `${_authors}.`
    result += ` ${title}.`
    result += ` ${numberEdition} ed.`
    result += source ? ` ${source}:` : ''
    result += editorial ? ` ${editorial};` : ''
    result += (date == 's.f.') ? ` ${date}` : ` ${date}.`

    return result
  }

  async generateChicago(data: any) {
    const { authors, date, title, source, editorial } = data;
    const _authors = await this.formatAuthors(authors, 'y');

    // Autores. Fecha. Titulo. Lugar: Editorial.
    let result: string = ''
    result += `${_authors}.`;
    result += (date == 's.f.') ? ` ${date}` : ` ${date}.`;
    result += ` ${title}.`;
    result += source ? ` ${source}:` : '';
    result += editorial ? ` ${editorial}.` : ''

    return result
  }

  async deleteByEdition(editionId: number, transaction: Transaction) {
    await this._quoteEntity.destroy({
      where: { editionId },
      transaction
    })
  }

  async generateAll(transaction: Transaction) {
    const editions = await this._editionEntity.findAll({
      attributes: ['id']
    })
    const editionIds = editions.map((edition) => edition.id)
    await this._quoteEntity.destroy({
      where: { editionId: { [Op.in]: editionIds.length != 0 ? editionIds : 0 } },
      transaction
    })

    await Promise.all(editionIds.map(async (id) => {
      await this.create(id, transaction)
    }))

    return editionIds.length
  }

  async formatAuthors(authors: any, separate: string) {

    if (authors.length > 4) {
      authors.splice(4);
    }

    let _authors = ''
    for (const [index, value] of authors.entries()) {

      const names = value.author.name.split(' ');
      const lastnames = value.author.lastname.split(' ');

      let author = '';
      const firstName = names[0].charAt(0).toUpperCase() + names[0].slice(1).toLowerCase();
      const secondName = names[1] ? ' ' + names[1].charAt(0).toUpperCase() + '.' : '';

      if (value.author.lastname === '') {
        author += firstName + secondName;
      } else {
        const firstLastname = lastnames[0].charAt(0).toUpperCase() + lastnames[0].slice(1).toLowerCase();
        const secondLastname = lastnames[1] ? ' ' + lastnames[1].charAt(0).toUpperCase() + '.' : '';
        author += firstLastname + secondLastname + ' ' + firstName + secondName;
      }

      if (index === authors.length - 1 && index > 0) {
        _authors += ` ${separate} `;
      } else if (index > 0) {
        _authors += ", ";
      }
      _authors += author;
    }

    if (_authors.charAt(_authors.length - 1) === '.') {
      _authors = _authors.slice(0, -1);
    }

    if (authors.length === 4) {
      _authors += ". et al";
    }

    return _authors;
  }
}
