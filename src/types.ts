export type Vector3Tuple = [number, number, number]

export type Planet = {
  id: string
  name: string
  description: string
  color: string
  createdAt: string
  updatedAt: string
}

export type Island = {
  id: string
  planetId: string
  name: string
  description: string
  color: string
  position: Vector3Tuple
  createdAt: string
  updatedAt: string
}

export type Person = {
  id: string
  islandId: string
  name: string
  role: string
  description: string
  color: string
  position: Vector3Tuple
  createdAt: string
  updatedAt: string
}

export type CosmorgData = { planets: Planet[]; islands: Island[]; people: Person[] }
export type EntityType = 'planet' | 'island' | 'person'
export type Selection = { type: EntityType; id: string } | null
export type Entity = Planet | Island | Person
