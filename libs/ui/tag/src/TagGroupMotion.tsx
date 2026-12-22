import { animateUi } from '../../motion/src/animateUi'
import { Component, createRef } from 'react'
import { parseDuration } from '../../../runtime/dom/src/cssTime'
import type { Key } from '../../selection-model/src'
import styles from './Tag.module.css'

type LayoutProps = { items: readonly { value: Key }[]; editing?: boolean }

type Snapshot = {
  box: DOMRect
  fieldHeight?: number
  tags: Map<HTMLElement, DOMRect>
  duration: number
  easing: string
}

function positions(host: HTMLElement) {
  return new Map(
    Array.from(
      host.querySelectorAll<HTMLElement>(':scope > [data-tag]'),
      node => [node, node.getBoundingClientRect()] as const,
    ),
  )
}

// ADR 0310. Read positions before React mutates the group. Only the visual copies
// live in this layer, so keyboard navigation stays with the real tags.
export class TagGroupMotion extends Component<LayoutProps> {
  private layer = createRef<HTMLSpanElement>()
  private running = new Set<Animation>()

  private field() {
    return this.props.editing === undefined
      ? null
      : this.layer.current!.closest<HTMLElement>('[data-field-frame]')
  }

  getSnapshotBeforeUpdate(previous: LayoutProps): Snapshot | null | false {
    const { items, editing } = this.props
    if (
      editing === previous.editing &&
      (items === previous.items ||
        (items.length === previous.items.length &&
          items.every(
            (item, index) => item.value === previous.items[index]?.value,
          )))
    )
      return false
    const host = this.layer.current!.parentElement!
    if (!host.animate) return null
    const style = getComputedStyle(host)
    const duration = parseDuration(style.transitionDuration)
    if (!duration) return null
    const field = this.field()
    return {
      box: (field ? this.layer.current! : host).getBoundingClientRect(),
      fieldHeight: field?.getBoundingClientRect().height,
      tags: editing === previous.editing ? positions(host) : new Map(),
      duration,
      easing: style.transitionTimingFunction,
    }
  }

  private clear() {
    this.running.forEach(animation => animation.cancel())
    this.running.clear()
    this.layer.current?.replaceChildren()
  }

  componentWillUnmount() {
    this.clear()
  }

  componentDidUpdate(
    previous: LayoutProps,
    _: unknown,
    before: Snapshot | null | false,
  ) {
    if (before === false) return
    this.clear()
    if (!before) return
    const host = this.layer.current!.parentElement!
    const field = this.field()
    const box = (field ? this.layer.current! : host).getBoundingClientRect()
    const { duration, easing } = before
    const layout = {
      delay: (duration * 2) / 3,
      duration: (duration * 5) / 3,
      easing,
    }
    const enter = {
      delay: before.tags.size ? layout.delay + layout.duration * 0.6 : 0,
      duration: layout.duration * 0.4,
      easing: 'linear',
    }
    const play = (
      node: HTMLElement,
      frames: Keyframe[],
      timing: KeyframeAnimationOptions,
      remove = false,
    ) => {
      const animation = animateUi(node, frames, {
        ...timing,
        fill: remove ? 'both' : 'backwards',
      })
      if (!animation) {
        if (remove) node.remove()
        return
      }
      this.running.add(animation)
      animation.onfinish = () => {
        this.running.delete(animation)
        if (remove) node.remove()
      }
    }
    // The inline group uses display: contents. Its field owns the scrollport
    // and follows the caret immediately, independently of the tag stagger.
    if (field && before.fieldHeight !== undefined) {
      const height = field.getBoundingClientRect().height
      if (height !== before.fieldHeight) {
        const overflowY =
          field.scrollHeight > field.clientHeight ? 'scroll' : 'hidden'
        play(
          field,
          [
            { height: before.fieldHeight + 'px', overflowY },
            { height: height + 'px', overflowY },
          ],
          { duration, easing },
        )
      }
      if (previous.editing !== this.props.editing) return
    }
    const after = positions(host)
    const wrapping = new Set<HTMLElement>()
    for (const [node, rect] of after) {
      const old = before.tags.get(node)
      const dy = old ? old.top - before.box.top - (rect.top - box.top) : 0
      // A diagonal flight through the other row would cover several labels.
      if (!old || Math.abs(dy) > 1) {
        if (!node.matches(':focus-within')) {
          if (old) wrapping.add(node)
          play(node, [{ opacity: 0 }, { opacity: 1 }], enter)
        }
        continue
      }
      const dx = old.left - before.box.left - (rect.left - box.left)
      if (dx)
        play(
          node,
          [{ transform: `translateX(${dx}px)` }, { transform: 'none' }],
          layout,
        )
    }
    for (const [node, rect] of before.tags) {
      const moved = wrapping.has(node)
      if (after.has(node) && !moved) continue
      // Only a visual copy. The original has already left the focus order.
      const copy = node.cloneNode(true) as HTMLElement
      copy.inert = true
      copy.dataset.motionCopy = moved ? 'wrap' : 'exit'
      copy.removeAttribute('data-tag')
      copy.querySelectorAll('button').forEach(button => {
        const icon = button.ownerDocument.createElement('span')
        icon.className = button.className
        Object.assign(icon.dataset, button.dataset)
        icon.append(...button.childNodes)
        button.replaceWith(icon)
      })
      copy
        .querySelectorAll('[id]')
        .forEach(child => child.removeAttribute('id'))
      Object.assign(copy.style, {
        position: 'absolute',
        left: `${rect.left - before.box.left}px`,
        top: `${rect.top - before.box.top}px`,
        width: `${rect.width}px`,
      })
      this.layer.current!.append(copy)
      play(
        copy,
        [
          { opacity: 1, transform: 'none' },
          { opacity: 0, transform: moved ? 'none' : 'scale(0.86)' },
        ],
        { duration, easing: 'linear' },
        true,
      )
    }
    if (!field && before.box.height !== box.height) {
      play(
        host,
        [{ height: `${before.box.height}px` }, { height: `${box.height}px` }],
        layout,
      )
    }
  }

  render() {
    return <span ref={this.layer} className={styles.layer} aria-hidden="true" />
  }
}
