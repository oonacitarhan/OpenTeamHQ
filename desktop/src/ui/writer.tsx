import { t as uiText } from './i18n'
import { useLayoutEffect, useRef } from 'react'
import { Compartment, EditorState, Transaction } from '@codemirror/state'
import { EditorView, Decoration, keymap, placeholder } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { locate } from '../shared/review'
import type { Comment } from '../shared/model'

type Props = {
  value: string
  editable: boolean
  comments: Comment[]
  active: string
  jump: number
  edit: (body: string) => void
  select: (id: string) => void
  selected: (v: { from: number; to: number; text: string }) => void
  tooLong: () => void
}
function marks(p: Props) {
  const targets = p.comments.flatMap((c, i) => {
    const from = locate(c, p.value)
    if (from < 0) return []
    return [
      Decoration.mark({
        class: 'pin ' + c.severity + (p.active === c.id ? ' focused' : ''),
        attributes: { 'data-cid': c.id, title: 'Comment ' + (i + 1) + ' · ' + c.title },
      }).range(from, from + c.quote.length),
    ]
  })
  return EditorView.decorations.of(Decoration.set(targets, true))
}
const lock = (editable: boolean) => [
  EditorState.readOnly.of(!editable),
  EditorView.editable.of(editable),
]
export function Writer(props: Props) {
  const root = useRef<HTMLDivElement>(null),
    latest = useRef(props)
  latest.current = props
  const cm = useRef<EditorView | null>(null)
  const coloring = useRef(new Compartment())
  const editable = useRef(new Compartment())
  const markKey = JSON.stringify(props.comments.map((c) => [c.id, c.severity, c.quote, c.anchor]))
  useLayoutEffect(() => {
    const view = new EditorView({
      parent: root.current!,
      state: EditorState.create({
        doc: latest.current.value,
        extensions: [
          editable.current.of(lock(latest.current.editable)),
          coloring.current.of(marks(latest.current)),
          history(),
          keymap.of([...defaultKeymap, ...historyKeymap]),
          EditorView.lineWrapping,
          placeholder(uiText('Write here or paste your draft…')),
          EditorView.contentAttributes.of({
            'aria-label': uiText('Draft body'),
            spellcheck: 'false',
            autocorrect: 'off',
          }),
          EditorState.transactionFilter.of((tr) => {
            if (tr.newDoc.length <= 50000) return tr
            requestAnimationFrame(() => latest.current.tooLong())
            return []
          }),
          EditorView.updateListener.of((update) => {
            if (
              update.docChanged &&
              update.transactions.some((tr) => !tr.annotation(Transaction.remote))
            )
              latest.current.edit(update.state.doc.toString())
            if (update.selectionSet || update.docChanged) {
              const { from, to } = update.state.selection.main
              latest.current.selected({ from, to, text: update.state.sliceDoc(from, to) })
            }
          }),
          EditorView.domEventHandlers({
            click: (event) => {
              const id = (event.target as HTMLElement).closest('[data-cid]')?.getAttribute('data-cid')
              if (id) latest.current.select(id)
              return false
            },
          }),
        ],
      }),
    })
    cm.current = view
    return () => {
      view.destroy()
      cm.current = null
    }
  }, [])
  useLayoutEffect(() => {
    const view = cm.current!
    const changed = view.state.doc.toString() !== props.value
    view.dispatch({
      changes: changed ? { from: 0, to: view.state.doc.length, insert: props.value } : undefined,
      effects: [
        coloring.current.reconfigure(marks(latest.current)),
        editable.current.reconfigure(lock(props.editable)),
      ],
      annotations: [Transaction.remote.of(true), Transaction.addToHistory.of(false)],
    })
  }, [props.value, markKey, props.active, props.editable])
  useLayoutEffect(() => {
    if (!props.jump || !props.active) return
    const c = latest.current.comments.find((c) => c.id === latest.current.active)
    if (!c) return
    const pos = locate(c, latest.current.value)
    const view = cm.current!
    if (pos >= 0) view.dispatch({ effects: EditorView.scrollIntoView(pos, { y: 'center' }) })
  }, [props.jump])
  return <div className="writer" ref={root} />
}
