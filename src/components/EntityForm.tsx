import { useState, type FormEvent } from 'react'
import type { Entity, EntityType } from '../types'

const labels = { planet: '星', island: '島', person: '人' }
const defaults = { planet: '#3978e8', island: '#34d399', person: '#67e8f9' }

type Props = { type: EntityType; entity?: Entity | null; submitLabel?: string; onSubmit: (values: Record<string, string>) => void; onCancel: () => void }

export function EntityForm({ type, entity, submitLabel = '保存', onSubmit, onCancel }: Props) {
  const [name, setName] = useState(entity?.name ?? '')
  const [role, setRole] = useState(entity && 'role' in entity ? entity.role : '')
  const [description, setDescription] = useState(entity?.description ?? '')
  const [color, setColor] = useState(entity?.color ?? defaults[type])
  const [error, setError] = useState('')

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim()) return setError(type === 'person' ? '氏名を入力してください' : `${labels[type]}の名前を入力してください`)
    if (type === 'person' && !role.trim()) return setError('役職を入力してください')
    onSubmit({ name, role, description, color })
  }

  return (
    <form className="entity-form" onSubmit={submit}>
      <label><span>{type === 'person' ? '氏名' : type === 'planet' ? '会社名' : '部署名'} <em>必須</em></span><input autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={60} /></label>
      {type === 'person' && <label><span>役職 <em>必須</em></span><input value={role} onChange={(e) => setRole(e.target.value)} maxLength={60} /></label>}
      <label><span>説明</span><textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} maxLength={500} /></label>
      <label><span>{type === 'person' ? 'キャラクター' : type === 'planet' ? '星' : '島'}の色</span><div className="color-field"><input type="color" value={color} onChange={(e) => setColor(e.target.value)} /><code>{color}</code></div></label>
      {error && <p className="form-error">{error}</p>}
      <div className="form-actions"><button type="button" className="button button-ghost" onClick={onCancel}>キャンセル</button><button className="button button-primary">{submitLabel}</button></div>
    </form>
  )
}
