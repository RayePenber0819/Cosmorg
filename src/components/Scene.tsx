import { Canvas, type ThreeEvent } from '@react-three/fiber'
import { Html, OrbitControls, Stars } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'
import type { CosmorgData, Island, Person, Planet, Selection } from '../types'

const stop = (event: ThreeEvent<MouseEvent>) => event.stopPropagation()

function PersonMesh({ person, selected, onSelect }: { person: Person; selected: boolean; onSelect: () => void }) {
  return (
    <group position={[person.position[0], 0.26, person.position[2]]} scale={selected ? 1.25 : 1} onClick={(e) => { stop(e); onSelect() }}>
      <mesh position={[0, 0.28, 0]} castShadow><sphereGeometry args={[0.11, 12, 10]} /><meshStandardMaterial color="#ffd4b8" emissive={selected ? '#ffffff' : '#000000'} emissiveIntensity={0.18} /></mesh>
      <mesh position={[0, 0.06, 0]} castShadow><cylinderGeometry args={[0.1, 0.14, 0.34, 10]} /><meshStandardMaterial color={person.color} emissive={selected ? person.color : '#000000'} emissiveIntensity={selected ? 0.7 : 0} /></mesh>
      {selected && <Html center position={[0, 0.58, 0]} distanceFactor={8}><span className="scene-label">{person.name}</span></Html>}
    </group>
  )
}

function IslandMesh({ island, people, selection, onSelect }: { island: Island; people: Person[]; selection: Selection; onSelect: (selection: Selection) => void }) {
  const normal = useMemo(() => new THREE.Vector3(...island.position).normalize(), [island.position])
  const position = useMemo(() => normal.clone().multiplyScalar(3.12), [normal])
  const quaternion = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal), [normal])
  const selected = selection?.type === 'island' && selection.id === island.id
  return (
    <group position={position} quaternion={quaternion}>
      <mesh scale={selected ? [1.12, 1.12, 1.12] : 1} castShadow receiveShadow onClick={(e) => { stop(e); onSelect({ type: 'island', id: island.id }) }}>
        <sphereGeometry args={[0.62, 9, 6]} /><meshStandardMaterial color={island.color} roughness={0.8} emissive={selected ? island.color : '#000000'} emissiveIntensity={selected ? 0.55 : 0} />
      </mesh>
      <mesh position={[0, -0.29, 0]} scale={[0.72, 0.28, 0.72]}><coneGeometry args={[0.55, 1, 8]} /><meshStandardMaterial color="#594337" roughness={1} /></mesh>
      {people.map((person) => <PersonMesh key={person.id} person={person} selected={selection?.type === 'person' && selection.id === person.id} onSelect={() => onSelect({ type: 'person', id: person.id })} />)}
      {selected && <Html center position={[0, 0.9, 0]} distanceFactor={8}><span className="scene-label">{island.name}</span></Html>}
    </group>
  )
}

function PlanetMesh({ planet, islands, people, selection, onSelect }: { planet: Planet; islands: Island[]; people: Person[]; selection: Selection; onSelect: (selection: Selection) => void }) {
  const selected = selection?.type === 'planet' && selection.id === planet.id
  return (
    <group>
      <mesh scale={selected ? 1.04 : 1} receiveShadow onClick={(e) => { stop(e); onSelect({ type: 'planet', id: planet.id }) }}>
        <sphereGeometry args={[2.75, 40, 32]} />
        <meshStandardMaterial color={planet.color} roughness={0.72} metalness={0.08} emissive={planet.color} emissiveIntensity={selected ? 0.3 : 0.08} />
      </mesh>
      <mesh scale={2.82}><sphereGeometry args={[1, 24, 18]} /><meshBasicMaterial color={planet.color} transparent opacity={selected ? 0.14 : 0.05} side={THREE.BackSide} /></mesh>
      {islands.map((island) => <IslandMesh key={island.id} island={island} people={people.filter((person) => person.islandId === island.id)} selection={selection} onSelect={onSelect} />)}
    </group>
  )
}

export function Scene({ data, planet, selection, onSelect }: { data: CosmorgData; planet: Planet | null; selection: Selection; onSelect: (selection: Selection) => void }) {
  const islands = planet ? data.islands.filter((item) => item.planetId === planet.id) : []
  const validIslandIds = new Set(islands.map((item) => item.id))
  const people = data.people.filter((item) => validIslandIds.has(item.islandId))
  return (
    <main className="scene-wrap">
      <Canvas camera={{ position: [7, 4.8, 7], fov: 42, near: 0.1, far: 100 }} shadows dpr={[1, 1.5]} onPointerMissed={() => onSelect(null)}>
        <color attach="background" args={['#030611']} />
        <ambientLight intensity={0.7} />
        <directionalLight position={[6, 8, 5]} intensity={2.1} color="#dbeafe" castShadow />
        <pointLight position={[-5, -2, -5]} intensity={1.3} color="#7c3aed" />
        <Stars radius={45} depth={25} count={1300} factor={3} saturation={0.35} fade speed={0.15} />
        {planet && <PlanetMesh planet={planet} islands={islands} people={people} selection={selection} onSelect={onSelect} />}
        <OrbitControls makeDefault enablePan={false} minDistance={5.2} maxDistance={18} minPolarAngle={0.12} maxPolarAngle={Math.PI - 0.12} />
      </Canvas>
      {!planet && <div className="scene-empty"><span>◎</span><p>星を作成または選択してください</p></div>}
      <div className="scene-help">ドラッグで回転 · ホイールで拡大縮小</div>
    </main>
  )
}
