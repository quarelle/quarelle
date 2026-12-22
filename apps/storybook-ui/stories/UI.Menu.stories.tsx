import { useDangerAction } from './__mocks__/ActionConfirmation'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useRef, useEffect, useState, type ReactNode } from 'react'
import { Button, Menu, Spinner } from '@quarelle/ui'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import {
  VariantGrid,
  storyCaption,
} from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'

function useCopy() {
  return useStoryLocale() === 'ru'
    ? {
        document: 'Документ',
        formats: 'Форматы',
        templates: 'Шаблоны',
        report: 'Отчёт',
        failed: 'Не удалось загрузить шаблоны',
        retry: 'Повторить',
        back: (title: string) => 'Назад из раздела «' + title + '»',
        copy: 'Создать копию',
        print: 'Напечатать',
        remove: 'Удалить',
        file: 'Файл',
        display: 'Отображение',
        line: 'Номера строк',
        comments: 'Комментарии',
        zoom: 'Масштаб',
        download: 'Скачать',
        ready: 'Файл готов',
        selected: 'Команда',
        busy: 'Подготовка файла',
      }
    : {
        document: 'Document',
        formats: 'Formats',
        templates: 'Templates',
        report: 'Report',
        failed: 'Could not load templates',
        retry: 'Retry',
        back: (title: string) => 'Back from ' + title,
        copy: 'Make a copy',
        print: 'Print',
        remove: 'Delete',
        file: 'File',
        display: 'Display',
        line: 'Line numbers',
        comments: 'Comments',
        zoom: 'Zoom',
        download: 'Download',
        ready: 'File ready',
        selected: 'Command',
        busy: 'Preparing file',
      }
}
function Stage({ children }: { children: ReactNode }) {
  const lang = useStoryLocale()
  return (
    <UiCanvas>
      <div
        lang={lang}
        style={{
          display: 'grid',
          placeItems: 'center',
          minHeight: 390,
          width: '100%',
        }}
      >
        {children}
      </div>
    </UiCanvas>
  )
}
function Example({
  label,
  children,
  result,
  triggerRef,
  feedback,
  backLabel,
}: {
  label: string
  children: ReactNode
  triggerRef?: React.Ref<HTMLButtonElement>
  feedback?: ReactNode
  result?: string
  backLabel?: (title: string) => string
}) {
  return (
    <div style={{ display: 'grid', gap: 8, justifyItems: 'center' }}>
      <Menu>
        <Menu.Trigger>
          <Button ref={triggerRef}>{label}</Button>
        </Menu.Trigger>
        <Menu.Content backLabel={backLabel}>{children}</Menu.Content>
      </Menu>
      {feedback ??
        (result !== undefined && (
          <output style={storyCaption}>{result}</output>
        ))}
    </div>
  )
}
type Args = { disabled: boolean; danger: boolean; closeOnSelect: boolean }
function Commands({
  disabled = false,
  danger = true,
  closeOnSelect = true,
  grouped = false,
}: Partial<Args> & { grouped?: boolean }) {
  const t = useCopy()
  const trigger = useRef<HTMLButtonElement>(null)
  const deletion = useDangerAction('document')
  const [action, setAction] = useState('')
  function run(label: string) {
    deletion.reset()
    setAction(label)
  }
  const items = (
    <>
      <Menu.Item closeOnSelect={closeOnSelect} onSelect={() => run(t.copy)}>
        {t.copy}
      </Menu.Item>
      <Menu.Item
        disabled={disabled}
        closeOnSelect={closeOnSelect}
        onSelect={() => run(t.print)}
      >
        {t.print}
      </Menu.Item>
    </>
  )
  return (
    <Example
      label={t.document}
      triggerRef={trigger}
      feedback={deletion.feedback}
      result={action ? t.selected + ' · ' + action : ''}
    >
      {grouped ? <Menu.Group label={t.file}>{items}</Menu.Group> : items}
      <Menu.Separator />
      <Menu.Item
        danger={danger}
        onSelect={() => {
          setAction('')
          deletion.request(trigger.current)
        }}
      >
        {t.remove}
      </Menu.Item>
    </Example>
  )
}
function Checks() {
  const t = useCopy()
  const [lines, setLines] = useState(true)
  const [comments, setComments] = useState(false)
  return (
    <Example label={t.display}>
      <Menu.CheckboxItem checked={lines} onCheckedChange={setLines}>
        {t.line}
      </Menu.CheckboxItem>
      <Menu.CheckboxItem checked={comments} onCheckedChange={setComments}>
        {t.comments}
      </Menu.CheckboxItem>
    </Example>
  )
}
function Zoom() {
  const t = useCopy()
  const [zoom, setZoom] = useState('100%')
  return (
    <Example label={t.zoom + ' · ' + zoom}>
      <Menu.RadioGroup value={zoom} onValueChange={setZoom}>
        {['75%', '100%', '125%'].map(value => (
          <Menu.RadioItem key={value} value={value}>
            {value}
          </Menu.RadioItem>
        ))}
      </Menu.RadioGroup>
    </Example>
  )
}
function Actions() {
  const t = useCopy()
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready'>('idle')
  const loading = status === 'loading'
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setStatus('ready'), 1800)
    return () => clearTimeout(timer)
  }, [loading])
  return (
    <Example
      label={t.document}
      result={loading ? t.busy : status === 'ready' ? t.ready : ''}
    >
      <Menu.Item
        disabled={loading}
        closeOnSelect={false}
        onSelect={() => setStatus('loading')}
        end={loading ? <Spinner /> : undefined}
      >
        {t.download}
      </Menu.Item>
      <Menu.Item disabled onSelect={() => setStatus('idle')}>
        {t.print}
      </Menu.Item>
    </Example>
  )
}
function Sections() {
  const t = useCopy()
  const [selected, setSelected] = useState('')
  return (
    <Example label={t.document} result={selected} backLabel={t.back}>
      <Menu.Section id="file" title={t.file}>
        <Menu.Section id="formats" title={t.formats}>
          <Menu.Item onSelect={() => setSelected('PDF')}>PDF</Menu.Item>
          <Menu.Item onSelect={() => setSelected('CSV')}>CSV</Menu.Item>
        </Menu.Section>
        <Menu.Item onSelect={() => setSelected(t.print)}>{t.print}</Menu.Item>
      </Menu.Section>
      <Menu.Item onSelect={() => setSelected(t.copy)}>{t.copy}</Menu.Item>
    </Example>
  )
}
function SectionLoading() {
  const t = useCopy()
  const [selected, setSelected] = useState('')
  const [phase, setPhase] = useState<
    'closed' | 'first' | 'error' | 'retry' | 'ready'
  >('closed')
  useEffect(() => {
    if (phase !== 'first' && phase !== 'retry') return
    const timer = setTimeout(
      () => setPhase(phase === 'first' ? 'error' : 'ready'),
      1250,
    )
    return () => clearTimeout(timer)
  }, [phase])
  return (
    <Example label={t.document} result={selected} backLabel={t.back}>
      <Menu.Section
        id="templates"
        title={t.templates}
        loadingState={
          phase === 'error' ? 'error' : phase === 'ready' ? 'idle' : 'loading'
        }
        loadErrorMessage={t.failed}
        retryLabel={t.retry}
        onOpenChange={open => setPhase(open ? 'first' : 'closed')}
        onRetry={() => setPhase('retry')}
      >
        <Menu.Item onSelect={() => setSelected(t.report)}>{t.report}</Menu.Item>
      </Menu.Section>
      <Menu.Item onSelect={() => setSelected(t.copy)}>{t.copy}</Menu.Item>
    </Example>
  )
}
const meta = {
  title: 'Quarelle/UI Kit/Menu',
  id: 'tessera-ui-menu',
  args: { disabled: false, danger: true, closeOnSelect: true },
  argTypes: {
    disabled: { control: 'boolean' },
    danger: { control: 'boolean' },
    closeOnSelect: { control: 'boolean' },
  },
  render: (args: Args) => (
    <Stage>
      <Commands {...args} />
    </Stage>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>
export const MenuPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls('disabled', 'danger', 'closeOnSelect'),
}
export const MenuVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: () => (
    <Stage>
      <VariantGrid
        rows={[
          { label: 'Item', cells: [<Commands key="commands" />] },
          { label: 'Group', cells: [<Commands key="groups" grouped />] },
          { label: 'CheckboxItem', cells: [<Checks key="checks" />] },
          { label: 'RadioGroup', cells: [<Zoom key="radio" />] },
        ]}
      />
    </Stage>
  ),
}
export const MenuLongLabel: Story = {
  name: 'Long label',
  parameters: noControls(),
  render: function LongLabel() {
    const ru = useStoryLocale() === 'ru'
    const t = useCopy()
    const [comments, setComments] = useState(true)
    const [changes, setChanges] = useState(false)
    return (
      <Stage>
        <Example label={t.display}>
          <Menu.CheckboxItem checked={comments} onCheckedChange={setComments}>
            {ru
              ? 'Показывать комментарии на полях'
              : 'Show comments in the margins'}
          </Menu.CheckboxItem>
          <Menu.CheckboxItem checked={changes} onCheckedChange={setChanges}>
            {ru
              ? 'Выделять изменения, внесённые после последнего просмотра документа'
              : 'Highlight changes made since you last viewed the document'}
          </Menu.CheckboxItem>
        </Example>
      </Stage>
    )
  },
}
export const MenuKeyboard: Story = {
  name: 'Keyboard',
  parameters: noControls(),
  render: () => (
    <Stage>
      <Commands grouped />
    </Stage>
  ),
}
export const MenuCheckboxes: Story = {
  name: 'Checkboxes',
  parameters: noControls(),
  render: () => (
    <Stage>
      <Checks />
    </Stage>
  ),
}
export const MenuRadio: Story = {
  name: 'Radio',
  parameters: noControls(),
  render: () => (
    <Stage>
      <Zoom />
    </Stage>
  ),
}
export const MenuSections: Story = {
  name: 'Sections',
  parameters: noControls(),
  render: () => (
    <Stage>
      <Sections />
    </Stage>
  ),
}
function Favorites() {
  const ru = useStoryLocale() === 'ru'
  const [pinned, setPinned] = useState(true)
  return (
    <Menu>
      <Menu.Trigger>
        <Button>{ru ? 'Документ' : 'Document'}</Button>
      </Menu.Trigger>
      <Menu.Content>
        {pinned && (
          <Menu.Section id="favorites" title={ru ? 'Избранное' : 'Favorites'}>
            <Menu.Item closeOnSelect={false} onSelect={() => setPinned(false)}>
              {ru ? 'Открепить отчёт' : 'Unpin report'}
            </Menu.Item>
          </Menu.Section>
        )}
        <Menu.Item
          disabled={pinned}
          closeOnSelect={false}
          onSelect={() => setPinned(true)}
        >
          {ru ? 'Закрепить отчёт' : 'Pin report'}
        </Menu.Item>
      </Menu.Content>
    </Menu>
  )
}

function DocumentActions({ paragraphs }: { paragraphs: string[] }) {
  const ru = useStoryLocale() === 'ru'
  const [archived, setArchived] = useState(false)
  return (
    <div
      role="region"
      aria-label={ru ? 'Отчёт' : 'Report'}
      tabIndex={0}
      style={{ maxHeight: 160, overflow: 'auto', padding: 8 }}
    >
      <div style={{ display: 'flex', gap: 8 }}>
        <Menu>
          <Menu.Trigger>
            <Button disabled={archived}>{ru ? 'Документ' : 'Document'}</Button>
          </Menu.Trigger>
          <Menu.Content>
            <Menu.Item onSelect={() => setArchived(true)}>
              {ru ? 'В архив' : 'Archive'}
            </Menu.Item>
          </Menu.Content>
        </Menu>
        {archived && (
          <Button onClick={() => setArchived(false)}>
            {ru ? 'Вернуть из архива' : 'Restore'}
          </Button>
        )}
      </div>
      {paragraphs.map(text => (
        <p key={text}>{text}</p>
      ))}
    </div>
  )
}
function Report() {
  const ru = useStoryLocale() === 'ru'
  const paragraphs = Array.from({ length: 10 }, (_, i) =>
    ru
      ? 'Раздел ' + (i + 1) + ' · Итоги месяца'
      : 'Section ' + (i + 1) + ' · Monthly summary',
  )
  return (
    <div style={{ ...storyCaption, width: 360, maxWidth: '100%' }}>
      <DocumentActions paragraphs={paragraphs} />
    </div>
  )
}
export const MenuSectionChanges: Story = {
  name: 'Section changes',
  parameters: noControls(),
  render: () => (
    <Stage>
      <Favorites />
    </Stage>
  ),
}
export const MenuFocusReturn: Story = {
  name: 'Focus return',
  parameters: noControls(),
  render: () => (
    <Stage>
      <Report />
    </Stage>
  ),
}
export const MenuSectionLoading: Story = {
  name: 'Section loading',
  parameters: noControls(),
  render: () => (
    <Stage>
      <SectionLoading />
    </Stage>
  ),
}
export const MenuActions: Story = {
  name: 'Actions',
  parameters: noControls(),
  render: () => (
    <Stage>
      <Actions />
    </Stage>
  ),
}
