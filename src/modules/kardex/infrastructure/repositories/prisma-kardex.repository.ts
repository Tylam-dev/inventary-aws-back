import { Injectable } from '@nestjs/common'
import { DomainError, PersistenceError } from '../../../../shared/errors/index.js'
import { AppLogger } from '../../../../shared/logger/app-logger.service.js'
import { err, ok, Result } from '../../../../shared/result/index.js'
import { PrismaService } from '../../../../prisma/prisma.service.js'
import { KardexEntry } from '../../domain/entities/kardex-entry.entity.js'
import { KardexRepository } from '../../domain/repositories/kardex.repository.js'
import { KardexMapper } from '../mappers/kardex.mapper.js'

@Injectable()
export class PrismaKardexRepository extends KardexRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: AppLogger,
  ) {
    super()
  }

  async findById(id: string): Promise<Result<KardexEntry, DomainError>> {
    try {
      const record = await this.prisma.db.kardexEntry.findUnique({ where: { id } })
      if (!record) return err(new PersistenceError(`Kardex entry with id "${id}" not found`))
      return ok(KardexMapper.toDomain(record))
    } catch (e) {
      this.logger.error('Failed to find kardex entry by id', (e as Error).stack, PrismaKardexRepository.name)
      return err(new PersistenceError('Failed to find kardex entry'))
    }
  }

  async findAll(): Promise<Result<KardexEntry[], DomainError>> {
    try {
      const records = await this.prisma.db.kardexEntry.findMany()
      return ok(records.map(KardexMapper.toDomain))
    } catch (e) {
      this.logger.error('Failed to fetch kardex entries', (e as Error).stack, PrismaKardexRepository.name)
      return err(new PersistenceError('Failed to fetch kardex entries'))
    }
  }

  async findByProductId(productId: string): Promise<Result<KardexEntry[], DomainError>> {
    try {
      const records = await this.prisma.db.kardexEntry.findMany({ where: { productId } })
      return ok(records.map(KardexMapper.toDomain))
    } catch (e) {
      this.logger.error('Failed to fetch kardex entries for product', (e as Error).stack, PrismaKardexRepository.name)
      return err(new PersistenceError('Failed to fetch kardex entries'))
    }
  }

  async save(entry: KardexEntry): Promise<Result<KardexEntry, DomainError>> {
    try {
      const record = await this.prisma.db.kardexEntry.create({ data: KardexMapper.toPrisma(entry) })
      return ok(KardexMapper.toDomain(record))
    } catch (e) {
      this.logger.error('Failed to save kardex entry', (e as Error).stack, PrismaKardexRepository.name)
      return err(new PersistenceError('Failed to save kardex entry'))
    }
  }

  async saveMany(entries: KardexEntry[]): Promise<Result<KardexEntry[], DomainError>> {
    try {
      const records = await this.prisma.db.$transaction(
        entries.map((e) => this.prisma.db.kardexEntry.create({ data: KardexMapper.toPrisma(e) })),
      )
      return ok(records.map(KardexMapper.toDomain))
    } catch (e) {
      this.logger.error('Failed to save kardex entries in bulk', (e as Error).stack, PrismaKardexRepository.name)
      return err(new PersistenceError('Failed to save kardex entries'))
    }
  }
}
