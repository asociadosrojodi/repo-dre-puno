import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Transaction } from 'sequelize';
import { ShortcutsEntity } from '../entities/shortcuts.entity';
import { ShortcutsDto } from '../dto/shortcuts.dto';

@Injectable()
export class ShortcutsService {
  constructor(
    @InjectModel(ShortcutsEntity, ConnectionEnum.TENANT_CONNECTION)
    private _shortcutsEntity: typeof ShortcutsEntity
  ) { }

  async getAll() {
    const shortcuts = await this._shortcutsEntity.findAll({
      attributes: ['id', 'name', 'url'],
      order: [['name', 'asc']],
    });

    const result: {shortcuts: ShortcutsDto[]} = {
      shortcuts
    };

    return result;
  }

  async create(body: ShortcutsDto, transaction: Transaction) {
    const { name, url } = body;
    if (name.trim() == '') {
      throw new Error(`Nombre del acceso directo invalido`);
    }
    if (url.trim() == '') {
      throw new Error(`Url del acceso directo invalido`);
    }
    
    // Validación adicional de URL - requiere protocolo http o https
    const urlPattern = /^https?:\/\/([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
    if (!urlPattern.test(url.trim())) {
      throw new Error(`La URL debe comenzar con http:// o https:// (ej: https://ejemplo.com)`);
    }
    
    const newCategory = await this._shortcutsEntity.create(
      { ...body },
      { transaction }
    );
    return newCategory as ShortcutsEntity;
  }

  async update(id: number, body: ShortcutsDto, transaction: Transaction) {
    const { name, url } = body;
    if (name.trim() == '') {
      throw new Error(`Nombre del acceso directo invalido`);
    }
    if (url.trim() == '') {
      throw new Error(`Url del acceso directo invalido`);
    }
    
    // Validación adicional de URL - requiere protocolo http o https
    const urlPattern = /^https?:\/\/([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
    if (!urlPattern.test(url.trim())) {
      throw new Error(`La URL debe comenzar con http:// o https:// (ej: https://ejemplo.com)`);
    }
    
    const row = await this._shortcutsEntity.findOne({
      where: { id }
    });
    await row.update(
      { ...body },
      { transaction }
    );
    return row as ShortcutsEntity;
  }

  async delete(id: number, transaction: Transaction) {
    const row = await this._shortcutsEntity.findOne({
      where: { id }
    });
    await row.destroy({ transaction });
    return row as ShortcutsEntity;
  }
}
