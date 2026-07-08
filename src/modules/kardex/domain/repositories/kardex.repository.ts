import { DomainError } from '../../../../shared/errors/index.js'
import { Result } from '../../../../shared/result/index.js'
import { KardexEntry } from '../entities/kardex-entry.entity.js'

export abstract class KardexRepository {
  abstract findById(id: string): Promise<Result<KardexEntry, DomainError>>
  abstract findAll(): Promise<Result<KardexEntry[], DomainError>>
  abstract findByProductId(productId: string): Promise<Result<KardexEntry[], DomainError>>
  abstract save(entry: KardexEntry): Promise<Result<KardexEntry, DomainError>>
  abstract saveMany(entries: KardexEntry[]): Promise<Result<KardexEntry[], DomainError>>
}

export const KARDEX_REPOSITORY = Symbol('KARDEX_REPOSITORY')
