import type { CosmorgData, EntityType, Selection } from '../types'

type Props = {
  data: CosmorgData
  selection: Selection
  planetId?: string
  islandId?: string
  onSelect: (selection: Selection) => void
  onAdd: (type: EntityType) => void
}

function Section({ title, type, items, selectedId, disabled, emptyText, onSelect, onAdd }: {
  title: string; type: EntityType; items: { id: string; name: string; subtitle?: string }[]; selectedId?: string; disabled?: boolean; emptyText: string
  onSelect: (selection: Selection) => void; onAdd: (type: EntityType) => void
}) {
  return (
    <section className="nav-section">
      <div className="section-heading"><h2>{title}<span>{items.length}</span></h2><button className="icon-button" disabled={disabled} onClick={() => onAdd(type)} aria-label={`${title}を追加`}>＋</button></div>
      <div className="entity-list">
        {items.map((item) => (
          <button key={item.id} className={`entity-row ${selectedId === item.id ? 'active' : ''}`} onClick={() => onSelect({ type, id: item.id })}>
            <span className={`entity-dot ${type}`} />
            <span><b>{item.name}</b>{item.subtitle && <small>{item.subtitle}</small>}</span>
          </button>
        ))}
        {!items.length && <p className="empty-list">{emptyText}</p>}
      </div>
    </section>
  )
}

export function Sidebar({ data, selection, planetId, islandId, onSelect, onAdd }: Props) {
  const validPlanetIds = new Set(data.planets.map((item) => item.id))
  const islands = data.islands.filter((item) => validPlanetIds.has(item.planetId) && item.planetId === planetId)
  const validIslandIds = new Set(data.islands.filter((item) => validPlanetIds.has(item.planetId)).map((item) => item.id))
  const people = data.people.filter((item) => validIslandIds.has(item.islandId) && item.islandId === islandId)
  return (
    <aside className="sidebar panel-scroll">
      <Section title="星 / 会社" type="planet" items={data.planets} selectedId={selection?.type === 'planet' ? selection.id : planetId} emptyText="星がありません" onSelect={onSelect} onAdd={onAdd} />
      <Section title="島 / 部署" type="island" items={islands} selectedId={selection?.type === 'island' ? selection.id : islandId} disabled={!planetId} emptyText={planetId ? '島がありません' : '星を選択してください'} onSelect={onSelect} onAdd={onAdd} />
      <Section title="人 / 社員" type="person" items={people.map((item) => ({ ...item, subtitle: item.role }))} selectedId={selection?.type === 'person' ? selection.id : undefined} disabled={!islandId} emptyText={islandId ? '人がいません' : '島を選択してください'} onSelect={onSelect} onAdd={onAdd} />
    </aside>
  )
}
