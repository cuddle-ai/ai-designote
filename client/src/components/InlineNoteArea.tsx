import { useState, useRef, useEffect } from 'react'

interface Props {
  note: string
  onChange: (note: string) => void
}

export function InlineNoteArea({ note, onChange }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(note)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => { setDraft(note) }, [note])

  function handleBlur() {
    setEditing(false)
    if (draft !== note) onChange(draft)
  }

  useEffect(() => {
    if (editing) {
      const el = textareaRef.current
      if (el) {
        el.focus()
        el.selectionStart = el.selectionEnd = el.value.length
      }
    }
  }, [editing])

  if (editing) {
    return (
      <textarea
        ref={textareaRef}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={handleBlur}
        className="font-caveat w-full bg-transparent resize-none outline-none leading-relaxed"
        style={{ color: 'var(--text-primary)', fontSize: 14, minHeight: 60 }}
      />
    )
  }

  return (
    <div
      className="cursor-pointer font-caveat leading-relaxed whitespace-pre-wrap"
      style={{
        color: note ? 'var(--text-primary)' : 'var(--text-secondary)',
        fontSize: 14,
        minHeight: 60,
      }}
      onClick={() => setEditing(true)}
    >
      {note || 'Tap to write something...'}
    </div>
  )
}
