export interface Module {
  id: number
  icon: string | null
  // color: string
  isModule: number
  name: string
  options: Option[]
}

export interface Option {
  id: number
  icon: string | null
  show: boolean
  moduleId: number | null
  name: string
  nameUrl: string
  optionId: number | null
  options?: Option[]
}

export interface Role {
  id: number
  alias: string
  level: string
  name: string
}

export interface User {
  id: number
  email: string
  name: string
  avatar: string | null
  career?: string
}

export interface Book {
  id: string
  photo: string
  stars: number
  title: string
  author: string
}

export interface NewBook {
  title: string
  categoriesId: number[]
  careersId: number[]
  edition: {
    numberEdition: number
    isbn: string
    editorial: string
    numberPages: number
    front: string
    authorsId: number[]
    quotes: {
      quote: string
      format: string
    }[]
    file: {
      filePdf: string
      isDownloadable: boolean
    }
    files_audio: [
      {
        fileAudio: string
      }
    ]
    dublin_core: {
      title: string
      keywords: string
      description: string
      source: string
      language: string
      relation: string
      coverage: string
      date: string
      resourceType: string
      format: string
      idResource: number
      creator: string
      editor: string
      collaborator: string
      rights: string
    }
  }
}

// export interface Settings {
//   applicationName: string
//   logo: string | null
//   favicon: string | null
// }



export enum ReaderModeTypeEnum {
  pdf = 'pdf',
  light = 'light',
  visor = 'visor',
  text = 'text'
}
