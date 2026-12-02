import { tryDomainTask } from '@/common/domain/try'
import store from '@/common/store'
import {
  FrontBookDTO,
  FullBookDTOModel,
  NewEditionDTO,
  DublinFormDTO,
  BookEditionsDTO,
  FileDTO,
  EditBookDTO,
  FullBookDto,
  CompleteBook,
  BooksResponse,
} from './models'
import repository from './repository'
import { Environment, getStorageUrl } from '@/common/services/environment'
import { SelectDTO } from '../add-book/models'

class BookDomain {
  async getBooks(page: number) {
    // return tryDomainTask<FullBookDTOModel[]>(async () => {
    return tryDomainTask<FullBookDto[]>(async () => {
      const { data, message } = await repository.getBooks(page)

      const value = data.map((result) => {
        return {
          id: result.id,
          categoryId: result.categoryId,
          editionId: result.edition[0].id,
          title: result.title,
          front: getStorageUrl(result.edition[0].file?.front),
          author: {
            name: result.edition[0].author_edition[0].author.name,
            lastname: result.edition[0].author_edition[0].author.lastname,
          },
        }
      })

      return { message, data: value }
    })
  }

  async getBooks2(page: number, search?: string) {
    return tryDomainTask(() => repository.getBooks2(page, search))
  }

  async getBooks3(page: number, search?: string, career?: number) {
    return tryDomainTask(() => repository.getBooks3(page, search, career))
  }

  async getBooksAdmin(page: number, search?: string) {
    return tryDomainTask(() => repository.getBooks2(page, search))
  }

  async deleteBook(id: number) {
    return tryDomainTask(async () => {
      const result = await repository.deleteBook(id)
      return result
    })
  }

  async saveEdition(data: NewEditionDTO) {
    return tryDomainTask<NewEditionDTO>(async () => {
      const result = await repository.saveEdition(data)
      return result
    })
  }

  async saveDublin(data: DublinFormDTO) {
    return tryDomainTask<DublinFormDTO>(async () => {
      const result = await repository.saveDublin(data)
      return result
    })
  }

  async saveQuote(data: NewEditionDTO) {
    // return tryDomainTask<NewEditionDTO>(async () => {
    //   const result = await repository.saveEdition(data)
    //   return result
    // })
  }

  async saveFile(file: File, editionId: number) {
    return tryDomainTask<{ id: number; front: string }>(async () => {
      const result = await repository.saveFile(file, editionId)
      return result
    })
  }

  async updateFront(file: File, fileId: number) {
    return tryDomainTask(async () => {
      const result = await repository.updateFront(file, fileId)
      return result
    })
  }

  async getBookEditions(bookId: number) {
    return tryDomainTask<BookEditionsDTO>(async () => {
      const { data, message } = await repository.getBookEditions(bookId)
      data.editions.forEach((value) => {
        if (value.file != null) {
          value.file.front = Environment.getStorageUrl(value.file.front!)
        }
      })
      // data.edition.map((value) => {
      //   if (value.file != null) {
      //     value.file.front = Environment.getStorageUrl(value.file.front!)
      //   }
      // })
      return { data, message }
    })
  }

  async deleteEdition(editionId: number) {
    return tryDomainTask(async () => {
      const result = await repository.deleteEdition(editionId)
      return result
    })
  }

  async getEditionData(editionId: number) {
    return tryDomainTask<NewEditionDTO>(async () => {
      const result = await repository.getEditionData(editionId)
      return result
    })
  }

  async getDublinData(dublinId: number) {
    // return tryDomainTask<DublinFormDTO>(async () => {
    return tryDomainTask(async () => {
      const result = await repository.getDublinData(dublinId)
      return result
    })
  }

  async getFileData(editionId: number) {
    return tryDomainTask<FileDTO>(async () => {
      const result = await repository.getMultimediaData(editionId)
      return result
    })
  }

  async updateEdition(editionId: number, data: NewEditionDTO) {
    return tryDomainTask<NewEditionDTO>(async () => {
      const result = await repository.updateEdition(editionId, data)
      return result
    })
  }

  async updateDublin(dublinId: number, data: DublinFormDTO) {
    return tryDomainTask<DublinFormDTO>(async () => {
      const result = await repository.updateDublin(dublinId, data)
      return result
    })
  }

  async updatePdf(pdfId: number, file: File) {
    return tryDomainTask<{ id: number; front: string }>(async () => {
      const result = await repository.updatePdf(file, pdfId)
      return result
    })
  }

  async getCategory() {
    return tryDomainTask<{
      categories: {
        id: number
        name: string
      }[]
      careers: {
        id: number
        name: string
      }[]
    }>(async () => {
      // const { data, message } = await repository.getCategory()
      // const value = data.categories.map((value: any) => {
      //   return { label: value.name, value: value.id }
      // })
      // return { data: value, message }
      return await repository.getCategory()
    })
  }

  async updateBook(bookId: number, data: EditBookDTO) {
    return tryDomainTask<EditBookDTO>(async () => {
      const result = await repository.updateBook(bookId, data)
      return result
    })
  }

  async getSelectOptions() {
    return tryDomainTask<SelectDTO>(async () => {
      const result = await repository.getSelectOptions()
      return result
    })
  }

  async getSelectOptionsAdmin() {
    return tryDomainTask<SelectDTO>(async () => {
      const result = await repository.getSelectOptionsAdmin()
      return result
    })
  }

  async toggleDownloadable(id: number, state: boolean) {
    return tryDomainTask(async () => {
      const result = await repository.toggleDownloadable(id, state)
    })
  }

  async downloadFile(editionId: number) {
    let result: Blob | null = null;

    await tryDomainTask(async () => {
      const response = await repository.downloadFile(editionId);
      result = response.data as Blob;
    });

    if (!result) {
      throw new Error('No se pudo descargar el archivo');
    }

    return result;
  }
  
  async downloadFileAdmin(editionId: number) {
    return tryDomainTask(async () => {
      const result = await repository.downloadFileAdmin(editionId)
      return result
    })
  }

  async upload(body: any) {
    return tryDomainTask<{ id: number; name: string; front: string }>(
      async () => {
        const result = await repository.upload(body)
        return result
      }
    )
  }

  async validISBN(isbn: string) {
    return tryDomainTask(async () => {
      return await repository.validISBN(isbn)
    })
  }
}

export default new BookDomain()
