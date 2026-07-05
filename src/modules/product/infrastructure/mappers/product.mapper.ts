import { ProductModel } from '../../../../../generated/prisma/models/Product.js'
import { Product } from '../../domain/entities/product.entity.js'

export class ProductMapper {
  static toDomain(record: ProductModel): Product {
    return Product.create({
      id: record.id,
      name: record.name,
      sku: record.sku,
      price: record.price,
      measureUnitCode: record.measureUnitCode,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    })
  }

  static toPrisma(product: Product): ProductModel {
    return {
      id: product.id,
      name: product.name,
      sku: product.sku,
      price: product.price,
      measureUnitCode: product.measureUnitCode,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    }
  }
}
