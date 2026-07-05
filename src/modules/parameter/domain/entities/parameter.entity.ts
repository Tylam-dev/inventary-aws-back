export interface ParameterProps {
  id: string
  code: string
  description: string
  isActive: boolean
  parentId?: string
  children?: Parameter[]
  createdAt: Date
  updatedAt: Date
}

export class Parameter {
  private constructor(private readonly props: ParameterProps) {}

  static create(props: ParameterProps): Parameter {
    return new Parameter(props)
  }

  get id() { return this.props.id }
  get code() { return this.props.code }
  get description() { return this.props.description }
  get isActive() { return this.props.isActive }
  get parentId() { return this.props.parentId }
  get children() { return this.props.children }
  get createdAt() { return this.props.createdAt }
  get updatedAt() { return this.props.updatedAt }
}
