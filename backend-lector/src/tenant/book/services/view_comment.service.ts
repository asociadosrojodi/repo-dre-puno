import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Transaction } from 'sequelize';
import { StudentService } from '@/tenant/auth/services/student.service';
import { InstitutionRequest } from '@/config/request.model';
import { EditionEntity } from '../entities/edition.entity';
import { ViewCommentEntity } from '../entities/view_comment.entity';
import { ViewCommentDto } from '../dto/view_comment.dto';

@Injectable()
export class ViewCommentService {
  constructor(
    @InjectModel(EditionEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly _editionEntity: typeof EditionEntity,

    @InjectModel(ViewCommentEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly _viewCommentEntity: typeof ViewCommentEntity,

    private readonly studentService: StudentService,
  ) {}

  async findAllByPage(
    currentUserId: number,
    editionId: number,
    numberPage: string,
    isAssignedString: string,
    institution: InstitutionRequest,
  ) {
    const isAssigned: boolean = isAssignedString == 'true' ? true : false;
    const { dbSource } = await this.validate(editionId, isAssigned, institution);

    const filters = {
      studentId: currentUserId,
      dbSource,
      tableSource: 'edition',
      idSource: editionId,
      numberPage: parseInt(numberPage),
    };

    const findViewComments = await this._viewCommentEntity.findAll({
      where: filters,
      order: [['createdAt', 'desc']],
    });

    const countViewComments = await this._viewCommentEntity.count({ where: filters });

    const viewComments = await Promise.all(
      findViewComments.map(async (i) => ({
        id: i.id,
        comment: i.comment,
        ago: await this.calculateTime(i.createdAt),
        date: i.createdAt,
      })),
    );

    const result = {
      total: countViewComments,
      viewComments,
    };

    return result;
  }

  async findAllByEdition(
    currentUserId: number,
    editionId: number,
    isAssignedString: string,
    institution: InstitutionRequest,
  ) {
    const isAssigned: boolean = isAssignedString == 'true' ? true : false;
    const { dbSource } = await this.validate(editionId, isAssigned, institution);

    const filters = {
      studentId: currentUserId,
      dbSource,
      tableSource: 'edition',
      idSource: parseInt(editionId + ''),
    };

    const findViewComments = await this._viewCommentEntity.findAll({
      attributes: ['id', 'numberPage', 'comment', 'createdAt'],
      where: filters,
    });

    const countViewComments = await this._viewCommentEntity.count({ where: filters });

    const viewComments = [];
    for (const viewComment of findViewComments) {
      const page = viewComments.find((page) => page.numberPage === viewComment.numberPage);
      const add = {
        id: viewComment.id,
        comment: viewComment.comment,
        ago: await this.calculateTime(viewComment.createdAt),
        date: viewComment.createdAt,
      };
      if (page) {
        page.comments.push(add);
      } else {
        viewComments.push({
          numberPage: viewComment.numberPage,
          comments: [add],
        });
      }
    }

    const result = {
      total: countViewComments,
      viewComments,
    };

    return result;
  }

  async validate(editionId: number, isAssigned: boolean, institution: InstitutionRequest) {
    let editionEntity = this._editionEntity;
    let dbSource = institution.databaseName;

    const findEdition = await editionEntity.findOne({
      where: { id: editionId },
    });
    if (!findEdition) {
      console.log('ERROR: CommentService => validate()');
      throw new Error('No encontramos la edición');
    }

    return { dbSource };
  }

  async create(
    currentUserId: number,
    body: ViewCommentDto,
    institution: InstitutionRequest,
    transaction: Transaction,
  ) {
    await this.studentService.findOne({
      where: { id: currentUserId },
    });

    const { editionId, numberPage, comment, isAssigned } = body;
    const { dbSource } = await this.validate(editionId, isAssigned, institution);

    await this._viewCommentEntity.create(
      {
        studentId: currentUserId,
        dbSource,
        tableSource: 'edition',
        idSource: editionId,
        comment,
        numberPage,
        createdAt: new Date(),
      },
      { transaction },
    );
  }

  async delete(id: number, transaction: Transaction) {
    const findViewComment = await this.getOne(id);
    await findViewComment.destroy({ transaction });
  }

  async deleteByPage(
    currentUserId: number,
    editionId: number,
    numberPage: string,
    isAssignedString: string,
    institution: InstitutionRequest,
    transaction: Transaction,
  ) {
    const isAssigned: boolean = isAssignedString == 'true' ? true : false;
    const { dbSource } = await this.validate(editionId, isAssigned, institution);

    await this._viewCommentEntity.destroy({
      where: {
        studentId: currentUserId,
        dbSource,
        tableSource: 'edition',
        idSource: editionId,
        numberPage: parseInt(numberPage),
      },
      transaction,
    });
  }

  async getOne(id: number) {
    const findViewComment = await this._viewCommentEntity.findOne({
      where: { id },
    });
    if (!findViewComment) {
      console.log('ERROR: ViewCommentService => getOne()');
      throw new Error('No encontramos el comentario');
    }

    return findViewComment;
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
}
