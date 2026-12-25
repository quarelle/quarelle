import * as copy from '../../../locale/src/messages'
import { uiText, useUiMessages } from '../../../locale/src/UiLocaleProvider'
import { useEffect, useState, useRef, useMemo, type RefObject } from 'react'
import { Combobox } from '@base-ui/react/combobox'
import { Globe } from 'lucide-react'
import { IconButton } from '../../../icon-button/src'
import { SearchField } from '../search/SearchField'
import { PopupEmptyState } from '../../../popup/src/results/PopupEmptyState'
import { PopupItem } from '../../../popup/src/items/PopupItem'
import { useScrollFade } from '../../../popup/src/scroll/useScrollFade'
import { PopupSurface } from '../../../popup/src/surface/PopupSurface'
import { ThemePortal } from '../../../theme/src/portalContainer'
import { regions, type Region } from './phoneAdapter'
import { countryFlagLoader } from './countryFlagLoader'
import clsx from 'clsx'
import scrollStyles from '../../../popup/src/scroll/scrollFade.module.css'
import styles from './PhoneField.module.css'

function CountryFlag({ iso, lazy = false }: { iso?: string; lazy?: boolean }) {
  const load = countryFlagLoader(iso)
  const slot = useRef<HTMLSpanElement>(null)
  const [image, setImage] = useState<{ iso?: string; src: string }>()
  useEffect(() => {
    if (!load) return
    let active = true
    const show = () => {
      void load().then(
        src => {
          if (active) setImage({ iso, src })
        },
        () => {
          /* Keep the globe if the chunk is unavailable. */
        },
      )
    }
    let observer: IntersectionObserver | undefined
    if (lazy && slot.current && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          observer?.disconnect()
          show()
        }
      })
      observer.observe(slot.current)
    } else show()
    return () => {
      active = false
      observer?.disconnect()
    }
  }, [iso, load, lazy])
  return (
    <span aria-hidden className={styles.flag} ref={slot}>
      {image && image.iso === iso ? (
        <img src={image.src} alt="" draggable={false} />
      ) : (
        <Globe />
      )}
    </span>
  )
}
export function PhoneCountry({
  lang,
  country,
  locked,
  popup,
  onSelect,
  onLeave,
}: {
  lang: string
  country?: string
  locked: boolean
  popup: RefObject<HTMLDivElement | null>
  onSelect: (iso: string) => void
  onLeave: (target: EventTarget | null) => void
}) {
  const messages = useUiMessages()
  const fade = useScrollFade<HTMLDivElement>()
  const options = useMemo(() => regions(lang), [lang])
  const codes = useMemo(
    () => new Set(options.map(item => item.iso.toLowerCase())),
    [options],
  )
  const selected = options.find(item => item.iso === country)
  const label = messages.country ?? uiText(copy.country, lang === 'ru')
  const name = selected
    ? [label, selected.label, selected.code].join(' ')
    : label
  const search =
    messages.countrySearch ?? uiText(copy.countrySearch, lang === 'ru')
  return (
    <Combobox.Root
      items={options}
      disabled={locked}
      autoHighlight
      value={selected ?? null}
      itemToStringLabel={(item: Region) => item.label}
      filter={(item, query) => {
        const term = query.trim().toLowerCase()
        if (codes.has(term)) return item.iso.toLowerCase() === term
        return (
          item.label.toLowerCase().includes(term) ||
          item.code.startsWith(term.startsWith('+') ? term : '+' + term)
        )
      }}
      onValueChange={item => {
        if (item) onSelect(item.iso)
      }}
      onOpenChange={(open, details) => {
        if (!open && details.reason === 'outside-press')
          onLeave(details.event.target)
      }}
    >
      <Combobox.Trigger
        aria-label={name}
        render={
          <IconButton
            label={name}
            type="button"
            size="compact"
            shape="square"
            disabled={locked}
          >
            <CountryFlag iso={selected?.iso} />
          </IconButton>
        }
      />
      <ThemePortal primitive={Combobox.Portal}>
        <PopupSurface
          positioner={<Combobox.Positioner align="start" />}
          popup={<Combobox.Popup ref={popup} lang={lang} aria-label={label} />}
          className={styles.popup}
        >
          <SearchField
            render={<Combobox.Input />}
            aria-label={search}
            placeholder={search}
            showIcon
          />
          <Combobox.Empty className={styles.empty}>
            <PopupEmptyState
              announcedByParent
              title={
                messages.noMatches ?? uiText(copy.noMatches, lang === 'ru')
              }
            />
          </Combobox.Empty>
          <Combobox.List
            data-popup-scroller=""
            ref={fade}
            className={clsx(scrollStyles.scrollFade, styles.list)}
          >
            {(item: Region) => (
              <PopupItem
                key={item.iso}
                render={<Combobox.Item value={item} />}
                icon={<CountryFlag iso={item.iso} lazy />}
                label={item.label}
                end={item.code}
              />
            )}
          </Combobox.List>
        </PopupSurface>
      </ThemePortal>
    </Combobox.Root>
  )
}
