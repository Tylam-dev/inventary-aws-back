import { Inject, Injectable } from '@nestjs/common'
import { DomainError } from '../../../../shared/errors/index.js'
import { Result } from '../../../../shared/result/index.js'
import { KardexEntry } from '../../domain/entities/kardex-entry.entity.js'
import { KARDEX_REPOSITORY, KardexRepository } from '../../domain/repositories/kardex.repository.js'

@Injectable()
export class FindKardexEntryByIdUseCase {
  constructor(
    @Inject(KARDEX_REPOSITORY)
    private readonly repo: KardexRepository,
  ) {}

  async execute(id: string): Promise<Result<KardexEntry, DomainError>> {
    return this.repo.findById(id)
  }
}
