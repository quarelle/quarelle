import { useEffect, useRef, useState } from 'react'
import { Button, Field, ListBox, Select, Combobox } from '@quarelle/ui'
import type { CollectionProps } from '../../../../libs/ui/selection/src/collection'
import { useStoryLocale } from '../../../../examples/storybook/shared/__mocks__/storyLocale'
import { UiCanvas } from '../../../../examples/storybook/shared/__mocks__/UiCanvas'
import styles from './Selection.module.css'

type Demo = 'request' | 'serverSearch' | 'loadMore' | 'pending'
const cities = [
  ['MSK', 'Москва', 'Moscow'],
  ['KZN', 'Казань', 'Kazan'],
  ['OMS', 'Омск', 'Omsk'],
  ['KUF', 'Самара', 'Samara'],
  ['TOF', 'Томск', 'Tomsk'],
  ['SVX', 'Екатеринбург', 'Yekaterinburg'],
  ['LED', 'Санкт-Петербург', 'Saint Petersburg'],
  ['UFA', 'Уфа', 'Ufa'],
  ['OVB', 'Новосибирск', 'Novosibirsk'],
  ['GOJ', 'Нижний Новгород', 'Nizhny Novgorod'],
  ['AER', 'Сочи', 'Sochi'],
  ['KRR', 'Краснодар', 'Krasnodar'],
  ['VVO', 'Владивосток', 'Vladivostok'],
  ['IKT', 'Иркутск', 'Irkutsk'],
  ['KGD', 'Калининград', 'Kaliningrad'],
  ['PEE', 'Пермь', 'Perm'],
  ['TJM', 'Тюмень', 'Tyumen'],
  ['KJA', 'Красноярск', 'Krasnoyarsk'],
] as const
const wait = () => new Promise(resolve => setTimeout(resolve, 1400))

export function AsyncOptions({
  kind,
  demo,
}: {
  kind: 'ListBox' | 'Select' | 'Combobox'
  demo: Demo
}) {
  const lang = useStoryLocale()
  const ru = lang === 'ru'
  const server = demo === 'serverSearch'
  const paging = demo === 'loadMore'
  const [values, setValues] = useState<string[]>(['KZN'])
  const [pending, setPending] = useState(false)
  const [query, setQuery] = useState('')
  const [result, setResult] = useState('')
  const [count, setCount] = useState(demo === 'request' ? 0 : paging ? 12 : 6)
  const [state, setState] = useState<CollectionProps['loadingState']>(
    demo === 'request' ? 'error' : 'idle',
  )
  const [retryPage, setRetryPage] = useState(false)
  const request = useRef(0)
  useEffect(
    () => () => {
      request.current++
    },
    [],
  )
  async function search(next: string) {
    const id = ++request.current
    setQuery(next)
    setState('loading')
    await wait()
    if (request.current !== id) return
    setResult(next)
    setState('idle')
  }
  async function load() {
    setState(paging ? 'loadingMore' : 'loading')
    await wait()
    if (paging && !retryPage) {
      setRetryPage(true)
      setState('loadMoreError')
      return
    }
    setCount(cities.length)
    setState('idle')
  }
  const all = cities.map(([value, ruName, enName]) => ({
    value,
    label: ru ? ruName : enName,
    removable: !server || value !== 'KZN',
  }))
  const term = result.trim().toLowerCase()
  const exact = all.find(item => item.value.toLowerCase() === term)
  const options = server
    ? exact
      ? [exact]
      : all.filter(
          item =>
            item.value.toLowerCase().startsWith(term) ||
            item.label.toLowerCase().includes(term),
        )
    : all.slice(0, count)
  const props = {
    lang,
    label: ru ? 'Склады' : 'Warehouses',
    options,
    multiple: true as const,
    value: values,
    onValueChange: async (next: string[]) => {
      setValues(next)
      if (demo !== 'pending') return
      setPending(true)
      await wait()
      setPending(false)
    },
    loadingState: state,
    onLoadMore: paging && count < all.length ? load : undefined,
    onRetry: demo === 'request' || paging ? load : undefined,
    loadErrorMessage: ru ? 'Нет связи с сервером' : 'Server unavailable',
    resultsQuery: server ? result : undefined,
    virtualized: paging,
  }
  const searchProps = {
    pending,
    selectedOptions: all.filter(item => values.includes(item.value)),
    onQueryChange: server ? search : undefined,
  }
  const panel =
    kind !== 'Combobox'
      ? styles.panel
      : demo === 'request'
        ? styles.comboboxRequest
        : styles.growingCombobox
  return (
    <UiCanvas>
      <div className={panel}>
        {kind === 'ListBox' ? (
          <>
            {server && (
              <Field
                type="search"
                aria-label={ru ? 'Поиск' : 'Search'}
                placeholder={ru ? 'Название или код' : 'Name or code'}
                value={query}
                onChange={event => search(event.target.value)}
              />
            )}
            <ListBox<string> {...props} query={query} />
          </>
        ) : kind === 'Select' ? (
          <Select<string>
            {...props}
            {...searchProps}
            searchable={server || demo === 'pending'}
          />
        ) : (
          <Combobox<string> {...props} {...searchProps} />
        )}
        {demo === 'request' && count === cities.length && (
          <div className={styles.actions}>
            <Button pending={state === 'loading'} onClick={load}>
              {ru ? 'Обновить' : 'Refresh'}
            </Button>
          </div>
        )}
      </div>
    </UiCanvas>
  )
}
