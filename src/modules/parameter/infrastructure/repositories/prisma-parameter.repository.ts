import { Injectable } from '@nestjs/common'
import { DomainError, PersistenceError } from '../../../../shared/errors/index.js'
import { AppLogger } from '../../../../shared/logger/app-logger.service.js'
import { err, ok, Result } from '../../../../shared/result/index.js'
import { PrismaService } from '../../../../prisma/prisma.service.js'
import { Parameter } from '../../domain/entities/parameter.entity.js'
import { ParameterNotFoundError } from '../../domain/errors/parameter.errors.js'
import { ParameterRepository } from '../../domain/repositories/parameter.repository.js'
import { ParameterMapper } from '../mappers/parameter.mapper.js'

@Injectable()
export class PrismaParameterRepository extends ParameterRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: AppLogger,
  ) {
    super()
  }

  async findById(id: string): Promise<Result<Parameter, DomainError>> {
    try {
      const record = await this.prisma.db.parameter.findUnique({ where: { id } })
      if (!record) return err(new ParameterNotFoundError(id))
      return ok(ParameterMapper.toDomain(record))
    } catch (e) {
      this.logger.error('Failed to find parameter by id', (e as Error).stack, PrismaParameterRepository.name)
      return err(new PersistenceError('Failed to find parameter'))
    }
  }

  async findByCode(code: string): Promise<Result<Parameter, DomainError>> {
    try {
      const record = await this.prisma.db.parameter.findUnique({ where: { code } })
      if (!record) return err(new ParameterNotFoundError(code))
      return ok(ParameterMapper.toDomain(record))
    } catch (e) {
      this.logger.error('Failed to find parameter by code', (e as Error).stack, PrismaParameterRepository.name)
      return err(new PersistenceError('Failed to find parameter'))
    }
  }

  async findRoots(): Promise<Result<Parameter[], DomainError>> {
    try {
      const records = await this.prisma.db.parameter.findMany({
        where: { parentId: null },
      })
      return ok(records.map(ParameterMapper.toDomain))
    } catch (e) {
      this.logger.error('Failed to find root parameters', (e as Error).stack, PrismaParameterRepository.name)
      return err(new PersistenceError('Failed to find parameters'))
    }
  }

  async findChildren(parentId: string): Promise<Result<Parameter[], DomainError>> {
    try {
      const records = await this.prisma.db.parameter.findMany({
        where: { parentId },
      })
      return ok(records.map(ParameterMapper.toDomain))
    } catch (e) {
      this.logger.error('Failed to find parameter children', (e as Error).stack, PrismaParameterRepository.name)
      return err(new PersistenceError('Failed to find parameter children'))
    }
  }

  async findTree(): Promise<Result<Parameter[], DomainError>> {
    try {
      const records = await this.prisma.db.parameter.findMany({
        where: { parentId: null },
        include: { children: true },
      })
      return ok(records.map(ParameterMapper.toDomain))
    } catch (e) {
      this.logger.error('Failed to find parameter tree', (e as Error).stack, PrismaParameterRepository.name)
      return err(new PersistenceError('Failed to find parameter tree'))
    }
  }
}
