import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { BookEntity } from '../entities/book.entity';
import { Transaction } from 'sequelize';
import { StudentService } from '@/tenant/auth/services/student.service';
import { InstitutionRequest } from '@/config/request.model';
import { CommentEntity } from '../entities/comment.entity';
import { CommentDto } from '../dto/comment.dto';

@Injectable()
export class CommentService {
  constructor(
    @InjectModel(BookEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly _bookEntity: typeof BookEntity,

    @InjectModel(CommentEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly _commentEntity: typeof CommentEntity,

    private readonly studentService: StudentService,
  ) {}

  private pageSize = 10;

  async findAll(
    page: number,
    bookId: number,
    isAssignedString: string,
    institution: InstitutionRequest,
  ) {
    const isAssigned: boolean = isAssignedString == 'true' ? true : false;
    const { dbSource } = await this.validate(bookId, isAssigned, institution);

    const filters = {
      dbSource,
      tableSource: 'book',
      idSource: bookId,
    };

    const findComments = await this._commentEntity.findAll({
      where: filters,
      order: [['createdAt', 'desc']],
      include: [
        {
          association: 'student',
          include: [{ association: 'person' }],
        },
      ],
      limit: this.pageSize,
      offset: page * this.pageSize,
    });

    const countComments = await this._commentEntity.count({ where: filters });

    const comments = await Promise.all(
      findComments.map(async (i) => ({
        id: i.id,
        student: !!i.student ? i.student.person.name : 'Anónimo',
        avatar: !!i.student ? i.student.avatar : null,
        comment: i.comment,
        replyId: i.replyId,
        ago: await this.calculateTime(i.createdAt),
      })),
    );

    const result = {
      page: parseInt(page + ''),
      pageSize: this.pageSize,
      total: countComments,
      comments,
    };

    return result;
  }

  async create(
    currentUserId: number,
    body: CommentDto,
    institution: InstitutionRequest,
    transaction: Transaction,
  ) {
    await this.studentService.findOne({
      where: { id: currentUserId },
    });

    const { bookId, comment, isAssigned,replyId } = body;
    const { dbSource } = await this.validate(bookId, isAssigned, institution);

    await this._commentEntity.create(
      {
        studentId: currentUserId,
        dbSource,
        tableSource: 'book',
        idSource: bookId,
        comment,
        createdAt: new Date(),
        replyId: replyId,
      },
      { transaction },
    );
  }

  async reply(
    currentUserId: number,
    body: CommentDto,
    institution: InstitutionRequest,
    transaction: Transaction,
  ) {
    await this.studentService.findOne({
      where: { id: currentUserId },
    });

    const { bookId, comment, isAssigned } = body;
    const { dbSource } = await this.validate(bookId, isAssigned, institution);

    await this._commentEntity.create(
      {
        studentId: currentUserId,
        dbSource,
        tableSource: 'book',
        idSource: bookId,
        comment,
        createdAt: new Date(),
      },
      { transaction },
    );
  }

  async update(id: number, body: CommentDto, transaction: Transaction) {
    const { comment } = body;
    const findComment = await this.getOne(id);

    await findComment.update(
      {
        comment,
      },
      { transaction },
    );
  }

  async delete(id: number, transaction: Transaction) {
    const findComment = await this.getOne(id);
    await findComment.destroy({ transaction });
  }

  async getOne(id: number) {
    const findComment = await this._commentEntity.findOne({
      where: { id },
    });
    if (!findComment) {
      console.log('ERROR: CommentService => getOne()');
      throw new Error('No encontramos el comentario');
    }

    return findComment;
  }

  async calculateTime(date: Date) {
    const seconds: number = Math.round((new Date().getTime() - date.getTime()) / 1000);
    let result = 'Hace ' + seconds + (seconds == 1 ? ' segundo' : ' segundos');
    if (seconds >= 60) {
      const minutes = Math.round(seconds / 60);
      result = 'Hace ' + minutes + (minutes == 1 ? ' minuto' : ' minutos');
      if (minutes >= 60) {
        const hours = Math.round(minutes / 60);
        result = 'Hace ' + hours + (hours == 1 ? ' hora' : ' horas');
        if (hours >= 24) {
          const days = Math.round(hours / 24);
          result = 'Hace ' + days + (days == 1 ? ' dia' : ' dias');
          if (days >= 30) {
            const months = Math.round(days / 30);
            result = 'Hace ' + months + (months == 1 ? ' mes' : ' meses');
            if (months >= 12) {
              const years = Math.round(months / 12);
              result = 'Hace ' + years + (years == 1 ? ' año' : ' años');
            }
          }
        }
      }
    }

    return result;
  }

  async validate(bookId: number, isAssigned: boolean, institution: InstitutionRequest) {
    let bookEntity = this._bookEntity;
    let dbSource = institution.databaseName;

    const findBook = await bookEntity.findOne({
      where: { id: bookId },
    });
    if (!findBook) {
      console.log('ERROR: CommentService => validate()');
      throw new Error('No encontramos el libro');
    }

    return { dbSource };
  }
}
