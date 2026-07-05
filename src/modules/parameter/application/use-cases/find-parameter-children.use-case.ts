import { Inject, Injectable } from '@nestjs/common'
import { DomainError } from '../../../../shared/errors/index.js'
import { Result } from '../../../../shared/result/index.js'
import { Parameter } from '../../domain/entities/parameter.entity.js'
import { PARAMETER_REPOSITORY, ParameterRepository } from '../../domain/repositories/parameter.repository.js'

@Injectable()
export class FindParameterChildrenUseCase {
  constructor(
    @Inject(PARAMETER_REPOSITORY)
    private readonly repo: ParameterRepository,
  ) {}

  async execute(parentId: string): Promise<Result<Parameter[], DomainError>> {
    return this.repo.findChildren(parentId)
  }
}
