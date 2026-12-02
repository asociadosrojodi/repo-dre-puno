
export interface ModuleResponse {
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
  icon: string | null;
  options?: Array<OptionRecursiveModel>;
}
