import { MultipleSelect } from '@/common/ire-forms/controllers/fields/multiple-select'
import { Form } from '@/common/ire-forms/controllers/form'
import { Layouts, LayoutStyles } from '@/common/ire-forms/ui/styles/layouts'
import { AbstractSelect, FormBuilder, Select } from '../../common/ire-forms'
import { DublinFormDTO, EditBookDTO, NewEditionDTO } from './models'
import domain from './domain'

export class EditionForm {
  private _form: Form
  isValid: boolean = true

  constructor(params: { onAddAuthor: { (): void } }) {
    this._form = FormBuilder.build({
      fields: {
        a: FormBuilder.fieldset({
          layout: Layouts.autoGrid,
          fields: {
            numberEdition: FormBuilder.numberInput({
              label: 'Numero de edición',
            }),
            isbn: FormBuilder.textInput({
              label: 'ISBN',
              buttons: {
                labelActions: [
                  FormBuilder.button({
                    label: 'Generar',
                    mode: 'text',
                    onClick: async () => {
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
            numberPages: FormBuilder.numberInput({
              label: 'Numero de páginas',
            }),
          },
        }),
        editorial: FormBuilder.textInput({
          label: 'Editorial',
        }),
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
      },
    })
  }

  get form() {
    return this._form
  }

  fillOptions(options: { label: string; value: string }[]) {
    const fieldCategory = this._form.get('category') as Select
    fieldCategory.updateOptions({
      options: options,
    })
  }

  getData(bookId: number): NewEditionDTO {
    return {
      bookId: bookId,
      numberEdition: +this.getForm().get('numberEdition')?.value,
      isbn: this.getForm().get('isbn')?.value,
      editorial: this.getForm().get('editorial')?.value,
      numberPages: +this.getForm().get('numberPages')?.value,
      authorsId: (this._form.get('authorsId')! as MultipleSelect<any>)
        .selectedValues,
    }
  }

  setData(data: NewEditionDTO) {
    this.getForm().get('numberEdition')?.setValue(+data.numberEdition)
    this.getForm().get('isbn')?.setValue(data.isbn)
    this.getForm().get('editorial')?.setValue(data.editorial)
    this.getForm().get('numberPages')?.setValue(+data.numberPages)
  }

  getForm() {
    return this._form
  }

  clear() {
    this._form.clean()
  }

  generateISBN() {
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
      a: FormBuilder.fieldset({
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
          a: FormBuilder.fieldset({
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
          b: FormBuilder.fieldset({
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

          c: FormBuilder.fieldset({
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

          d: FormBuilder.fieldset({
            layout: Layouts.autoGrid,
            fields: {
              date: FormBuilder.numberInput({
                label: 'Fecha',
                required: false,
                validators: [
                  {
                    validationFn: (value) =>
                      value.toString().length == 4 ||
                      value.toString().length == 0,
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
      }),
    },
  })

  getData(editionId: number): DublinFormDTO {
    return {
      editionId: editionId,
      title: this.dublinForm.get('title')?.value,
      keywords: this.dublinForm.get('keyWords')?.value,
      description: this.dublinForm.get('description')?.value,
      source: this.dublinForm.get('source')?.value,
      language: this.dublinForm.get('language')?.value,
      relation: this.dublinForm.get('relation')?.value,
      coverage: this.dublinForm.get('cover')?.value,
      date:
        this.dublinForm.get('date')?.value.length != 0
          ? this.dublinForm.get('date')?.value
          : 's.f.',
      resourceType: this.dublinForm.get('resourceType')?.value,
      format: this.dublinForm.get('format')?.value,
      idResource: this.dublinForm.get('resourceId')?.value,
      creator: this.dublinForm.get('creator')?.value,
      editor: this.dublinForm.get('editor')?.value,
      collaborator: this.dublinForm.get('collaborator')?.value,
      rights: this.dublinForm.get('rights')?.value,
    }
  }

  getData2(): DublinFormDTO {
    return {
      title: this.dublinForm.get('title')?.value,
      keywords: this.dublinForm.get('keyWords')?.value,
      description: this.dublinForm.get('description')?.value,
      source: this.dublinForm.get('source')?.value,
      language: this.dublinForm.get('language')?.value,
      relation: this.dublinForm.get('relation')?.value,
      coverage: this.dublinForm.get('cover')?.value,
      date:
        this.dublinForm.get('date')?.value.length != 0
          ? this.dublinForm.get('date')?.value
          : 's.f.',
      resourceType: this.dublinForm.get('resourceType')?.value,
      format: this.dublinForm.get('format')?.value,
      idResource: this.dublinForm.get('resourceId')?.value,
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
    this.dublinForm.get('resourceType')?.setValue(data.resourceType)
    this.dublinForm.get('format')?.setValue(data.format)
    this.dublinForm.get('resourceId')?.setValue(data.resourceType)
    this.dublinForm.get('creator')?.setValue(data.creator)
    this.dublinForm.get('editor')?.setValue(data.editor)
    this.dublinForm.get('collaborator')?.setValue(data.collaborator)
    this.dublinForm.get('rights')?.setValue(data.rights)
  }

  getForm() {
    return this.dublinForm
  }
}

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
}

export class BookForm {
  private _form: Form

  constructor() {
    this._form = FormBuilder.build({
      fields: {
        title: FormBuilder.textInput({
          label: 'Título',
        }),
        category: FormBuilder.select({
          label: 'Categoría',
          options: [],
        }),
        careersId: {
          required: false,
          controlType: 'multipleSelect',
          label: 'Carreras',
          options: [],
        },
      },
    })
  }

  get form() {
    return this._form
  }

  fillCategories(options: { label: string; value: number }[]) {
    const fieldCategory = this._form.get('category') as Select
    fieldCategory.updateOptions({
      options: options,
    })
  }

  fillCareers(
    options: { textValue: string; value: number; selected: boolean }[]
  ) {
    const authorsIdField = this._form.get('careersId') as MultipleSelect<any>
    authorsIdField.updateOptions(options)
  }

  fillFields(title: string, categoryId: number) {
    this._form.get('title')?.setValue(title)
    const fieldCategory = this._form.get('category') as Select
    fieldCategory.setValue(categoryId)
  }

  getForm() {
    return this._form
  }

  getData(): EditBookDTO {
    return {
      title: this._form.get('title')?.value,
      categoryId: this._form.get('category')?.value,
      careersId: (this._form.get('careersId')! as MultipleSelect<any>)
        .selectedValues,
    }
  }
}
