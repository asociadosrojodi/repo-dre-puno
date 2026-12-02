import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { Transaction } from 'sequelize';
import { StudentService } from '@/tenant/auth/services/student.service';
import { InstitutionRequest } from '@/config/request.model';
import { EditionEntity } from '../entities/edition.entity';
import { ViewBookmarkEntity } from '../entities/view_bookmark.entity';
import { ViewBookmarkDto } from '../dto/view_bookmark.dto';
import { FavoriteEntity } from '../entities/favorite.entity';

@Injectable()
export class ViewBookmarkService {
  constructor(
    @InjectModel(EditionEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly _editionEntity: typeof EditionEntity,

    @InjectModel(ViewBookmarkEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly _viewBookmarkEntity: typeof ViewBookmarkEntity,
    @InjectModel(FavoriteEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly _favoriteEntity: typeof FavoriteEntity,

    private readonly studentService: StudentService,
  ) {}

  async findAll(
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
      idSource: editionId,
    };

    const findViewBookmarks = await this._viewBookmarkEntity.findAll({
      where: filters,
    });

    const countViewBookmarks = await this._viewBookmarkEntity.count({ where: filters });

    const viewBookmarks = await Promise.all(
      findViewBookmarks.map(async (i) => ({
        id: i.id,
        numberPage: i.numberPage,
        createdAt: i.createdAt,
      })),
    );

    const result = {
      total: countViewBookmarks,
      viewBookmarks,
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

    return { dbSource, findEdition };
  }

  async create(
    currentUserId: number,
    body: ViewBookmarkDto,
    institution: InstitutionRequest,
    transaction: Transaction,
  ) {
    await this.studentService.findOne({
      where: { id: currentUserId },
    });

    const { editionId, numberPage, isAssigned } = body;
    const { dbSource, findEdition } = await this.validate(editionId, isAssigned, institution);

    const findByNumberPage = await this._viewBookmarkEntity.count({
      where: {
        studentId: currentUserId,
        dbSource,
        tableSource: 'edition',
        idSource: editionId,
        numberPage,
      },
    });
    if (findByNumberPage) {
      console.log('ERROR: ViewBookmarkService => create()');
      throw new Error('La pagina ya tiene marcador');
    }

    // Verificar si el libro ya esta en favoritos
    const findFavorite = await this._favoriteEntity.count({
      where: {
        studentId: currentUserId,
        dbSource,
        tableSource: 'book',
        idSource: findEdition.bookId,
      },
    });
    if (findFavorite == 0) {
      await this._favoriteEntity.create({
        studentId: currentUserId,
        dbSource,
        tableSource: 'book',
        idSource: findEdition.bookId,
      });
    }

    await this._viewBookmarkEntity.create(
      {
        studentId: currentUserId,
        dbSource,
        tableSource: 'edition',
        idSource: editionId,
        numberPage,
        createdAt: new Date(),
      },
      { transaction },
    );
  }

  async delete(id: number, transaction: Transaction) {
    const findViewBookmark = await this.getOne(id);
    await findViewBookmark.destroy({ transaction });
  }

  async getOne(id: number) {
    const findViewBookmark = await this._viewBookmarkEntity.findOne({
      where: { id },
    });
    if (!findViewBookmark) {
      console.log('ERROR: ViewBookmarkService => getOne()');
      throw new Error('No encontramos el marcador');
    }

    return findViewBookmark;
  }
}
