import {
  Body,
  Controller,
  Get,
  Param,
  Put,
  Delete,
  Query,
  UseGuards,
  HttpException,
  HttpStatus,
  Post,
  UseInterceptors,
  UploadedFile,
  Req,
  Logger,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Sequelize } from 'sequelize';
import { FileService } from '../services/file.service';
import { FileDto } from '../dto/file.dto';
import { FormDataRequest } from 'nestjs-form-data';
import { FileFrontDto } from '../dto/file_front.dto';
import { JwtAuthGuard } from '@/tenant/auth/guards/auth.guard';
import { Res } from '@/common/utils/response';
import { InjectConnection } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Tenant } from '@/config/decorators/tenant';
import { FileInterceptor } from '@nestjs/platform-express';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('file')
@Controller('file')
export class FileController {
  constructor(
    @InjectConnection(ConnectionEnum.TENANT_CONNECTION)
    private readonly sequelize: Sequelize,
    private readonly fileService: FileService,
  ) { }

  @Get('findAll')
  async findAll() {
    try {
      const result = await this.fileService.findAll();
      return Res.success({
        message: 'Archivos PDF recuperados exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('findOneByEdition/:editionId')
  async findOneByEdition(@Param('editionId') editionId: number) {
    try {
      const result = await this.fileService.findOneByEdition(editionId);
      return Res.success({
        message: 'Archivo PDF recuperado exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('create/:editionId?')
  @FormDataRequest()
  async create(
    @Param('editionId') editionId: number,
    @Query('isDownloadable') isDownloadable = false,
    @Body() body: FileDto,
  ) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.fileService.create(editionId, isDownloadable, body, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Archivo PDF creado correctamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('update/:id?')
  @FormDataRequest()
  async update(
    @Param('id') id: number,
    @Query('isDownloadable') isDownloadable = false,
    @Body() body: FileDto,
  ) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.fileService.update(id, isDownloadable, body, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Archivo PDF actualizado correctamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Delete('delete/:id')
  async delete(@Param('id') id: number) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.fileService.delete(id, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Archivo PDF eliminado correctamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put('updateFront/:id')
  @FormDataRequest()
  async updateFront(@Param('id') id: number, @Body() body: FileFrontDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.fileService.updateFront(id, body, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Portada actualizada correctamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  // TODO: Generación de las portadas para los libros migrados.
  @Get('generateFront')
  async generateFront() {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.fileService.generateFront();
      await transaction.commit();
      return Res.success({
        message: 'Portadas generadas exitosamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  // TODO: Extracción de texto de cada pagina por libro
  @Post('extraction')
  async extraction() {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.fileService.extractionAll(transaction);
      await transaction.commit();
      return Res.success({
        message: 'Extracción completada exitosamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('extractionOne/:fileId')
  async extractionOne(@Param('fileId') fileId: number) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.fileService.extractionOne(fileId, transaction);
      await transaction.commit();
      return Res.success({
        message: 'Extracción completada exitosamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('allExtractionText/:editionId')
  async allExtractionText(@Param('editionId') editionId: number, @Query('page') page: number = 0) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.fileService.allExtractionText(editionId, page);
      await transaction.commit();
      return Res.success({
        message: 'Busqueda completada exitosamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('searchText/:editionId')
  async searchText(
    @Param('editionId') editionId: number,
    @Query('page') page: number = 0,
    @Query('search') search: string = '',
  ) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.fileService.searchText(editionId, page, search);
      await transaction.commit();
      return Res.success({
        message: 'Busqueda completada exitosamente',
        data: result,
      });
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('chunk'))
  async uploadFile(
    @UploadedFile() chunk: Express.Multer.File,
    @Body('isNew') isNew: string,
    @Body('editionId') editionId: string,
    @Body('isDownloadable') isDownloadable: string,
    @Body('totalChunks') totalChunks: string,
    @Body('currentChunk') currentChunk: string,
    @Body('fileExtension') fileExtension: string,
    @Body('fileName') fileName?: string,
  ) {
    const t = await this.sequelize.transaction();
    try {
      const body = {
        file: chunk,
        editionId: parseInt(editionId),
        isNew: isNew === 'true' ? true : false,
        isDownloadable: isDownloadable === 'true' ? true : false,
        totalChunks: parseInt(totalChunks),
        currentChunk: parseInt(currentChunk),
        fileExtension,
        fileName,
      };
      const result = await this.fileService.upload(body, t);
      await t.commit();
      return Res.success({
        message: `Archivo ${body.isNew ? 'subido' : 'actualizado'} correctamente`,
        data: result,
      });
    } catch (error) {
      await t.rollback();
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
