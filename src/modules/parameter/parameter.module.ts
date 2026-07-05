import { Module } from '@nestjs/common'
import { FindAllParametersUseCase } from './application/use-cases/find-all-parameters.use-case.js'
import { FindParameterByCodeUseCase } from './application/use-cases/find-parameter-by-code.use-case.js'
import { FindParameterChildrenUseCase } from './application/use-cases/find-parameter-children.use-case.js'
import { FindParameterTreeUseCase } from './application/use-cases/find-parameter-tree.use-case.js'
import { PARAMETER_REPOSITORY } from './domain/repositories/parameter.repository.js'
import { ParameterController } from './infrastructure/controllers/parameter.controller.js'
import { PrismaParameterRepository } from './infrastructure/repositories/prisma-parameter.repository.js'

@Module({
  controllers: [ParameterController],
  providers: [
    { provide: PARAMETER_REPOSITORY, useClass: PrismaParameterRepository },
    FindAllParametersUseCase,
    FindParameterTreeUseCase,
    FindParameterByCodeUseCase,
    FindParameterChildrenUseCase,
  ],
  exports: [PARAMETER_REPOSITORY],
})
export class ParameterModule {}
