import {
  Controller,
  UseGuards,
  HttpException,
  HttpStatus,
  Req,
  Post,
  Body,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '@/tenant/auth/guards/auth.guard';
import { Res } from '@/common/utils/response';
import { Request } from 'express';
import { JwtPayload } from '@/tenant/auth/models/JwtPayload.model';
import { AssessmentService } from '../services/assessment.service';
import { Institution } from '@/config/decorators/tenant';
import { InstitutionRequest } from '@/config/request.model';
import { AssessmentDto } from '../dto/assessment.dto';
import { WithAsyncContext } from '@/common/decorators/async-context.decorator';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('assessment')
@Controller('assessment')
export class AssessmentController {
  constructor(private readonly assessmentService: AssessmentService) { }

  @Post('set')
  @WithAsyncContext()
  // 👍
  async set(
    @Req() req: Request,
    @Institution() institution: InstitutionRequest,
    @Body() body: AssessmentDto,
  ) {
    try {
      const currentUser = req.user as JwtPayload;
      const result = await this.assessmentService.set(currentUser.id, body, institution);
      return Res.success({
        message: 'Valoración guardada exitosamente',
        data: result,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
