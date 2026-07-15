import { useState } from 'react'
import type { Entity, EntityType } from '../types'
import { EntityForm } from './EntityForm'

const title = { planet: '星 / 会社', island: '島 / 部署', person: '人 / 社員' }

type Props = { type?: EntityType; entity: Entity | null; onUpdate: (values: Record<string, string>) => void; onDelete: () => void }

export function DetailPanel({ type, entity, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState(false)
  if (!type || !entity) return <aside className="details"><div className="empty-state"><span>✦</span><h2>オブジェクトを選択</h2><p>一覧または3Dビューから星・島・人を選択してください。</p></div></aside>
  const created = new Date(entity.createdAt).toLocaleString('ja-JP')
  const updated = new Date(entity.updatedAt).toLocaleString('ja-JP')
  return (
    <aside className="details panel-scroll">
      <div className="detail-title"><div><span className="eyebrow">{title[type]}</span><h2>{entity.name}</h2></div><span className="color-swatch" style={{ background: entity.color }} /></div>
      {editing ? <EntityForm key={entity.updatedAt} type={type} entity={entity} onCancel={() => setEditing(false)} onSubmit={(values) => { onUpdate(values); setEditing(false) }} /> : <>
        {type === 'person' && 'role' in entity && <div className="detail-block"><span>役職</span><p>{entity.role}</p></div>}
        <div className="detail-block"><span>説明</span><p>{entity.description || '説明はありません'}</p></div>
        <div className="detail-block compact"><span>ID</span><code>{entity.id}</code></div>
        <div className="detail-block compact"><span>作成日時</span><p>{created}</p><span>更新日時</span><p>{updated}</p></div>
        <div className="detail-actions"><button className="button button-primary" onClick={() => setEditing(true)}>編集</button><button className="button button-ghost danger" onClick={onDelete}>削除</button></div>
      </>}
    </aside>
  )
}
