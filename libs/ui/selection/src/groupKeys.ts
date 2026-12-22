import type { ReactNode } from 'react'
import type { Key } from '../../selection-model/src'

type Serialize<K> = (key: K) => string

export type GroupFormProps<K extends Key> = [K] extends [string]
  ? { name?: string; getFormValue?: Serialize<K> }
  : | { name?: never; getFormValue?: Serialize<K> }
    | { name: string; getFormValue: Serialize<K> }

export type GroupChildren<K extends Key, Component> = [K, string] extends [
  string,
  K,
]
  ? ReactNode
  : (Item: Component) => ReactNode

export function formValue<K extends Key>(
  key: K,
  serialize?: Serialize<K>,
): string {
  const value = serialize ? serialize(key) : key
  if (typeof value !== 'string')
    throw new Error(
      'Named groups require getFormValue to return a string for non-string keys',
    )
  return value
}
