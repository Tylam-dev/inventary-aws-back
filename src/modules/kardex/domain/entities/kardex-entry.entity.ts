export interface KardexEntryProps {
  id: string
  productId: string
  movementTypeCode: string
  warehouseId: string | null
  fromWarehouseId: string | null
  toWarehouseId: string | null
  quantity: number
  unitCost: number | null
  movementDate: Date
  notes: string | null
  createdAt: Date
  updatedAt: Date
}

export class KardexEntry {
  private constructor(private readonly props: KardexEntryProps) {}

  static create(props: KardexEntryProps): KardexEntry {
    return new KardexEntry(props)
  }

  get id() { return this.props.id }
  get productId() { return this.props.productId }
  get movementTypeCode() { return this.props.movementTypeCode }
  get warehouseId() { return this.props.warehouseId }
  get fromWarehouseId() { return this.props.fromWarehouseId }
  get toWarehouseId() { return this.props.toWarehouseId }
  get quantity() { return this.props.quantity }
  get unitCost() { return this.props.unitCost }
  get movementDate() { return this.props.movementDate }
  get notes() { return this.props.notes }
  get createdAt() { return this.props.createdAt }
  get updatedAt() { return this.props.updatedAt }
}
