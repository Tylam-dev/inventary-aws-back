# Backend — inventary-aws-back

NestJS + Prisma 7 + TypeScript backend for the Inventary AWS project.

---

## Business Context

This system manages **inventory for retail businesses**. The core flow is:

1. **Products** are defined in a catalog with a SKU that identifies each variant (size, color, model). A product has no stock of its own — it is just the definition of what exists.
2. **Warehouses** are the physical locations where stock is held before it reaches shops. A business can have multiple warehouses.
3. **Stock entries** (ingresos) record when products arrive at a warehouse. A stock entry references the product by SKU and the destination warehouse.
4. **Kardex** (upcoming) tracks every inventory movement per product per warehouse — entries, exits, and adjustments — providing a full audit trail and the current balance.
5. **Shops / delivery** (future) represent the retail points that request stock from warehouses.

### How we think about inventory

- **Stock does not belong to a product.** It belongs to a warehouse. The same SKU can have different quantities in different warehouses.
- **Every movement is recorded, never mutated.** Inventory balance is derived from the sum of movements, not stored as a field. This is the Kardex principle.
- **Separation of concerns is strict.** Creating a product, receiving stock, and moving stock are different domains and must not bleed into each other.
- **Bulk operations are first-class.** Receiving a shipment means creating many entries at once. All writes in a batch go in a single transaction.

---

## Parameters (lookup table)

Application lookup values (measure units, statuses, categories, etc.) are stored in a **tree-structured `parameters` table** and managed via a seeder — not through API write endpoints.

### Rule: define in code first

Before a parameter can exist in the database, it must be declared in:
```
src/shared/parameters/parameters.constants.ts
```

This `PARAMETERS` object is the single source of truth. To reference a value anywhere in the codebase, import the constant — **never use a raw string**:

```ts
// ✅ correct
import { PARAMETERS } from '../../../shared/parameters/parameters.constants.js'
const unit = PARAMETERS.MEASURE_UNIT.children.KG.code  // 'MEASURE_UNIT_KG'

// ❌ wrong — magic string
const unit = 'MEASURE_UNIT_KG'
```

### Seeder

Running `npm run seed` upserts all constants from `parameters.constants.ts` into the DB. It is **idempotent** — safe to run multiple times without creating duplicates.

```bash
npm run seed
```

To add a new parameter group or child:
1. Add the entry to `parameters.constants.ts`
2. Run `npm run seed`

### Tree structure

Root parameters (`parentId = null`) represent groups (e.g. `MEASURE_UNIT`). Their children hold the actual values (e.g. `MEASURE_UNIT_KG`, `MEASURE_UNIT_LB`). All rows live in the same `parameters` table.

### API

The `ParameterModule` exposes read-only endpoints. No write endpoints exist — the table is managed exclusively by the seeder.

| Endpoint | Returns |
|----------|---------|
| `GET /parameters` | Flat list of root parameters |
| `GET /parameters/tree` | Roots with nested children |
| `GET /parameters/:code/children` | Children of a given parent code |
| `GET /parameters/:id` | Single parameter by id |

---

## Stack

- **NestJS 11** — HTTP framework with IoC / DI
- **Prisma 7** — database access via `@prisma/adapter-pg`
- **PostgreSQL 16** — database (via Docker)
- **Winston** — structured JSON logger (stdout → AWS CloudWatch)
- **TypeScript 5** — strict typing

## Commands

```bash
npm run start:dev          # dev with hot-reload
npm run build              # compile
npm run start:prod         # production
npm run test               # unit tests
npm run test:e2e           # e2e tests

docker compose up -d       # start PostgreSQL
npx prisma migrate dev     # apply migrations
npx prisma generate        # regenerate client
npx prisma studio          # database GUI
```

## Environment variables

Copy `.env.example` → `.env` before running:

```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/inventary?schema=public"
PORT=3000
NODE_ENV=development
```

---

## Architecture — Domain Driven Design (DDD)

Each domain is a NestJS module with four strictly separated layers:

```
src/
├── modules/
│   └── {domain}/
│       ├── domain/                   # Pure business logic — no NestJS or Prisma
│       │   ├── entities/             # Entities with business invariants
│       │   ├── value-objects/        # Immutable types (Email, Money, SKU...)
│       │   ├── repositories/         # Repository interfaces (ports)
│       │   └── errors/               # Typed domain errors
│       ├── application/              # Use cases — orchestrates the domain
│       │   ├── use-cases/            # One class per use case
│       │   └── dtos/                 # Use case input/output
│       ├── infrastructure/           # Framework and DB implementations
│       │   ├── repositories/         # Prisma implementations of domain repos
│       │   ├── mappers/              # Prisma model ↔ Domain entity
│       │   └── controllers/          # NestJS HTTP controllers
│       └── {domain}.module.ts        # NestJS module wire-up
│
├── shared/
│   ├── result/                       # Result<T, E> pattern
│   └── errors/                       # DomainError base + common types
│
└── prisma/                           # PrismaService + PrismaModule (Global)
```

### Layer rules

| Layer | Can import | Never imports |
|-------|-----------|---------------|
| `domain` | Nothing external, only `shared/` | NestJS, Prisma, Express |
| `application` | `domain`, `shared/` | Prisma, Express, `infrastructure` |
| `infrastructure` | Everything | Nothing outside the module without going through `domain` |

---

## Logging

Logs are written to **stdout as structured JSON** via Winston. CloudWatch picks them up from the container's stdout stream — no special transport configuration is needed in production beyond pointing ECS/Lambda to a log group.

### What gets logged

| Situation | Logged? | Where |
|-----------|---------|-------|
| Domain error returned as `Result.err` | **No** | Expected business flow, not a failure |
| Prisma query throws unexpectedly | **Yes** | `PrismaXxxRepository` catches and calls `logger.error` |
| Database connection fails on boot | **Yes** | `PrismaService.onModuleInit` |
| Unhandled exception reaches the HTTP layer | **Yes** | `UnexpectedExceptionFilter` (5xx only) |
| 4xx HttpException (validation, conflict, not found) | **No** | These come from domain errors — expected |

### Rule: business errors are silent

A `DomainError` returned as `Result.err` (e.g. `WarehouseNotFoundError`, `ProductSkuAlreadyExistsError`) is normal application flow. It must **not** produce a log entry. Only infrastructure failures and programming errors deserve a log.

### Using the logger

Inject `AppLogger` wherever logging is needed (repositories, services, filters):

```ts
constructor(private readonly logger: AppLogger) {}

// infrastructure failure — always log
this.logger.error('Failed to save warehouse', error.stack, PrismaWarehouseRepository.name)

// informational — use sparingly
this.logger.log('Database connection established', PrismaService.name)
```

The log entry written to stdout looks like:
```json
{ "level": "error", "message": "Failed to save warehouse", "trace": "...", "context": "PrismaWarehouseRepository", "timestamp": "2026-07-04T21:00:00.000Z" }
```

### Global exception filter

`UnexpectedExceptionFilter` is registered globally via `APP_FILTER`. It catches any exception that escapes a controller and:
- Logs it if status ≥ 500 or if it is not an `HttpException`
- Returns a standard JSON error response `{ statusCode, message, path, timestamp }`

---

## Result Pattern

**All use cases and repositories return `Result<T, E>`.** Never throw exceptions
from the domain or application layer.

```ts
import { ok, err, Result, isErr } from '@/shared/result'
import { DomainError } from '@/shared/errors'

// Use case
async execute(dto: CreateProductDto): Promise<Result<Product, DomainError>> {
  const existing = await this.repo.findBySku(dto.sku)
  if (existing.ok) return err(new ProductSkuAlreadyExistsError(dto.sku))

  const product = Product.create({ ...dto, id: randomUUID() })
  return this.repo.save(product)
}
```

The **controller** converts the `Result` into an HTTP response:

```ts
@Post()
async create(@Body() dto: CreateProductDto) {
  const result = await this.createProduct.execute(dto)
  if (isErr(result)) throw domainErrorToHttpException(result.error)
  return result.value
}
```

Create a `domainErrorToHttpException` helper in `shared/` that maps each
`DomainError.code` to the corresponding NestJS exception (`NotFoundException`,
`ConflictException`, etc.).

---

## Repository Pattern

The repository is an **abstract class** (not an interface) defined in
`domain/repositories/`. Using an abstract class is required by the TypeScript
configuration (`isolatedModules: true` + `emitDecoratorMetadata: true`) — an
interface is type-only and cannot appear in decorated constructor signatures.
The implementation in `infrastructure/repositories/` uses Prisma.

```ts
// domain/repositories/product.repository.ts
export abstract class ProductRepository {
  abstract findById(id: string): Promise<Result<Product, DomainError>>
  abstract findBySku(sku: string): Promise<Result<Product, DomainError>>
  abstract findAll(): Promise<Result<Product[], DomainError>>
  abstract save(product: Product): Promise<Result<Product, DomainError>>
  abstract saveMany(products: Product[]): Promise<Result<Product[], DomainError>>
  abstract delete(id: string): Promise<Result<void, DomainError>>
}

export const PRODUCT_REPOSITORY = Symbol('PRODUCT_REPOSITORY')
```

Always inject by **Symbol**, never by the concrete class:

```ts
@Inject(PRODUCT_REPOSITORY)
private readonly repo: ProductRepository
```

---

## Bulk creation and transactions

**Rule:** every create or mutate operation must have a bulk variant
(`saveMany`, `createMany`) that executes all writes in **a single transaction**.
This applies to both the repository and the use case.

```ts
// ✅ Correct — repository with bulk variant
export interface ProductRepository {
  save(product: Product): Promise<Result<Product, DomainError>>
  saveMany(products: Product[]): Promise<Result<Product[], DomainError>>
}

// ✅ Prisma transaction implementation
async saveMany(products: Product[]): Promise<Result<Product[], DomainError>> {
  try {
    const records = await this.prisma.db.$transaction(
      products.map((p) => this.prisma.db.product.create({ data: ProductMapper.toPrisma(p) }))
    )
    return ok(records.map(ProductMapper.toDomain))
  } catch (e) {
    return err(new PersistenceError('Failed to save products'))
  }
}
```

The `CreateProductsUseCase` (plural) accepts an array and delegates to
`saveMany`. Singular use cases (`CreateProductUseCase`) may internally call
`saveMany` with a single-item array.

---

## Domain separation — Product vs. Stock Entry

**Creating a product** and **registering a stock entry** are separate use cases
in separate domains.

### Module `product`
Manages the **product catalog**: name, SKU, and price.

- The **SKU** identifies the **product variant** (e.g. `SHIRT-BLUE-M`).
  It is registered when the product is created and is unique per variant.
- The `Product` entity **has no `stock` field** — inventory is not this
  domain's responsibility.

### Module `stock-entry`
Records **inventory movements** (entries, exits, adjustments).

- References the product by **SKU** to identify which variant was received.
- The stock entry is responsible for quantity, unit cost, and entry date.

```ts
// stock-entry/application/dtos/create-stock-entry.dto.ts
export interface CreateStockEntryDto {
  productSku: string    // identifies the product variant
  quantity: number
  unitCost: number
  entryDate: Date
  notes?: string
}
```

Never mix inventory logic inside the `product` module.

---

## NestJS Conventions

### Modules
- One `*.module.ts` per domain. Registers providers, controllers, and imports.
- `PrismaModule` is `@Global()` — do not re-import in every module.
- Register the concrete repository with `useClass`:

```ts
{
  provide: PRODUCT_REPOSITORY,
  useClass: PrismaProductRepository,
}
```

### Controllers
- HTTP only: receive DTO, call use case, map `Result` → response.
- No business logic.
- Use `class-validator` + global `ValidationPipe` for input DTO validation.

### Use cases
- One class, one public `execute(dto)` method.
- Returns `Promise<Result<T, DomainError>>`.
- Decorated with `@Injectable()`.

### Domain entities
- Private constructor, `static create(props)` factory.
- Properties only accessible through getters.
- No NestJS or Prisma decorators.

### Domain errors
- Extend `DomainError` from `shared/errors/`.
- One file per module: `product.errors.ts`, `stock-entry.errors.ts`.

### Mappers
- One `*Mapper` per entity: `ProductMapper.toDomain(prismaRecord)` and
  `ProductMapper.toPrisma(entity)`.
- Live in `infrastructure/mappers/`.

### Naming conventions

| Artifact | Convention | Example |
|----------|-----------|---------|
| Module | `{domain}.module.ts` | `product.module.ts` |
| Entity | `{entity}.entity.ts` | `product.entity.ts` |
| Repository (interface) | `{entity}.repository.ts` | `product.repository.ts` |
| Repository (impl) | `prisma-{entity}.repository.ts` | `prisma-product.repository.ts` |
| Use case | `{verb}-{entity}.use-case.ts` | `create-product.use-case.ts` |
| DTO | `{verb}-{entity}.dto.ts` | `create-product.dto.ts` |
| Error | `{entity}.errors.ts` | `product.errors.ts` |
| Mapper | `{entity}.mapper.ts` | `product.mapper.ts` |
| Controller | `{entity}.controller.ts` | `product.controller.ts` |
