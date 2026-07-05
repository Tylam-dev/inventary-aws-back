export interface WarehouseProps {
  id: string
  name: string
  location?: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export class Warehouse {
  private constructor(private readonly props: WarehouseProps) {}

  static create(props: WarehouseProps): Warehouse {
    return new Warehouse(props)
  }

  get id() { return this.props.id }
  get name() { return this.props.name }
  get location() { return this.props.location }
  get isActive() { return this.props.isActive }
  get createdAt() { return this.props.createdAt }
  get updatedAt() { return this.props.updatedAt }
}
