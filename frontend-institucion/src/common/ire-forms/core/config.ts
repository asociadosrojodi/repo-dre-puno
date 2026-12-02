import { CSSResult } from 'lit'
import { Themes } from '../ui/styles/themes'

export class FormConfig {
  static theme = Themes.mosaic

  static stylesheets: string[] = []

  static icons = ''

  static set(args: {
    theme?: CSSResult
    stylesheets?: string[]
    icons?: string
  }) {
    if (args.theme) {
      FormConfig.theme = args.theme
    }
    if (args.stylesheets) {
      FormConfig.stylesheets = args.stylesheets
    }
    if (args.icons) {
      FormConfig.icons = args.icons
    }
  }
}
