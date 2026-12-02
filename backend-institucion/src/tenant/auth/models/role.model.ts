import { RoleEntity } from '../entities/role.entity';

export interface Role {
  id: number;
  name: string;
  alias: string;
  level: number;
}
export class RoleModel {
  static map(role: RoleEntity): Role {
    return {
      id: role.id as number,
      name: role.name,
      alias: role.alias,
      level: role.level,
    };
  }
}
