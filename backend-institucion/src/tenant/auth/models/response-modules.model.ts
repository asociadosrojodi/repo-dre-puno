export interface ResponseModule {
  id: number;
  name: string;
  icon: string;
  isModule: boolean;
  options: Array<OptionRecursiveModel>;
}

export interface OptionRecursiveModel {
  id: number;
  name: string;
  nameUrl: string;
  moduleId: number;
  optionId: number;
  show: boolean;
  options?: Array<OptionRecursiveModel>;
}
