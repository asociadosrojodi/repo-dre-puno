import {
  Controller,
  Get,
  Post,
  NotFoundException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  Body,
  Param,
  Put,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common/decorators';
import { JwtAuthGuard } from 'src/tenant/auth/guards/auth.guard';
import { InjectConnection } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Sequelize } from 'sequelize-typescript';
import { StudentService } from '../services/student.service';
import { Res } from '@/common/utils/response';
import { StudentFilterDto } from '../dto/filter.dto';
import { Transaction } from 'sequelize';
import { StudentDto } from '../dto/student.dto';
import { UpdateStatusDto } from '../dto/update-status.dto';
import { UpdatePasswordDto } from '../dto/update-password.dto';
import { FileInterceptor } from '@nestjs/platform-express/multer';
import { Response } from '@nestjs/common/decorators';
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('student')
@Controller('student')
export class StudentController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly studentService: StudentService,
  ) {}

  @Post('list-all')
  async listAll(@Body() body: StudentFilterDto) {
    const res = await this.studentService.listAll(body);
    return Res.data(res);
  }

  @Get('findOne/:id')
  async findOne(@Param('id') id: number) {
    const res = await this.studentService.findOne(id);
    return Res.data(res);
  }

  @Post('create')
  async create(@Body() body: StudentDto) {
    const t: Transaction = await this.sequelize.transaction();
    try {
      const studentCreated = await this.studentService.create(body, t);
      await t.commit();
      const mapStudent = await this.studentService.findOne(studentCreated.id);
      return Res.success({
        message: 'Estudiante creado exitosamente',
        data: mapStudent,
      });
    } catch (error) {
      await t.rollback();
      console.log({ error });
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('update/:id')
  async update(
    @Param('id') id: number,
    @Body() body: StudentDto,
  ) {
    const t: Transaction = await this.sequelize.transaction();
    try {
      const result = await this.studentService.update(id, body, t);
      await t.commit();
      return Res.success({
        message: 'Estudiante actualizado exitosamente',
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
      const result = await this.studentService.updateStatus(id, body, t);
      await t.commit();
      const mapStudent = await this.studentService.findOne(id);
      return Res.success({
        message: 'Estado actualizado exitosamente',
        data: mapStudent,
      });
    } catch (error) {
      await t.rollback();
      throw new NotFoundException(error.message);
    }
  }

  @Put('updatePassword/:id')
  async updatePassword(
    @Param('id') id: number,
    @Body() body: UpdatePasswordDto
  ) {
    const t: Transaction = await this.sequelize.transaction();
    try {
      const result = await this.studentService.updatePassword(id, body, t);
      await t.commit();
      return Res.success({
        message: 'Contraseña cambiada exitosamente',
        data: result,
      });
    } catch (error) {
      await t.rollback();
      throw new NotFoundException(error.message);
    }
  }

  @Put('delete')
  async delete(
    @Body() body: { studentIds: number[] }
  ) {
    const t: Transaction = await this.sequelize.transaction();
    try {
      const result = await this.studentService.delete(body.studentIds, t);
      await t.commit();
      return Res.success({
        message: 'Estudiante eliminado exitosamente',
        data: result,
      });
    } catch (error) {
      await t.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('import')
  @UseInterceptors(FileInterceptor('file'))
  async UploadExcelFile(
    @UploadedFile() file: Express.Multer.File
  ) {
    const t: Transaction = await this.sequelize.transaction();
    try {
      const result = await this.studentService.import(file, t);
      await t.commit();
      return Res.success({
        message: 'Importación realizaada.',
        data: result,
      });
    } catch (error) {
      console.log({ error });
      await t.rollback();
      throw new NotFoundException(error.message);
    }
  }

  @Get('export')
  async ExportExcelFile(@Response() res) {
    const result = await this.studentService.generateExcel();
    return res.send({
      success: true,
      message: 'Exportación realizada exitosamente.',
      data: result,
    });
  }
}
