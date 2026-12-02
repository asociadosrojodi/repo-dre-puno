import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ConnectionEnum } from '@/config/enums/connection.enum';
import { StudentService } from '@/tenant/auth/services/student.service';
import { AssessmentEntity } from '../entities/assessment.entity';
import { EditionEntity } from '../entities/edition.entity';
import { AssessmentDto } from '../dto/assessment.dto';
import { InstitutionRequest } from '@/config/request.model';

@Injectable()
export class AssessmentService {
  constructor(
    @InjectModel(EditionEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly _editionEntity: typeof EditionEntity,

    @InjectModel(AssessmentEntity, ConnectionEnum.TENANT_CONNECTION)
    private readonly _assessmentEntity: typeof AssessmentEntity,

    private readonly studentService: StudentService,
  ) {}

  async set(currentUserId: number, body: AssessmentDto, institution: InstitutionRequest) {
    const { editionId, assessment, isAssigned } = body;

    await this.studentService.findOne({
      where: { id: currentUserId },
    });

    let editionEntity = this._editionEntity;
    let dbSource = institution.databaseName;

    const findEdition = await editionEntity.findOne({
      where: { id: editionId },
    });
    if (!findEdition) {
      throw new Error('No encontramos la edición');
    }

    const findByEdition = await this._assessmentEntity.findAll({
      where: {
        dbSource,
        tableSource: 'edition',
        idSource: editionId,
      },
    });

    let findAssessment = await this._assessmentEntity.findOne({
      where: {
        studentId: currentUserId,
        dbSource,
        tableSource: 'edition',
        idSource: editionId,
      },
    });
    const count = findByEdition.length;
    const rating = findEdition.rating;
    const lastAssessment = findAssessment?.assessment ?? 0;
    let newRating = (rating * count - lastAssessment + assessment) / count;
    if (!findAssessment) {
      newRating = (rating * count + assessment) / (count + 1);
      findAssessment = await this._assessmentEntity.create({
        studentId: currentUserId,
        dbSource,
        tableSource: 'edition',
        idSource: editionId,
        assessment,
      });
    }
    findAssessment.update({ assessment });
    findEdition.update({ rating: newRating });
  }
}
