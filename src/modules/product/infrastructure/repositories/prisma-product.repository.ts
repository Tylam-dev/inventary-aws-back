import { Injectable } from '@nestjs/common'
import { DomainError, PersistenceError } from '../../../../shared/errors/index.js'
import { AppLogger } from '../../../../shared/logger/app-logger.service.js'
import { err, ok, Result } from '../../../../shared/result/index.js'
import { PrismaService } from '../../../../prisma/prisma.service.js'
import { Product } from '../../domain/entities/product.entity.js'
import { ProductNotFoundError } from '../../domain/errors/product.errors.js'
import { ProductRepository } from '../../domain/repositories/product.repository.js'
import { ProductMapper } from '../mappers/product.mapper.js'

@Injectable()
export class PrismaProductRepository extends ProductRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: AppLogger,
  ) {
    super()
  }

  async findById(id: string): Promise<Result<Product, DomainError>> {
    try {
      const record = await this.prisma.db.product.findUnique({ where: { id } })
      if (!record) return err(new ProductNotFoundError(id))
      return ok(ProductMapper.toDomain(record))
    } catch (e) {
      this.logger.error('Failed to find product by id', (e as Error).stack, PrismaProductRepository.name)
      return err(new PersistenceError('Failed to find product'))
    }
  }

  async findBySku(sku: string): Promise<Result<Product, DomainError>> {
    try {
      const record = await this.prisma.db.product.findUnique({ where: { sku } })
      if (!record) return err(new ProductNotFoundError(sku))
      return ok(ProductMapper.toDomain(record))
    } catch (e) {
      this.logger.error('Failed to find product by sku', (e as Error).stack, PrismaProductRepository.name)
      return err(new PersistenceError('Failed to find product'))
    }
  }

  async findAll(): Promise<Result<Product[], DomainError>> {
    try {
      const records = await this.prisma.db.product.findMany()
      return ok(records.map(ProductMapper.toDomain))
    } catch (e) {
      this.logger.error('Failed to fetch products', (e as Error).stack, PrismaProductRepository.name)
      return err(new PersistenceError('Failed to fetch products'))
    }
  }

  async save(product: Product): Promise<Result<Product, DomainError>> {
    try {
      const record = await this.prisma.db.product.upsert({
        where: { id: product.id },
        create: ProductMapper.toPrisma(product),
        update: ProductMapper.toPrisma(product),
      })
      return ok(ProductMapper.toDomain(record))
    } catch (e) {
      this.logger.error('Failed to save product', (e as Error).stack, PrismaProductRepository.name)
      return err(new PersistenceError('Failed to save product'))
    }
  }

  async saveMany(products: Product[]): Promise<Result<Product[], DomainError>> {
    try {
      const records = await this.prisma.db.$transaction(
        products.map((p) =>
          this.prisma.db.product.upsert({
            where: { id: p.id },
            create: ProductMapper.toPrisma(p),
            update: ProductMapper.toPrisma(p),
          }),
        ),
      )
      return ok(records.map(ProductMapper.toDomain))
    } catch (e) {
      this.logger.error('Failed to save products in bulk', (e as Error).stack, PrismaProductRepository.name)
      return err(new PersistenceError('Failed to save products'))
    }
  }

  async delete(id: string): Promise<Result<void, DomainError>> {
    try {
      const record = await this.prisma.db.product.findUnique({ where: { id } })
      if (!record) return err(new ProductNotFoundError(id))
      await this.prisma.db.product.delete({ where: { id } })
      return ok(undefined)
    } catch (e) {
      this.logger.error('Failed to delete product', (e as Error).stack, PrismaProductRepository.name)
      return err(new PersistenceError('Failed to delete product'))
    }
  }
}
