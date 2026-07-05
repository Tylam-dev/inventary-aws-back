export type Result<T, E = Error> = Ok<T> | Err<E>

export class Ok<T> {
  readonly ok = true as const
  constructor(readonly value: T) {}
}

export class Err<E> {
  readonly ok = false as const
  constructor(readonly error: E) {}
}

export const ok = <T>(value: T): Ok<T> => new Ok(value)
export const err = <E>(error: E): Err<E> => new Err(error)

export function isOk<T, E>(result: Result<T, E>): result is Ok<T> {
  return result.ok === true
}

export function isErr<T, E>(result: Result<T, E>): result is Err<E> {
  return result.ok === false
}
