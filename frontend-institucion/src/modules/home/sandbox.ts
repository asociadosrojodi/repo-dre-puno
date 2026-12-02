import { Flatten } from '../../common/ire-forms/core/flatten'

/// Implementations
class FieldImpl {}
class FieldXImpl extends FieldImpl {}
class FieldYImpl extends FieldImpl {}

/// Implementations map
class FieldImplMap {
  'x': FieldXImpl
  'y': FieldYImpl
}

type FieldsObj = {
  [key: string]: FieldArgs | FieldSetArgs
}

type FieldArgs = {
  type: keyof FieldImplMap
}

type FieldSetArgs = {
  fields: FieldsObj
}

type GetInstancesMap<
  T extends {
    [key: string]: FieldArgs
  }
> = {
  [K in keyof T]: FieldImplMap[T[K]['type']]
}

const buildForm = <T extends FieldSetArgs>(
  args: T
): GetInstancesMap<Flatten<T, FieldArgs>> => {
  return 0 as any
}

const auxForm = buildForm({
  fields: {
    field1: {
      type: 'x',
      name: '',
      label: '',
      banana: '',
    },
    field2: {
      type: 'y',
      name: '',
      label: '',
      apple: '',
    },
    fieldset1: {
      fields: {
        field3: {
          type: 'x',
          name: '',
          label: '',
          banana: '',
        },
        field4: {
          type: 'y',
          name: '',
          label: '',
          apple: '',
        },
        fieldset5: {
          fields: {
            field5: {
              type: 'x',
              name: '',
              label: '',
              banana: '',
            },
            field6: {
              type: 'y',
              name: '',
              label: '',
              apple: '',
            },
          },
        },
      },
    },
  },
})
auxForm.field1
auxForm.field2
auxForm.field3
auxForm.field4
// auxForm.field5
