import { PARAMETERS } from '../../../../shared/parameters/parameters.constants.js'
import { KardexEntry } from '../entities/kardex-entry.entity.js'

export interface WarehouseBalance {
  warehouseId: string
  quantity: number
}

const { PURCHASE, SALE, TRANSFER } = PARAMETERS.KARDEX_MOVEMENT_TYPE.children

export function calculateBalance(entries: KardexEntry[]): WarehouseBalance[] {
  const balances = new Map<string, number>()

  const add = (warehouseId: string | null, delta: number) => {
    if (!warehouseId) return
    balances.set(warehouseId, (balances.get(warehouseId) ?? 0) + delta)
  }

  for (const entry of entries) {
    switch (entry.movementTypeCode) {
      case PURCHASE.code:
        add(entry.warehouseId, entry.quantity)
        break
      case SALE.code:
        add(entry.warehouseId, -entry.quantity)
        break
      case TRANSFER.code:
        add(entry.fromWarehouseId, -entry.quantity)
        add(entry.toWarehouseId, entry.quantity)
        break
    }
  }

  return Array.from(balances.entries()).map(([warehouseId, quantity]) => ({ warehouseId, quantity }))
}
