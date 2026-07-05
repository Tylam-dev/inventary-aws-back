import { Controller, Get, Param } from '@nestjs/common'
import { domainErrorToHttpException } from '../../../../shared/errors/index.js'
import { isErr } from '../../../../shared/result/index.js'
import { FindAllParametersUseCase } from '../../application/use-cases/find-all-parameters.use-case.js'
import { FindParameterByCodeUseCase } from '../../application/use-cases/find-parameter-by-code.use-case.js'
import { FindParameterChildrenUseCase } from '../../application/use-cases/find-parameter-children.use-case.js'
import { FindParameterTreeUseCase } from '../../application/use-cases/find-parameter-tree.use-case.js'

@Controller('parameters')
export class ParameterController {
  constructor(
    private readonly findAll: FindAllParametersUseCase,
    private readonly findTree: FindParameterTreeUseCase,
    private readonly findByCode: FindParameterByCodeUseCase,
    private readonly findChildren: FindParameterChildrenUseCase,
  ) {}

  @Get()
  async getAll() {
    const result = await this.findAll.execute()
    if (isErr(result)) throw domainErrorToHttpException(result.error)
    return result.value
  }

  @Get('tree')
  async getTree() {
    const result = await this.findTree.execute()
    if (isErr(result)) throw domainErrorToHttpException(result.error)
    return result.value
  }

  @Get(':code/children')
  async getChildren(@Param('code') code: string) {
    const parent = await this.findByCode.execute(code)
    if (isErr(parent)) throw domainErrorToHttpException(parent.error)

    const result = await this.findChildren.execute(parent.value.id)
    if (isErr(result)) throw domainErrorToHttpException(result.error)
    return result.value
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    const result = await this.findByCode.execute(id)
    if (isErr(result)) throw domainErrorToHttpException(result.error)
    return result.value
  }
}
