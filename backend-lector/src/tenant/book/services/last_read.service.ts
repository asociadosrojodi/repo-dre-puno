import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { StudentService } from '@/tenant/auth/services/student.service';
import { LastReadEntity } from '../entities/last_read.entity';
import { InstitutionRequest } from '@/config/request.model';
import { LastReadDto } from '../dto/last_read.dto';
import { EditionEntity } from '../entities/edition.entity';
import { BookEntity } from '../entities/book.entity';

@Injectable()
export class LastReadService {
  constructor(
    @InjectModel(BookEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly _bookEntity: typeof BookEntity,

    @InjectModel(LastReadEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly _lastReadEntity: typeof LastReadEntity,

    @InjectModel(EditionEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly _EditionEntity: typeof EditionEntity,

    private readonly studentService: StudentService,
  ) {}

  async findTop(currentUserId: number) {
    // validar que el estudiante exista
    await this.studentService.findOne({
      where: { id: currentUserId },
    });

    const findLastReads = await this._lastReadEntity.findAll({
      where: { studentId: currentUserId },
      order: [['lastRead', 'desc']],
    });

    const lastRead = [];
    for (const read of findLastReads) {
      const isAssigned = false;
      const book = await this.findBook(read.idSource, isAssigned);
      if (book != null) lastRead.push(book);
    }

    const result = {
      total: lastRead.length,
      lastRead,
    };

    return result;
  }

  async findBook(bookId: number, isAssigned: boolean) {
    let _bookEntity = this._bookEntity;

    const findBook = await _bookEntity.findOne({
      where: { id: bookId },
      include: [
        {
          association: 'edition',
          separate: true,
          order: [['numberEdition', 'desc']],
          limit: 1,
          include: [
            {
              association: 'author_edition',
              separate: true,
              include: [{ association: 'author' }],
            },
            { association: 'dublin_core' },
            { association: 'file' },
          ],
        },
        {
          association: 'book_career',
          include: [{ association: 'career' }],
        },
        { association: 'category' },
      ],
    });

    const result =
      findBook != null
        ? {
            id: findBook.id,
            isAssigned,
            title: findBook.title,
            category: findBook.category
              ? {
                  id: findBook.category.id,
                  name: findBook.category.name,
                }
              : null,
            careers: findBook.book_career.map((i) => ({
              id: i.career.id,
              name: i.career.name,
            })),
            lastEdition: findBook.edition.map((k) => ({
              id: k.id,
              numberEdition: k.numberEdition,
              rating: k.rating,
              description: k.dublin_core?.description ?? null,
              front: k.file?.front ?? null,
              authors: k.author_edition.map((l) => ({
                id: l.author.id,
                name: l.author.name,
                lastname: l.author.lastname,
              })),
            }))[0],
          }
        : null;

    return result;
  }

  async set(currentUserId: number, body: LastReadDto, institution: InstitutionRequest) {
    await this.studentService.findOne({
      where: { id: currentUserId },
    });

    const { editionId, isAssigned } = body;
    const { dbSource, bookId } = await this.validate(editionId, isAssigned, institution);
    const findBybookId = await this._lastReadEntity.findOne({
      where: {
        studentId: currentUserId,
        dbSource,
        tableSource: 'book',
        idSource: bookId,
      },
    });

    if (findBybookId) {
      findBybookId.update({ lastRead: new Date() });
      return;
    }

    const findLastRead = await this._lastReadEntity.findAll({
      where: {
        studentId: currentUserId,
        tableSource: 'book',
      },
      order: [['lastRead', 'asc']],
    });

    if (findLastRead.length < 5) {
      await this._lastReadEntity.create({
        studentId: currentUserId,
        dbSource,
        tableSource: 'book',
        idSource: bookId,
        lastRead: new Date(),
      });
      return;
    }

    await findLastRead[0].update({
      dbSource,
      idSource: bookId,
      lastRead: new Date(),
    });
  }

  async validate(editionId: number, isAssigned: boolean, institution: InstitutionRequest) {
    const edition = await this._EditionEntity.findByPk(editionId);
    if (!edition) throw new Error(`No se encontro la edition id: ${editionId}`);
    const dbSource = institution.databaseName;
    return { dbSource, bookId: edition.bookId };
  }
}
