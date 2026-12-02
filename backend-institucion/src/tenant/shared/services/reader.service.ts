import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { EncryptService } from './encrypt.service';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { FileEntity } from '@/tenant/book/entities/file.entity';
import { EditionEntity } from '@/tenant/book/entities/edition.entity';
import { BookEntity } from '../entities/book.entity';
import * as fs from 'fs';
import { PDFDocument } from 'pdf-lib';
import { JwtService } from '@nestjs/jwt';
import { StudentEntity } from '@/tenant/student/entities/student.entity';
@Injectable()
export class ReaderService {
  constructor(
    private jwtService: JwtService,
    @InjectModel(FileEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly fileEntity: typeof FileEntity,
    @InjectModel(EditionEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly editionEntity: typeof EditionEntity,
    @InjectModel(BookEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly bookEntity: typeof BookEntity,
    @InjectModel(StudentEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly studentEntity: typeof StudentEntity,
    private readonly encryptService: EncryptService,
  ) {}

  async configBook(editionId: number) {
    const { file, book } = await this.getFileFromEdition(editionId);

    const docmentAsBytes = fs.readFileSync('./storage/' + file.file);

    const pdfDoc = await PDFDocument.load(docmentAsBytes);

    const numberOfPages = pdfDoc.getPages().length;

    return {
      numberOfPages,
      titlePdf: book.title,
      title: book.title,
      isPrintable: book.isPrintable,
    };
  }

  async bookPages(params: { editionId: number; from: number; to: number }) {
    const { file } = await this.getFileFromEdition(params.editionId);

    const docmentAsBytes = fs.readFileSync('./storage/' + file.file);

    const pdfDoc = await PDFDocument.load(docmentAsBytes);

    const subDocument = await PDFDocument.create();

    for (let index = params.from - 1; index < params.to; index++) {
      const [copiedPages] = await subDocument.copyPages(pdfDoc, [index]);
      subDocument.addPage(copiedPages);
    }
    const pdfBytes = await subDocument.save();

    const publicKey = file.file
      .replace('migrate/', '')
      .replace('document/', '')
      .replace('.pdf', '');

    const base64 = await this.encryptService.encryptBase64(pdfBytes, publicKey);

    return {
      base64,
      publicKey,
    };
  }

  async validateRequest(hashKey: string): Promise<boolean> {
    return await this.getTokenReaderBook(hashKey);
  }

  getTokenReaderBook = async (tokenSaml: string) => {
    const student: JwtStudentPayload = this.jwtService.verify(tokenSaml, {
      secret: jwtConstants.secret,
    });

    const { email } = student;

    const findStudent = await this.studentEntity.findOne({
      where: {
        email,
        isActive: true,
        isEmailVerified: true,
      },
    });

    return !!findStudent;
  };

  getFileFromEdition = async (editionId: number) => {
    const edition = await this.editionEntity.findOne({
      where: {
        id: editionId,
      },
    });

    if (!edition) throw new NotFoundException('Not found edition book');

    const book = await this.bookEntity.findOne({
      where: {
        id: edition.bookId,
      },
    });

    if (!book) throw new NotFoundException('Not found book');

    const file = await this.fileEntity.findOne({
      where: {
        editionId,
      },
    });

    if (!file) throw new BadRequestException('file not found');

    return {
      file,
      book,
      edition,
    };
  };
}
export interface JwtStudentPayload {
  id: number;
  email: string;
  name: string;
  avatar?: string;
}

export const jwtConstants = {
  secret: 'APP_STUDENT_TOKEN_SESSION',
  expiresIn: '1d',
};
