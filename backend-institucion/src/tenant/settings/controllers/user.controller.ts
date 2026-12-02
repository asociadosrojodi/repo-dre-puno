import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { FormDataRequest } from 'nestjs-form-data';
import { Sequelize, Transaction } from 'sequelize';
import { UserProfileAvatarDto } from '../dto/user_profile_avatar.dto';
import { UserService } from '../services/user.service';
import { Request } from 'express';
import { UserDto } from '../dto/user.dto';
import { UpdateStatusDto } from '../dto/update_status.dto';
import { UpdatePasswordDto } from '../dto/update_password.dto';
import { AssignRolesDto } from '../dto/assign_roles.dto';
import { JwtAuthGuard } from '@/tenant/auth/guards/auth.guard';
import { InjectConnection } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Res } from '@/common/utils/response';
import { JwtPayload } from '@/tenant/auth/models/JwtPayload.model';
import { UserUpdateDto } from '../dto/user-update.dto';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('user')
@Controller('user')
export class UserController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly userService: UserService,
  ) {}

  @Get('findAll')
  async findAll(
    @Req() req: Request,
    @Query('page') page: string = '0',
    @Query('search') search?: string,
  ) {
    try {
      const currentUser = req.user as JwtPayload;
      const result = await this.userService.findAll(currentUser.id, Number(page), search);
      return Res.success({
        message: 'Usuarios recuperados exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('findOne/:id')
  async findOne(@Param('id') id: number) {
    try {
      const result = await this.userService.findOne(id);
      return Res.success({
        message: 'Usuario recuperado exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('findAllRoles')
  async findAllRoles() {
    try {
      const result = await this.userService.findAllRoles();
      return Res.success({
        message: 'Roles recuperados exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('getConfigRoles/:id')
  async getConfigRoles(@Param('id') id: number) {
    try {
      const result = await this.userService.getConfigRoles(id);
      return Res.success({
        message: 'Roles recuperados exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('create')
  async create(@Body() body: UserDto) {
    const t: Transaction = await this.sequelize.transaction();
    try {
      const result = await this.userService.create(body, t);
      await t.commit();
      return Res.success({
        message: 'Usuario creado exitosamente',
        data: result,
      });
    } catch (error) {
      await t.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('update/:id')
  async update(@Param('id') id: number, @Body() body: UserUpdateDto) {
    const t: Transaction = await this.sequelize.transaction();
    try {
      const result = await this.userService.update(id, body, t);
      await t.commit();
      return Res.success({
        message: 'Usuario actualizado exitosamente',
        data: result,
      });
    } catch (error) {
      await t.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('updateStatus/:id')
  async updateStatus(@Param('id') id: number, @Body() body: UpdateStatusDto) {
    const t: Transaction = await this.sequelize.transaction();
    try {
      const result = await this.userService.updateStatus(id, body, t);
      await t.commit();
      return Res.success({
        message: 'Estado actualizado exitosamente',
        data: result,
      });
    } catch (error) {
      await t.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('updatePassword/:id')
  async updatePassword(@Param('id') id: number, @Body() body: UpdatePasswordDto) {
    const t: Transaction = await this.sequelize.transaction();
    try {
      const result = await this.userService.updatePassword(id, body, t);
      await t.commit();
      return Res.success({
        message: 'Contraseña cambiada exitosamente',
        data: result,
      });
    } catch (error) {
      await t.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('setConfigRoles/:id')
  async setConfigRoles(@Param('id') id: number, @Body() body: AssignRolesDto) {
    const t: Transaction = await this.sequelize.transaction();
    try {
      const result = await this.userService.setConfigRoles(id, body, t);
      await t.commit();
      return Res.success({
        message: 'Roles asignados exitosamente',
        data: result,
      });
    } catch (error) {
      await t.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('delete/:id')
  async delete(@Req() req: Request, @Param('id') id: number, @Body() body: UpdatePasswordDto) {
    const t: Transaction = await this.sequelize.transaction();
    try {
      const currentUser = req.user as JwtPayload;
      const result = await this.userService.delete(id, currentUser.id, body.password, t);
      await t.commit();
      return Res.success({
        message: 'Usuario eliminado exitosamente',
        data: result,
      });
    } catch (error) {
      await t.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('updateAvatar/:id')
  @FormDataRequest()
  async updateAvatar(@Param('id') id: number, @Body() body: UserProfileAvatarDto) {
    const t: Transaction = await this.sequelize.transaction();
    try {
      const result = await this.userService.updateAvatar(id, body, t);
      await t.commit();
      return Res.success({
        message: 'Avatar guardado exitosamente',
        data: result,
      });
    } catch (error) {
      await t.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
