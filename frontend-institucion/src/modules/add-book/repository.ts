// import http from '../../common/http'
import http from '@/common/http'
import { NewBook } from '@/common/store/models'
import {
  AuthorDTO,
  CareerDTO,
  CategoryDTO,
  GeneralFormDTO,
  ResumedBookDTO,
  EditionDTO,
  DublinFormDTO,
  QuoteDTO,
  SelectDTO,
  SendBookDTO,
  ResultBookDTO,
  MultipleQuotesDTO,
  QuoteFormatDTO,
  SelectedQuoteDTO,
  QuotesDTO,
} from './models'

class AuthRepository {
  readonly defaultBaseUrl = '/book'
  readonly defaultBaseCategoryUrl = '/category'
  readonly defaultBaseCareerUrl = '/career'
  readonly defaultBaseAuthorUrl = '/author'
  readonly defaultBaseEditionUrl = '/edition'
  readonly defaultBaseDublinUrl = '/dublin_core'
  readonly defaultBaseQuoteUrl = '/quote_format'
  readonly defaultBaseSelectedQuoteUrl = '/quote'
  readonly defaultBasePdfUrl = '/file'

  addBook(data: SendBookDTO) {
    return http.post<ResultBookDTO>(this.defaultBaseUrl + '/create', data)
  }

  addCategory(data: CategoryDTO) {
    return http.post<CategoryDTO>(this.defaultBaseCategoryUrl + '/create', data)
  }

  addCategory2(data: string) {
    return http.post<CategoryDTO>(this.defaultBaseCategoryUrl + '/create', {
      name: data,
    })
  }

  getCategories() {
    return http.get<CategoryDTO[]>(this.defaultBaseCategoryUrl + '/findAll')
  }

  addCareer(data: CareerDTO) {
    return http.post<CareerDTO>(this.defaultBaseCareerUrl + '/create', data)
  }

  getCareers() {
    return http.get<CareerDTO[]>(this.defaultBaseCareerUrl + '/findAll')
  }

  addAuthor(data: AuthorDTO) {
    return http.post<AuthorDTO>(this.defaultBaseAuthorUrl + '/create', data)
  }

  getAuthors() {
    return http.get<AuthorDTO[]>(this.defaultBaseAuthorUrl + '/findAll')
  }

  // sendGeneralForm(data: GeneralFormDTO) {
  //   return http.post<GeneralFormDTO>(this.defaultBaseUrl + '/create', data)
  // }

  // add new book, only te principal data {title: string, catagoriesId: number[] and careersId: number[]}
  addNewBook(data: ResumedBookDTO) {
    return http.post<ResumedBookDTO>(this.defaultBaseUrl + '/create', data)
  }

  validISBN(isbn: string) {
    const url = this.defaultBaseEditionUrl + '/valid-isbn/' + isbn
    return http.get(url)
  }

  // add the rest of the data of the book for the general form (edition)
  //{ bookId: number, numberEditio": number, isbn: string, editorial: string, numberPages: number, front: string, "authorsId": number1 }
  addEdition(data: EditionDTO) {
    return http.post<EditionDTO>(this.defaultBaseEditionUrl + '/create', data)
  }

  addDublinCore(data: DublinFormDTO) {
    return http.post<DublinFormDTO>(this.defaultBaseDublinUrl + '/create', data)
  }

  updateDublin(dublinId: number, data: DublinFormDTO) {
    console.log('Aqui esta la data', data)
    const myData = {
      title: data.title,
      keywords: data.keywords,
      description: data.description,
      source: data.source,
      language: data.language,
      relation: data.relation,
      coverage: data.coverage,
      date: data.date,
      resourceType: data.resourceType,
      format: data.format,
      idResource: +data.resourceType,
      creator: data.creator,
      editor: data.editor,
      collaborator: data.collaborator,
      rights: data.rights,
    }
    return http.put<DublinFormDTO>(
      this.defaultBaseDublinUrl + '/update/' + dublinId,
      myData
    )
  }

  // addQuotes(data: MultipleQuotesDTO) {
  //   return http.post<QuoteDTO[]>(this.defaultBaseQuoteUrl + '/create', data)
  // }

  getSelectOptions() {
    return http.get<SelectDTO>(this.defaultBaseUrl + '/findallcca')
  }

  addPdf(file: File, editionId: number) {
    return http.putForm(this.defaultBasePdfUrl + '/create/' + editionId, {
      file,
    })
  }

  getQuotesFormat() {
    return http.get<QuoteFormatDTO[]>(this.defaultBaseQuoteUrl + '/findall')
  }

  getGeneratedQuotes(editionId: number) {
    return http.get<SelectedQuoteDTO[]>(
      this.defaultBaseSelectedQuoteUrl + '/findallbyedition/' + editionId
    )
  }

  deleteGeneratedQuote(quoteId: number) {
    return http.delete(this.defaultBaseSelectedQuoteUrl + '/delete/' + quoteId)
  }

  sendQuotesId(quotesId: QuotesDTO) {
    return http.post<SelectedQuoteDTO[]>(
      this.defaultBaseSelectedQuoteUrl + '/create',
      quotesId
    )
  }
}

export default new AuthRepository()
