import type { CosmorgData, Island, Person, Planet, Vector3Tuple } from '../types'

export const STORAGE_KEY = 'cosmorg-data'

const now = '2026-01-01T09:00:00.000Z'

export const sampleData: CosmorgData = {
  planets: [{ id: 'planet-hikari', name: '光通信グループ', description: '人と事業がつながる組織の星', color: '#3978e8', createdAt: now, updatedAt: now }],
  islands: [
    { id: 'island-system', planetId: 'planet-hikari', name: 'システム企画部', description: '社内システムの企画・開発を担当', color: '#34d399', position: [0.2, 0.75, 0.63], createdAt: now, updatedAt: now },
    { id: 'island-sales', planetId: 'planet-hikari', name: '営業部', description: 'お客様の課題に向き合う営業チーム', color: '#f59e0b', position: [-0.72, 0.25, 0.65], createdAt: now, updatedAt: now }
  ],
  people: [
    { id: 'person-okada', islandId: 'island-system', name: '岡田', role: '部長', description: 'システム企画部を統括', color: '#67e8f9', position: [-0.28, 0, 0], createdAt: now, updatedAt: now },
    { id: 'person-yamada', islandId: 'island-system', name: '山田太郎', role: 'エンジニア', description: 'プロダクト開発を担当', color: '#a78bfa', position: [0.28, 0, 0.08], createdAt: now, updatedAt: now },
    { id: 'person-suzuki', islandId: 'island-sales', name: '鈴木花子', role: 'マネージャー', description: '法人営業を担当', color: '#fb7185', position: [0, 0, 0], createdAt: now, updatedAt: now }
  ]
}

const isString = (value: unknown): value is string => typeof value === 'string'
const isPosition = (value: unknown): value is Vector3Tuple => Array.isArray(value) && value.length === 3 && value.every((n) => typeof n === 'number' && Number.isFinite(n))
const isBase = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && ['id', 'name', 'description', 'color', 'createdAt', 'updatedAt'].every((key) => isString((value as Record<string, unknown>)[key]))
const isPlanet = (value: unknown): value is Planet => isBase(value)
const isIsland = (value: unknown): value is Island => isBase(value) && isString(value.planetId) && isPosition(value.position)
const isPerson = (value: unknown): value is Person => isBase(value) && isString(value.islandId) && isString(value.role) && isPosition(value.position)

const cloneSample = () => JSON.parse(JSON.stringify(sampleData)) as CosmorgData

export function loadData(): CosmorgData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return cloneSample()
    const value = JSON.parse(raw) as Partial<CosmorgData>
    if (!Array.isArray(value.planets) || !Array.isArray(value.islands) || !Array.isArray(value.people)) return cloneSample()
    return {
      planets: value.planets.filter(isPlanet),
      islands: value.islands.filter(isIsland),
      people: value.people.filter(isPerson)
    }
  } catch {
    return cloneSample()
  }
}

export function saveData(data: CosmorgData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.warn('Cosmorgのデータを保存できませんでした。', error)
  }
}

export const freshSampleData = cloneSample
