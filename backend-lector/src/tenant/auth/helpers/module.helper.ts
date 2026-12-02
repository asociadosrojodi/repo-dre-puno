import { ModuleResponse } from '../models/module.model';

export class ModuleHelper {
  static list = (links): Array<ModuleResponse> => {

    const addLinks = links.map((e, index) => ({
      id: 5 + index,
      name: e.name,
      nameUrl: e.url,
      moduleId: 1,
      optionId: null,
      show: true,
      icon: 'bi-link-45deg'
    }));

    const baseModule = [{
      id: 1,
      name: 'Estudiante',
      icon: '',
      isModule: true,
      options: [
        {
          id: 1,
          name: 'Inicio',
          nameUrl: 'Home',
          moduleId: 1,
          optionId: null,
          show: true,
          icon: 'bi-house-fill'
        },
        {
          id: 2,
          name: 'Buscar',
          nameUrl: 'Library',
          moduleId: 1,
          optionId: null,
          show: true,
          icon: 'bi-search'
        },
        {
          id: 3,
          name: 'Mi Biblioteca',
          nameUrl: 'MyLibrary',
          moduleId: 1,
          optionId: null,
          show: true,
          icon: 'bi-book'
        },
        {
            id:4,
            name :'Lector',
            nameUrl : 'BookReader',
            moduleId:1,
            optionId:null,
            show:false,
            icon: null
        }
      ],
    }];

    baseModule[0].options = baseModule[0].options.concat(addLinks);

    return baseModule;
  };
}
