import { MultipleSelect } from '@/common/ire-forms/controllers/fields/multiple-select'
import { Form } from '@/common/ire-forms/controllers/form'
import { EditBookDTO, NewEditionDTO } from '@/modules/book/models'
import {
  AbstractSelect,
  FormBuilder,
  Layouts,
  Select,
} from '../../../common/ire-forms'
import {
  CareerDTO,
  AuthorDTO,
  CategoryDTO,
  GeneralFormDTO,
  ResumedBookDTO,
  EditionDTO,
  DublinFormDTO,
  SendBookDTO,
  ResultBookDTO,
  GeneralOption,
} from '../models'
import domain from '../domain'

export class QuoteForm {
  private quoteForm = FormBuilder.build({
    fields: {
      format: FormBuilder.select({
        label: 'Formato',
        options: [
          { value: 1, label: 'APA' },
          { value: 2, label: 'ISO' },
          { value: 3, label: 'VANCOUVER' },
        ],
      }),
      quote: FormBuilder.textInput({
        label: 'Cita',
      }),
    },
  })

  getForm() {
    return this.quoteForm
  }

  fillOptions(options: [{ label: string; value: string }]) {
    const fieldCategory = this.quoteForm.get('category') as Select
    fieldCategory.updateOptions({
      options: options,
    })
  }
}
export class GeneralForm {
  private _form: Form
  isValid: boolean = true

  constructor(params: {
    onAddCategory: { (): void }
    onAddAuthor: { (): void }
  }) {
    this._form = FormBuilder.build({
      fields: {
        a: FormBuilder.fieldset({
          layout: Layouts.autoGrid,
          fields: {
            isbn: FormBuilder.textInput({
              label: 'ISBN',
              buttons: {
                labelActions: [
                  FormBuilder.button({
                    label: 'Generar',
                    mode: 'text',
                    onClick: () => {
                      this._form.get('isbn')!.value = this.generateISBN()
                    },
                  }),
                ],
              },
              onValueChange: async (value) => {
                if (this._form && value) {
                  await this.validate(value)
                }
              },
              validators: [
                {
                  validationFn: (value) => {
                    return this.isValid
                  },
                  message: 'El ISBN ya existe',
                },
              ],
            }),
            edition: FormBuilder.numberInput({
              label: 'Edición',
            }),
            pages: FormBuilder.numberInput({
              label: '# páginas',
            }),
          },
        }),
        title: FormBuilder.textInput({
          label: 'Título',
        }),
        editorial: FormBuilder.textInput({
          label: 'Editorial',
        }),
        categoryId: {
          controlType: 'select',
          label: 'Categorias',
          options: [],
          // buttons: {
          //   labelActions: [
          //     FormBuilder.button({
          //       label: 'Agregar',
          //       mode: 'text',
          //       onClick: params.onAddCategory,
          //     }),
          //   ],
          // },
        },
        authorsId: {
          controlType: 'multipleSelect',
          label: 'Autores',
          options: [],
          buttons: {
            labelActions: [
              FormBuilder.button({
                label: 'Agregar',
                mode: 'text',
                onClick: params.onAddAuthor,
              }),
            ],
          },
        },
        careersId: {
          required: false,
          controlType: 'multipleSelect',
          label: 'Carreras',
          options: [],
        },
      },
    })
  }

  fillOptions(options: { label: string; value: string }[]) {
    const fieldCategory = this._form.get('category') as Select
    fieldCategory.updateOptions({
      options: options,
    })
  }

  get form() {
    return this._form
  }

  getData(
    careersId: CareerDTO[],
    authorsId: AuthorDTO[],
    categoriesId: CategoryDTO[]
  ): GeneralFormDTO {
    return {
      title: this._form.get('title')?.value,
      description: this._form.get('description')?.value,
      editorial: this._form.get('editorial')?.value,
      isbn: this._form.get('isbn')?.value,
      numberEdition: this._form.get('edition')?.value,
      date: this._form.get('date')?.value,
      numberPages: this._form.get('pages')?.value,
      categoriesId: [+this._form.get('category')?.value],
      careersId: careersId.map((value) => {
        return value.id!
      }),
      authorsId: authorsId.map((value) => {
        return value.id!
      }),
      // categoriesId: categoriesId.map((value) => {
      //   return value.id!
      // }),
    }
  }

  // getBookData(careersId: CareerDTO[], authorsId: CategoryDTO[]): BookDTO {
  //   console.log(careersId)
  //   return {
  //     title: this.generalDataForm.get('title')?.value,
  //     categoryId: 1,
  //     careersId: careersId.map((value) => {
  //       return value.id!
  //     }),
  //     edition: {
  //       numberEdition: this.generalDataForm.get('edition')?.value,
  //       isbn: this.generalDataForm.get('isbn')?.value,
  //       editorial: this.generalDataForm.get('editorial')?.value,
  //       numberPages: +this.generalDataForm.get('pages')?.value,
  //       front: 'Front',
  //       authorsId: authorsId.map((value) => {
  //         return value.id!
  //       }),
  //     },
  //   }
  // }

  getBookData(careersId: CareerDTO[], authorsId: CategoryDTO[]): SendBookDTO {
    return {
      title: this._form.get('title')?.value,
      categoryId: this._form.get('category')?.value,
      careersId: careersId?.map((value) => {
        return value.id!
      }),
      edition: {
        numberEdition: this._form.get('edition')?.value,
        isbn: this._form.get('isbn')?.value,
        editorial: this._form.get('editorial')?.value,
        numberPages: +this._form.get('pages')?.value,
        authorsId: authorsId.map((value) => {
          return value.id!
        }),
      },
    }
  }

  getBookData2(): SendBookDTO {
    return {
      title: this._form.get('title')?.value,
      categoryId: this._form.get('categoryId')!.value,
      careersId: (this._form.get('careersId')! as MultipleSelect<any>)
        .selectedValues,
      edition: {
        numberEdition: this._form.get('edition')?.value,
        isbn: this._form.get('isbn')?.value,
        editorial: this._form.get('editorial')?.value,
        numberPages: +this._form.get('pages')?.value,
        authorsId: (this._form.get('authorsId')! as MultipleSelect<any>)
          .selectedValues,
      },
    }
  }

  getOnlyBookData(): EditBookDTO {
    return {
      title: this._form.get('title')?.value,
      categoryId: this._form.get('categoryId')!.value,
      careersId: (this._form.get('careersId')! as MultipleSelect<any>)
        .selectedValues,
    }
  }

  getEditionData(): NewEditionDTO {
    return {
      numberEdition: this._form.get('edition')?.value,
      isbn: this._form.get('isbn')?.value,
      editorial: this._form.get('editorial')?.value,
      numberPages: +this._form.get('pages')?.value,
      authorsId: (this._form.get('authorsId')! as MultipleSelect<any>)
        .selectedValues,
    }
  }

  getResumedBookData(
    careersId: CareerDTO[],
    categoriesId: CategoryDTO[]
  ): ResumedBookDTO {
    return {
      title: this._form.get('title')?.value,
      careersId: careersId.map((value) => {
        return value.id!
      }),
      categoriesId: categoriesId.map((value) => {
        return value.id!
      }),
    }
  }

  // getEditionData(bookId: number, authorsId: AuthorDTO[]): EditionDTO {
  //   return {
  //     bookId: bookId,
  //     numberEdition: +this._form.get('edition')?.value,
  //     isbn: this._form.get('isbn')?.value,
  //     editorial: this._form.get('editorial')?.value,
  //     numberPages: +this._form.get('pages')?.value,
  //     front: 'Portada',
  //     authorsId: authorsId.map((value) => {
  //       return value.id!
  //     }),
  //   }
  // }

  generateISBN(): string {
    const randomNumber = Math.floor(Math.random() * Math.pow(10, 10))
    const isbn = randomNumber.toString().padStart(13, '0')
    return isbn
  }

  async validate(value: string) {
    await domain
      .validISBN(value)
      .then((response) => {
        const { data } = response
        this.isValid = !!data
      })
      .catch((error) => {
        console.error(error)
      })
  }
}
export class DublinForm {
  private dublinForm = FormBuilder.build({
    fields: {
      title: FormBuilder.textInput({
        label: 'Título',
        required: true,
      }),
      keyWords: FormBuilder.textInput({
        label: 'Materiales y palabras clave',
        required: false,
      }),
      description: FormBuilder.textArea({
        label: 'Descripción',
        required: true,
      }),
      // FormBuilder.fieldset({
      //   legend: 'Grupo A',
      //   fields: [],
      // }),
      b: FormBuilder.fieldset({
        layout: Layouts.autoGrid,
        fields: {
          source: FormBuilder.textInput({
            label: 'Fuente',
            required: true,
          }),
          language: FormBuilder.textInput({
            label: 'Idioma',
            required: true,
          }),
          resourceId: FormBuilder.numberInput({
            label: 'Identificador del recurso',
            required: false,
          }),
        },
      }),
      c: FormBuilder.fieldset({
        layout: Layouts.autoGrid,
        fields: {
          cover: FormBuilder.textInput({
            label: 'Cobertura',
            required: false,
          }),
          editor: FormBuilder.textInput({
            label: 'Editor',
            required: false,
          }),
          relation: FormBuilder.textInput({
            label: 'Relación',
            required: false,
          }),
        },
      }),

      d: FormBuilder.fieldset({
        layout: Layouts.autoGrid,
        fields: {
          creator: FormBuilder.textInput({
            label: 'Creador',
            required: false,
          }),
          collaborator: FormBuilder.textInput({
            label: 'Colaborador',
            required: false,
          }),
          rights: FormBuilder.textInput({
            label: 'Derechos',
            required: false,
          }),
        },
      }),

      e: FormBuilder.fieldset({
        layout: Layouts.autoGrid,
        fields: {
          // date: FormBuilder.numberInput({
          date: FormBuilder.numberInput({
            label: 'Año',
            required: true,
            validators: [
              {
                validationFn: (value) =>
                  value.toString().length == 4 || value.toString().length == 0,
                message: 'Ingrese un año correcto',
              },
            ],
          }),
          resourceType: FormBuilder.numberInput({
            label: 'Tipo de recurso',
            required: false,
          }),
          format: FormBuilder.textInput({
            label: 'Formato',
            required: false,
          }),
        },
      }),
    },
  })

  getForm() {
    return this.dublinForm
  }

  getDublinData(editionId: number): DublinFormDTO {
    return {
      editionId: editionId,
      title: this.dublinForm.get('title')?.value,
      keywords: this.dublinForm.get('keyWords')?.value,
      description: this.dublinForm.get('description')?.value,
      source: this.dublinForm.get('source')?.value,
      language: this.dublinForm.get('language')?.value,
      relation: this.dublinForm.get('relation')?.value,
      coverage: this.dublinForm.get('cover')?.value,
      date: isNaN(this.dublinForm.get('date')?.value)
        ? 's.f.'
        : this.dublinForm.get('date')?.value,
      resourceType: this.dublinForm.get('resourceType')?.value,
      format: this.dublinForm.get('format')?.value,
      idResource: +this.dublinForm.get('resourceId')?.value,
      creator: this.dublinForm.get('creator')?.value,
      editor: this.dublinForm.get('editor')?.value,
      collaborator: this.dublinForm.get('collaborator')?.value,
      rights: this.dublinForm.get('rights')?.value,
    }
  }

  setData(data: DublinFormDTO) {
    this.dublinForm.get('title')?.setValue(data.title)
    this.dublinForm.get('keyWords')?.setValue(data.keywords)
    this.dublinForm.get('description')?.setValue(data.description)
    this.dublinForm.get('source')?.setValue(data.source)
    this.dublinForm.get('language')?.setValue(data.language)
    this.dublinForm.get('relation')?.setValue(data.relation)
    this.dublinForm.get('cover')?.setValue(data.coverage)
    this.dublinForm.get('date')?.setValue(data.date)
    this.dublinForm.get('resourceType')?.setValue(data.resourceType ?? '')
    this.dublinForm.get('format')?.setValue(data.format)
    this.dublinForm.get('resourceId')?.setValue(data.resourceType ?? '')
    this.dublinForm.get('creator')?.setValue(data.creator)
    this.dublinForm.get('editor')?.setValue(data.editor)
    this.dublinForm.get('collaborator')?.setValue(data.collaborator)
    this.dublinForm.get('rights')?.setValue(data.rights)
  }
}

export class CategoryForm {
  private categoryForm = FormBuilder.build({
    fields: {
      category: FormBuilder.textInput({
        label: 'Ingrese una categoría',
      }),
    },
  })

  getForm() {
    return this.categoryForm
  }

  getData() {
    return this.categoryForm.get('category')?.value
  }

  clear() {
    return this.categoryForm.clean()
  }
}

export class CareerForm {
  private careerForm = FormBuilder.build({
    fields: {
      career: FormBuilder.textInput({
        label: 'Ingrese una carrera',
      }),
    },
  })

  getForm() {
    return this.careerForm
  }
}

export class AuthorForm {
  private authorForm = FormBuilder.build({
    fields: {
      lastname: FormBuilder.textInput({
        label: 'Ingrese apellidos',
      }),
      name: FormBuilder.textInput({
        label: 'Ingrese nombres',
      }),
    },
  })

  getForm() {
    return this.authorForm
  }

  getData() {
    return {
      name: this.authorForm.get('name')?.value.toString(),
      lastname: this.authorForm.get('lastname')?.value.toString(),
    }
  }

  clear() {
    return this.authorForm.clean()
  }
}
