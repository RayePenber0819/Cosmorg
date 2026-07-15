import { useEffect, useMemo, useState } from 'react'
import { freshSampleData, loadData, saveData } from '../data/storage'
import type { CosmorgData, Entity, EntityType, Island, Person, Planet, Selection } from '../types'

const randomSurfacePosition = (index: number): [number, number, number] => {
  const y = 1 - ((index * 0.47 + 0.2) % 1) * 2
  const angle = index * 2.4 + 0.6
  const radius = Math.sqrt(1 - y * y)
  return [Math.cos(angle) * radius, y, Math.sin(angle) * radius]
}

export function useCosmoStore() {
  const [data, setData] = useState<CosmorgData>(loadData)
  const [selection, setSelection] = useState<Selection>(() => data.planets[0] ? { type: 'planet', id: data.planets[0].id } : null)

  useEffect(() => saveData(data), [data])

  const selected = useMemo<Entity | null>(() => {
    if (!selection) return null
    const list = selection.type === 'planet' ? data.planets : selection.type === 'island' ? data.islands : data.people
    return list.find((item) => item.id === selection.id) ?? null
  }, [data, selection])

  const selectedPlanetId = (() => {
    if (!selection) return undefined
    if (selection.type === 'planet') return selection.id
    if (selection.type === 'island') return data.islands.find((item) => item.id === selection.id)?.planetId
    const islandId = data.people.find((person) => person.id === selection.id)?.islandId
    return data.islands.find((item) => item.id === islandId)?.planetId
  })()
  const selectedIslandId = selection?.type === 'island' ? selection.id : selection?.type === 'person' ? data.people.find((person) => person.id === selection.id)?.islandId : undefined
  const selectedPlanet = data.planets.find((item) => item.id === selectedPlanetId) ?? data.planets[0] ?? null

  const addEntity = (type: EntityType, values: Record<string, string>) => {
    const id = crypto.randomUUID()
    const timestamp = new Date().toISOString()
    if (type === 'planet') {
      const entity: Planet = { id, name: values.name.trim(), description: values.description.trim(), color: values.color, createdAt: timestamp, updatedAt: timestamp }
      setData((current) => ({ ...current, planets: [...current.planets, entity] }))
    } else if (type === 'island' && selectedPlanet) {
      const count = data.islands.filter((item) => item.planetId === selectedPlanet.id).length
      const entity: Island = { id, planetId: selectedPlanet.id, name: values.name.trim(), description: values.description.trim(), color: values.color, position: randomSurfacePosition(count), createdAt: timestamp, updatedAt: timestamp }
      setData((current) => ({ ...current, islands: [...current.islands, entity] }))
    } else if (type === 'person' && selectedIslandId) {
      const count = data.people.filter((item) => item.islandId === selectedIslandId).length
      const angle = count * 2.3
      const entity: Person = { id, islandId: selectedIslandId, name: values.name.trim(), role: values.role.trim(), description: values.description.trim(), color: values.color, position: [Math.cos(angle) * 0.28, 0, Math.sin(angle) * 0.2], createdAt: timestamp, updatedAt: timestamp }
      setData((current) => ({ ...current, people: [...current.people, entity] }))
    } else return
    setSelection({ type, id })
  }

  const updateEntity = (type: EntityType, id: string, values: Record<string, string>) => {
    const updatedAt = new Date().toISOString()
    setData((current) => {
      const key = type === 'planet' ? 'planets' : type === 'island' ? 'islands' : 'people'
      return { ...current, [key]: current[key].map((entity) => entity.id === id ? { ...entity, name: values.name.trim(), description: values.description.trim(), color: values.color, ...(type === 'person' ? { role: values.role.trim() } : {}), updatedAt } : entity) }
    })
  }

  const deleteEntity = (type: EntityType, id: string) => {
    setData((current) => {
      if (type === 'planet') {
        const islandIds = new Set(current.islands.filter((item) => item.planetId === id).map((item) => item.id))
        return { planets: current.planets.filter((item) => item.id !== id), islands: current.islands.filter((item) => item.planetId !== id), people: current.people.filter((item) => !islandIds.has(item.islandId)) }
      }
      if (type === 'island') return { ...current, islands: current.islands.filter((item) => item.id !== id), people: current.people.filter((item) => item.islandId !== id) }
      return { ...current, people: current.people.filter((item) => item.id !== id) }
    })
    setSelection(null)
  }

  const reset = () => {
    const next = freshSampleData()
    setData(next)
    setSelection(next.planets[0] ? { type: 'planet', id: next.planets[0].id } : null)
  }

  return { data, selection, selected, selectedPlanet, selectedPlanetId, selectedIslandId, select: setSelection, addEntity, updateEntity, deleteEntity, reset }
}
