import { ParameterModel } from '../../../../../generated/prisma/models/Parameter.js'
import { Parameter } from '../../domain/entities/parameter.entity.js'

type ParameterWithChildren = ParameterModel & { children?: ParameterModel[] }

export class ParameterMapper {
  static toDomain(record: ParameterWithChildren): Parameter {
    return Parameter.create({
      id: record.id,
      code: record.code,
      description: record.description,
      isActive: record.isActive,
      parentId: record.parentId ?? undefined,
      children: record.children?.map((c) => ParameterMapper.toDomain(c)),
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    })
  }

  static toPrisma(parameter: Parameter): Omit<ParameterModel, 'createdAt' | 'updatedAt'> {
    return {
      id: parameter.id,
      code: parameter.code,
      description: parameter.description,
      isActive: parameter.isActive,
      parentId: parameter.parentId ?? null,
    }
  }
}
