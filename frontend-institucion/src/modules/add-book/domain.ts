import { tryDomainTask } from '@/common/domain/try'
import store from '@/common/store'
import repository from './repository'
import {
  CategoryDTO,
  GeneralFormDTO,
  CareerDTO,
  AuthorDTO,
  EditionDTO,
  ResumedBookDTO,
  DublinFormDTO,
  QuoteDTO,
  SelectDTO,
  SendBookDTO,
  ResultBookDTO,
  MultipleQuotesDTO,
  QuoteFormatDTO,
  SelectedQuoteDTO,
  QuotesDTO,
  SelectDTOTransformed,
  GeneralOption,
} from './models'
import { QuoteForm } from './forms/forms'

class AddBookDomain {
  async createBook(book: SendBookDTO) {
    return tryDomainTask<ResultBookDTO>(async () => {
      // Request login
      const result = await repository.addBook(book)

      return result
    })
  }

  async addCategory2(name: string) {
    return tryDomainTask<GeneralOption>(async () => {
      const { data, message } = await repository.addCategory2(name)
      const value = {
        label: data.name,
        value: data.id!,
      }
      return { data: value, message: message }
    })
  }

  async addCategory(name: CategoryDTO) {
    return tryDomainTask<CategoryDTO>(async () => {
      const result = await repository.addCategory(name)

      return result
    })
  }

  async getCategories() {
    return tryDomainTask<CategoryDTO[]>(async () => {
      const result = await repository.getCategories()
      return result
    })
  }

  async addCareer(name: CareerDTO) {
    return tryDomainTask<CareerDTO>(async () => {
      const result = await repository.addCareer(name)

      return result
    })
  }

  async getCareers() {
    return tryDomainTask<CareerDTO[]>(async () => {
      const result = await repository.getCareers()
      return result
    })
  }

  async addAuthor(name: AuthorDTO) {
    return tryDomainTask<AuthorDTO>(async () => {
      const result = await repository.addAuthor(name)

      return result
    })
  }

  async getAuthors() {
    return tryDomainTask<AuthorDTO[]>(async () => {
      const result = await repository.getAuthors()
      return result
    })
  }

  async validISBN(isbn: string) {
    return tryDomainTask(async () => {
      return await repository.validISBN(isbn)
    })
  }

  // async sendGeneralForm(generlForm: GeneralFormDTO) {
  //   return tryDomainTask<GeneralFormDTO>(async () => {
  //     const result = await repository.sendGeneralForm(generlForm)

  //     return result
  //   })
  // }

  // async createBook(resumedBook: ResumedBookDTO) {
  //   return tryDomainTask<ResumedBookDTO>(async () => {
  //     const result = await repository.addNewBook(resumedBook)

  //     return result
  //   })
  // }

  async createEdition(editionBook: EditionDTO) {
    return tryDomainTask<EditionDTO>(async () => {
      const result = await repository.addEdition(editionBook)

      return result
    })
  }

  async createDublin(dublinCore: DublinFormDTO) {
    return tryDomainTask<DublinFormDTO>(() =>
      repository.addDublinCore(dublinCore)
    )
  }

  async updateDublin(dublinId: number, data: DublinFormDTO) {
    return tryDomainTask<DublinFormDTO>(async () => {
      const result = await repository.updateDublin(dublinId, data)
      return result
    })
  }

  // async createQuotes(quotes: MultipleQuotesDTO) {
  //   return tryDomainTask<QuoteDTO[]>(async () => {
  //     const result = await repository.addQuotes(quotes)

  //     return result
  //   })
  // }

  async getSelectOptions() {
    return tryDomainTask<SelectDTO>(async () => {
      const result = await repository.getSelectOptions()
      return result
    })
  }

  async getSelectOptions2() {
    return tryDomainTask<SelectDTOTransformed>(async () => {
      const { data, message } = await repository.getSelectOptions()
      console.log(data)
      const value = {
        categories: data.categories.map((category) => {
          return { value: category.id, label: category.name }
        }),
        careers: data.careers.map((career) => {
          return { value: career.id, label: career.name }
        }),
        authors: data.authors.map((author) => {
          return {
            value: author.id,
            label: `${author.lastname}, ${author.name}`,
          }
        }),
      }
      return { data: value, message: message }
    })
  }

  async addPdf(file: File, editionId: number) {
    return tryDomainTask(async () => {
      const result = await repository.addPdf(file, editionId)
      return result
    })
  }

  async getQuotesFormat() {
    return tryDomainTask<QuoteFormatDTO[]>(async () => {
      const result = await repository.getQuotesFormat()
      return result
    })
  }

  async getGeneratedQuotes(editionId: number) {
    return tryDomainTask<SelectedQuoteDTO[]>(async () => {
      const result = await repository.getGeneratedQuotes(editionId)
      return result
    })
  }

  async deleteGeneratedQuote(quoteId: number) {
    return tryDomainTask(async () => {
      const result = await repository.deleteGeneratedQuote(quoteId)
      return result
    })
  }

  async sendQuotesId(quotesId: QuotesDTO) {
    return tryDomainTask<SelectedQuoteDTO[]>(async () => {
      const result = await repository.sendQuotesId(quotesId)
      return result
    })
  }
}

export default new AddBookDomain()
