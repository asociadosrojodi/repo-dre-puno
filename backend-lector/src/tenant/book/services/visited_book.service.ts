import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { InstitutionRequest } from '@/config/request.model';
import { CentralVisitsDto, VisitedBookDto } from '../dto/visited_book.dto';
import { Transaction } from 'sequelize';
import { EditionEntity } from '../entities/edition.entity';
import { StudentService } from '@/tenant/auth/services/student.service';
import { VisitsEntity } from '@/tenant/auth/entities/visits.entity';

@Injectable()
export class VisitedBookService {
  constructor(
    @InjectModel(EditionEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly _EditionEntity: typeof EditionEntity,
    @InjectModel(VisitsEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly _VisitsEntity: typeof VisitsEntity,

    private readonly studentService: StudentService,
  ) {}

  async set(
    currentUserEmail: string,
    body: VisitedBookDto,
    institution: InstitutionRequest,
    transaction: Transaction,
  ) {
    const student = await this.studentService.findOne({
      where: { email: currentUserEmail },
    });
    if (!student) throw new Error(`No se encontro el estudiante con email: ${currentUserEmail}`);

    const { editionId, isAssigned } = body;
    const dbSource = await this.validate(editionId, isAssigned, institution);

    const { id } = await this._VisitsEntity.create(
      {
        studentId: student.id,
        editionId: editionId,
        institutionId: institution.id,
        dbSource,
        readingTime: 0,
      },
      { transaction },
    );
    return { centralVisitsId: id };
  }

  async update(body: CentralVisitsDto) {
    const { centralVisitsId, readingTime } = body;
    const centralVisit = await this._VisitsEntity.findByPk(centralVisitsId);
    if (!centralVisit) throw new Error(`No se encontro la visita con id: ${centralVisitsId}`);
    centralVisit.readingTime = readingTime;
    const result = await centralVisit.save();
    return result;
  }

  async validate(editionId: number, isAssigned: boolean, institution: InstitutionRequest) {
    const edition = await this._EditionEntity.findByPk(editionId);
    if (!edition) throw new Error(`No se encontro la edition id: ${editionId}`);
    const dbSource = institution.databaseName;
    return dbSource;
  }
}
