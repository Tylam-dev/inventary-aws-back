export const PARAMETERS = {
  MEASURE_UNIT: {
    code: 'MEASURE_UNIT',
    description: 'Measure Units',
    children: {
      KG:    { code: 'MEASURE_UNIT_KG',    description: 'Kilogram' },
      LB:    { code: 'MEASURE_UNIT_LB',    description: 'Pound' },
      GRAM:  { code: 'MEASURE_UNIT_GRAM',  description: 'Gram' },
      UNIT:  { code: 'MEASURE_UNIT_UNIT',  description: 'Unit (piece)' },
      BOX:   { code: 'MEASURE_UNIT_BOX',   description: 'Box' },
      LITER: { code: 'MEASURE_UNIT_LITER', description: 'Liter' },
      METER: { code: 'MEASURE_UNIT_METER', description: 'Meter' },
    },
  },
  KARDEX_MOVEMENT_TYPE: {
    code: 'KARDEX_MOVEMENT_TYPE',
    description: 'Kardex Movement Types',
    children: {
      PURCHASE: { code: 'KARDEX_MOVEMENT_TYPE_PURCHASE', description: 'Purchase (stock in)' },
      SALE:     { code: 'KARDEX_MOVEMENT_TYPE_SALE',     description: 'Sale (stock out)' },
      TRANSFER: { code: 'KARDEX_MOVEMENT_TYPE_TRANSFER', description: 'Transfer between warehouses' },
    },
  },
} as const
