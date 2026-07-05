import { DomainError } from '../../../../shared/errors/index.js'
import { Result } from '../../../../shared/result/index.js'
import { Parameter } from '../entities/parameter.entity.js'

export abstract class ParameterRepository {
  abstract findById(id: string): Promise<Result<Parameter, DomainError>>
  abstract findByCode(code: string): Promise<Result<Parameter, DomainError>>
  abstract findRoots(): Promise<Result<Parameter[], DomainError>>
  abstract findChildren(parentId: string): Promise<Result<Parameter[], DomainError>>
  abstract findTree(): Promise<Result<Parameter[], DomainError>>
}

export const PARAMETER_REPOSITORY = Symbol('PARAMETER_REPOSITORY')
