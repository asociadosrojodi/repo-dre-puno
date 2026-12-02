import { StorageService } from '@/common/services/storage.service';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { StudentEntity } from '@/tenant/auth/entities/student.entity';
import { PersonEntity } from '@/tenant/shared/entities/person.entity';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { MemoryStoredFile } from 'nestjs-form-data';
import { UserInfoUpdateDto } from '../dto/user-info-update.dto';
import { UpdatePasswordDto } from '../dto/user-password.dto';
import { UserInfoResponse } from '../models/user-info.response';
import { hash, compare } from 'bcrypt';
import { InstitutionRequest } from '@/config/request.model';

@Injectable()
export class ProfileService {
  constructor(
    @InjectModel(StudentEntity, ConnectionEnum.TENANT_CONNECTION)
    private studentEntity: typeof StudentEntity,
    @InjectModel(PersonEntity, ConnectionEnum.TENANT_CONNECTION)
    private personEnity: typeof PersonEntity,
    private _storageService: StorageService,
  ) {}

  async #getCurrentStudent(userId: number) {
    return await this.studentEntity.findOne({
      where: { id: userId },
    });
  }

  async #getCurrentStudentPerson(id: number) {
    return await this.personEnity.findOne({
      where: { id },
    });
  }
  async getShowPdfReader(databaseName: string): Promise<boolean> {
    const showPdfReader= `
    SELECT value from ${databaseName}.system_configuration where ${databaseName}.system_configuration.key = 'showPdfReader';
    `
    const result = await this.studentEntity.sequelize.query(showPdfReader);
    return result[0][0]['value']=='true'? true : false;
  }

  async getUserInfo(userId: number): Promise<UserInfoResponse> {
    const user = await this.#getCurrentStudent(userId);
    const person = await this.#getCurrentStudentPerson(user.personId);
    return {
      name: person.name,
      lastname: person.lastName,
      email: user.email,
      profileAvatar: user.avatar,
      profilePhone: person.phone,
    };
  }

  async updateUserInfo(userId: number, data: UserInfoUpdateDto, institution : InstitutionRequest): Promise<UserInfoResponse> {

    const user = await this.#getCurrentStudent(userId);
    
    user.email = data.email;
    user.save();

    const person = await this.#getCurrentStudentPerson(user.personId);
    person.name = data.name;
    (person.lastName = data.lastname), (person.phone = data.profilePhone);
    person.save();

    return {
      name: person.name,
      lastname: person.lastName,
      email: user.email,
      profilePhone: person.phone,
      profileAvatar: user.avatar,
    };
  }

  async updateUserProfilePhoto(userId: number, file: MemoryStoredFile): Promise<string> {
    const student = await this.#getCurrentStudent(userId);
    await this._storageService.delete(student.avatar);
    const relativePath = await this._storageService.saveFile(
      'students',
      file.buffer,
      file.originalName,
      file.extension,
    );
    student.avatar = relativePath;
    student.save();
    return relativePath;
  }
  validate(data:string):string{
    if(data.length<8){
      return 'La contraseña debe tener al menos 8 caracteres';
    }
    const specialCharactersRegex = /[!@#$%^&*(),.?":{}|<>]/;
    const lowercaseRegex = /[a-z]/;
    const uppercaseRegex = /[A-Z]/;

    if (!specialCharactersRegex.test(data)||!lowercaseRegex.test(data)||!uppercaseRegex.test(data)) {
      return 'La contraseña debe contener al menos un carácter especial, una letra minúscula y una letra mayúscula';
    }

    return 'correcto';
  }
  async updatePassword(
    id: number,
    data: UpdatePasswordDto,
    institution: InstitutionRequest,
  ): Promise<string> {
    const user = await this.studentEntity.findByPk(id);

    const areEquals = await compare(data.currentPassword, user.password);

    if (!areEquals) {
      // throw new Error('La contraseña actual es incorrecta');
      return 'La contraseña actual es incorrecta';
    }
    if(this.validate(data.newPassword)!='correcto'){
      return this.validate(data.newPassword);
    }

    const newPassword = await hash(data.newPassword, 12);
    await user.update({ password: newPassword });
    return 'correcto';
  }
}
