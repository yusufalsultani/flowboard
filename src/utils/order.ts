import type { Card, TaskList } from '@/types'

/** Sort cards of one list by position, then creation time as a tiebreaker. */
export function sortCards(cards: Card[]): Card[] {
  return [...cards].sort(
    (a, b) =>
      a.position - b.position ||
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
  )
}

export function groupCardsByList(cards: Card[]): Record<string, Card[]> {
  const grouped: Record<string, Card[]> = {}
  for (const card of cards) {
    ;(grouped[card.list_id] ??= []).push(card)
  }
  for (const listId of Object.keys(grouped)) {
    grouped[listId] = sortCards(grouped[listId])
  }
  return grouped
}

/** Re-number cards of one list from 0..n-1, keeping their current order. */
export function normalizeListCards(cards: Card[], listId: string): Card[] {
  const inList = sortCards(cards.filter((card) => card.list_id === listId))
  const order = new Map(inList.map((card, index) => [card.id, index]))
  return cards.map((card) =>
    card.list_id === listId ? { ...card, position: order.get(card.id) ?? card.position } : card,
  )
}

/** Re-number cards in every list from 0..n-1 based on their current order. */
export function normalizeAllCards(cards: Card[]): Card[] {
  const grouped = groupCardsByList(cards)
  const order = new Map<string, number>()
  for (const listCards of Object.values(grouped)) {
    listCards.forEach((card, index) => order.set(card.id, index))
  }
  return cards.map((card) => {
    const nextPosition = order.get(card.id)
    return nextPosition === undefined || nextPosition === card.position
      ? card
      : { ...card, position: nextPosition }
  })
}

/** Re-number lists from 0..n-1 in their current array order. */
export function normalizeLists(lists: TaskList[]): TaskList[] {
  return lists.map((list, index) => (list.position === index ? list : { ...list, position: index }))
}

/** Move an item inside an array from one index to another. */
export function moveItem<T>(items: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) {
    return items
  }
  const next = [...items]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

/**
 * Called while dragging a card over another list. Moves the card into the
 * target list at the hovered position and keeps both lists numbered 0..n-1.
 */
export function moveCardBetweenLists(
  cards: Card[],
  activeId: string,
  overId: string,
  overContainer: string,
): Card[] {
  const activeCard = cards.find((card) => card.id === activeId)
  if (!activeCard) return cards
  const activeContainer = activeCard.list_id
  if (activeContainer === overContainer) return cards

  const moved: Card = { ...activeCard, list_id: overContainer }
  const next = cards.map((card) => (card.id === activeId ? moved : card))

  const siblings = sortCards(
    next.filter((card) => card.list_id === overContainer && card.id !== activeId),
  )
  let insertAt = siblings.length
  if (overId !== overContainer) {
    const overIndex = siblings.findIndex((card) => card.id === overId)
    if (overIndex !== -1) insertAt = overIndex
  }

  const reordered = [...siblings.slice(0, insertAt), moved, ...siblings.slice(insertAt)]
  const positions = new Map(reordered.map((card, index) => [card.id, index]))
  const positioned = next.map((card) =>
    card.list_id === overContainer
      ? { ...card, position: positions.get(card.id) ?? card.position }
      : card,
  )

  return normalizeListCards(positioned, activeContainer)
}

/** True when any card changed its list or position between two states. */
export function cardOrderChanged(previous: Card[], next: Card[]): boolean {
  if (previous.length !== next.length) return true
  const before = new Map(previous.map((card) => [card.id, card]))
  return next.some((card) => {
    const old = before.get(card.id)
    return !old || old.list_id !== card.list_id || old.position !== card.position
  })
}

/** A list is treated as the "finished" column when its title is Done or Completed. */
export function isCompletionList(title: string | undefined): boolean {
  return /^(done|completed)$/i.test((title ?? '').trim())
}
