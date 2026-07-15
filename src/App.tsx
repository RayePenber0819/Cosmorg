import { useState } from 'react'
import { DetailPanel } from './components/DetailPanel'
import { EntityForm } from './components/EntityForm'
import { Header } from './components/Header'
import { Scene } from './components/Scene'
import { Sidebar } from './components/Sidebar'
import { useCosmoStore } from './hooks/useCosmoStore'
import type { EntityType } from './types'

const names = { planet: '星', island: '島', person: '人' }

export default function App() {
  const store = useCosmoStore()
  const [creating, setCreating] = useState<EntityType | null>(null)

  const reset = () => {
    if (window.confirm('すべてのデータを削除し、サンプルデータに戻しますか？')) store.reset()
  }
  const remove = () => {
    if (!store.selection || !store.selected) return
    if (window.confirm(`「${store.selected.name}」を削除しますか？\n関連するデータも削除されます。`)) store.deleteEntity(store.selection.type, store.selection.id)
  }

  return (
    <div className="app-shell">
      <Header companyName={store.selectedPlanet?.name} onReset={reset} />
      <div className="workspace">
        <Sidebar data={store.data} selection={store.selection} planetId={store.selectedPlanet?.id} islandId={store.selectedIslandId} onSelect={store.select} onAdd={setCreating} />
        <Scene data={store.data} planet={store.selectedPlanet} selection={store.selection} onSelect={store.select} />
        <DetailPanel type={store.selection?.type} entity={store.selected} onUpdate={(values) => store.selection && store.updateEntity(store.selection.type, store.selection.id, values)} onDelete={remove} />
      </div>
      {creating && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setCreating(null) }}>
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div className="modal-heading"><div><span className="eyebrow">新規登録</span><h2 id="modal-title">{names[creating]}を追加</h2></div><button className="icon-button" onClick={() => setCreating(null)}>×</button></div>
          <EntityForm type={creating} submitLabel="追加" onCancel={() => setCreating(null)} onSubmit={(values) => { store.addEntity(creating, values); setCreating(null) }} />
        </div>
      </div>}
    </div>
  )
}
