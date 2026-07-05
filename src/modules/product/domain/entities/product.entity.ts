export interface ProductProps {
  id: string
  name: string
  sku: string
  price: number
  measureUnitCode: string
  createdAt: Date
  updatedAt: Date
}

export class Product {
  private constructor(private readonly props: ProductProps) {}

  static create(props: ProductProps): Product {
    return new Product(props)
  }

  get id() { return this.props.id }
  get name() { return this.props.name }
  get sku() { return this.props.sku }
  get price() { return this.props.price }
  get measureUnitCode() { return this.props.measureUnitCode }
  get createdAt() { return this.props.createdAt }
  get updatedAt() { return this.props.updatedAt }
}
