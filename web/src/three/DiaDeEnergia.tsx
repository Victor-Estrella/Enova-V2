import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

type Props = { progresso: RefObject<number>; ativo: boolean; parado: boolean }

/** Altura do sol de 0 (horizonte) a 1 (meio-dia). */
export const alturaDoSol = (p: number) => Math.sin(Math.PI * Math.min(Math.max(p, 0), 1))

// cores do céu: horizonte e zênite, ao amanhecer e ao meio-dia
const ceu = {
  horizonteAlvorada: new THREE.Color('#ffb27a'),
  zeniteAlvorada: new THREE.Color('#3d5b8f'),
  horizonteDia: new THREE.Color('#d8f0fb'),
  zeniteDia: new THREE.Color('#3f9be0'),
}

/** Ruído suave e barato, suficiente para colinas. */
function ruido(x: number, z: number) {
  return Math.sin(x * 0.11 + Math.cos(z * 0.07) * 2) * Math.cos(z * 0.09 - x * 0.03) + 0.5 * Math.sin(x * 0.23 + z * 0.19)
}

/** Plano no centro, onde fica a fazenda solar, e colinas ao fundo. */
function alturaTerreno(x: number, z: number) {
  const plano = THREE.MathUtils.smoothstep(Math.hypot(x * 0.7, z + 4), 7, 17)
  return ruido(x, z) * 1.3 * plano + (z < -14 ? (-z - 14) * 0.07 * plano : 0)
}

function Ceu({ cores }: { cores: { horizonte: THREE.Color; zenite: THREE.Color } }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { horizonte: { value: cores.horizonte }, zenite: { value: cores.zenite } },
        vertexShader: `varying vec3 vPos;
          void main() { vPos = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `uniform vec3 horizonte; uniform vec3 zenite; varying vec3 vPos;
          void main() { float t = pow(clamp(vPos.y, 0.0, 1.0), 0.55); gl_FragColor = vec4(mix(horizonte, zenite, t), 1.0); }`,
      }),
    [cores]
  )
  return (
    <mesh material={material} renderOrder={-1}>
      <sphereGeometry args={[150, 32, 16]} />
    </mesh>
  )
}

/** Brilho radial do sol, desenhado num canvas. */
function useBrilho() {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')!
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128)
    grad.addColorStop(0, 'rgba(255,250,225,1)')
    grad.addColorStop(0.12, 'rgba(255,236,170,1)')
    grad.addColorStop(0.2, 'rgba(255,214,120,0.55)')
    grad.addColorStop(0.5, 'rgba(255,190,100,0.12)')
    grad.addColorStop(1, 'rgba(255,190,100,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 256, 256)
    const textura = new THREE.CanvasTexture(c)
    textura.colorSpace = THREE.SRGBColorSpace
    return textura
  }, [])
}

function Terreno() {
  const geometria = useMemo(() => {
    const g = new THREE.PlaneGeometry(160, 160, 140, 140)
    g.rotateX(-Math.PI / 2)
    const pos = g.attributes.position
    const cores = new Float32Array(pos.count * 3)
    const claro = new THREE.Color('#7cbf6a')
    const escuro = new THREE.Color('#3f8a4f')
    const cor = new THREE.Color()
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i)
      const y = alturaTerreno(x, z)
      pos.setY(i, y)
      cor.lerpColors(escuro, claro, THREE.MathUtils.clamp(0.55 + ruido(x * 2.3, z * 2.3) * 0.25 + y * 0.05, 0, 1))
      cor.toArray(cores, i * 3)
    }
    g.setAttribute('color', new THREE.BufferAttribute(cores, 3))
    g.computeVertexNormals()
    return g
  }, [])
  return (
    <mesh geometry={geometria} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.95} />
    </mesh>
  )
}

function Arvores() {
  const copa = useRef<THREE.InstancedMesh>(null)
  const tronco = useRef<THREE.InstancedMesh>(null)
  const posicoes = useMemo(() => {
    const lista: [number, number, number, number][] = []
    let semente = 7
    const aleatorio = () => (semente = (semente * 16807) % 2147483647) / 2147483647
    while (lista.length < 90) {
      const x = (aleatorio() - 0.5) * 70
      const z = 2 - aleatorio() * 45
      if (Math.abs(x) < 15 && z > -14) continue // deixa a fazenda livre
      lista.push([x, alturaTerreno(x, z), z, 0.55 + aleatorio() * 0.6])
    }
    return lista
  }, [])

  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    posicoes.forEach(([x, y, z, s], i) => {
      copa.current!.setMatrixAt(i, m.compose(new THREE.Vector3(x, y + 1.1 * s, z), q, new THREE.Vector3(s, s * 1.25, s)))
      tronco.current!.setMatrixAt(i, m.compose(new THREE.Vector3(x, y + 0.3 * s, z), q, new THREE.Vector3(s, s, s)))
    })
    copa.current!.instanceMatrix.needsUpdate = true
    tronco.current!.instanceMatrix.needsUpdate = true
  }, [posicoes])

  return (
    <>
      <instancedMesh ref={copa} args={[undefined, undefined, posicoes.length]} castShadow>
        <icosahedronGeometry args={[0.75, 0]} />
        <meshStandardMaterial color="#2f7a46" flatShading roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={tronco} args={[undefined, undefined, posicoes.length]}>
        <cylinderGeometry args={[0.08, 0.12, 0.6, 6]} />
        <meshStandardMaterial color="#6b4f36" />
      </instancedMesh>
    </>
  )
}

function Nuvens({ vento }: { vento: RefObject<number> }) {
  const grupo = useRef<THREE.Group>(null)
  const nuvens = [
    [-22, 17, -55, 1.4],
    [6, 21, -70, 1.8],
    [28, 15, -50, 1.2],
    [-40, 23, -80, 2],
    [44, 20, -75, 1.5],
  ]
  useFrame((_, dt) => {
    grupo.current?.children.forEach((n) => {
      n.position.x += dt * (0.3 + vento.current * 0.25)
      if (n.position.x > 60) n.position.x = -60
    })
  })
  return (
    <group ref={grupo}>
      {nuvens.map(([x, y, z, s]) => (
        <group key={x} position={[x, y, z]} scale={s}>
          {[[0, 0, 0, 2.2], [2.2, -0.4, 0.3, 1.6], [-2.1, -0.5, 0, 1.5], [0.9, 0.9, -0.4, 1.4]].map(([cx, cy, cz, r], i) => (
            <mesh key={i} position={[cx, cy, cz]}>
              <sphereGeometry args={[r, 12, 10]} />
              <meshStandardMaterial color="#ffffff" roughness={1} emissive="#ffffff" emissiveIntensity={0.3} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

/** Modelos feitos no Blender (modelos/modelos.py). */
function Turbinas({ vento, emPe }: { vento: RefObject<number>; emPe: boolean }) {
  const modelo = useLoader(GLTFLoader, '/models/turbina.glb')
  const lista = useMemo(() => {
    const posicoes: [number, number, number][] = emPe
      ? [[-5, -16, 2.6], [5, -20, 2.9], [-1, -28, 2.7], [9, -30, 2.6]]
      : [[-16, -17, 2.7], [-7, -23, 3], [3, -19, 2.8], [12, -24, 3], [21, -18, 2.6], [-24, -27, 2.8]]
    return posicoes.map(([x, z, s], i) => {
      const cena = modelo.scene.clone(true)
      cena.traverse((o) => { o.castShadow = true })
      cena.position.set(x, alturaTerreno(x, z) - 0.1, z)
      cena.scale.setScalar(s)
      cena.rotation.y = Math.PI + (i % 2 ? 0.25 : -0.2) // o rotor olha para a câmera
      const rotor = cena.getObjectByName('Rotor')!
      rotor.rotation.z = i * 0.7
      return { cena, rotor, ritmo: 0.85 + (i % 3) * 0.12 }
    })
  }, [modelo, emPe])

  useFrame((_, dt) => lista.forEach(({ rotor, ritmo }) => { rotor.rotation.z += dt * vento.current * ritmo }))
  return <>{lista.map(({ cena }) => <primitive key={cena.uuid} object={cena} />)}</>
}

function Fazenda({ inclinacao, emPe }: { inclinacao: RefObject<number>; emPe: boolean }) {
  const modelo = useLoader(GLTFLoader, '/models/painel.glb')
  const placas = useMemo(() => {
    const colunas = emPe ? [-2.9, 0, 2.9] : [-6, -3, 0, 3, 6]
    const linhas = emPe ? [-7, -4.4, -1.8] : [-7, -4.4, -1.8]
    return colunas.flatMap((x) =>
      linhas.map((z) => {
        const cena = modelo.scene.clone(true)
        cena.traverse((o) => { o.castShadow = true; o.receiveShadow = true })
        cena.position.set(x, 0, z)
        cena.rotation.y = Math.PI / 2 // tubo no sentido norte-sul: a placa segue o sol de leste a oeste
        return { cena, placa: cena.getObjectByName('Placa')! }
      })
    )
  }, [modelo, emPe])

  useFrame(() => placas.forEach(({ placa }) => { placa.rotation.x = inclinacao.current }))
  return <>{placas.map(({ cena }) => <primitive key={cena.uuid} object={cena} />)}</>
}

function Cena({ progresso, parado }: Omit<Props, 'ativo'>) {
  const sol = useRef<THREE.Sprite>(null)
  const luz = useRef<THREE.DirectionalLight>(null)
  const ambiente = useRef<THREE.HemisphereLight>(null)
  const vento = useRef(1)
  const inclinacao = useRef(0)
  const suave = useRef(progresso.current)
  const cores = useMemo(() => ({ horizonte: new THREE.Color(), zenite: new THREE.Color() }), [])
  const direcao = useMemo(() => new THREE.Vector3(), [])
  const brilho = useBrilho()
  const { camera, scene, size } = useThree()
  const emPe = size.width < size.height

  useLayoutEffect(() => {
    scene.fog = new THREE.Fog('#ffffff', 25, 120)
  }, [scene])

  useFrame((_, dt) => {
    suave.current = THREE.MathUtils.damp(suave.current, progresso.current, 3.5, dt)
    const p = suave.current
    const altura = alturaDoSol(p)
    const angulo = Math.PI * (1 - p) // leste (esquerda) para oeste (direita)

    // o disco do sol faz um arco mais baixo, para cruzar o céu dentro do quadro
    sol.current?.position.set(Math.cos(angulo) * 62, 9 + altura * 26, -100)
    sol.current?.scale.setScalar(34 - altura * 10)
    direcao.set(Math.cos(angulo) * 0.95, 0.12 + altura * 0.75, -0.6).normalize()
    if (luz.current) {
      luz.current.position.copy(direcao).multiplyScalar(45)
      luz.current.intensity = 0.7 + altura * 2.3
      luz.current.color.setHSL(0.09 + altura * 0.04, 0.9 - altura * 0.6, 0.62 + altura * 0.2)
    }
    if (ambiente.current) ambiente.current.intensity = 0.6 + altura * 0.9

    const t = THREE.MathUtils.smoothstep(altura, 0.15, 0.85)
    cores.horizonte.lerpColors(ceu.horizonteAlvorada, ceu.horizonteDia, t)
    cores.zenite.lerpColors(ceu.zeniteAlvorada, ceu.zeniteDia, t)
    ;(scene.fog as THREE.Fog | null)?.color.copy(cores.horizonte)

    // rastreador: a placa gira em direção ao sol, até 43°
    inclinacao.current = THREE.MathUtils.clamp(Math.atan2(direcao.x, direcao.y), -0.75, 0.75)
    vento.current = parado ? 0 : 0.9 + p * 3.2

    camera.position.set((p - 0.5) * 3, emPe ? 8 : 6.5, emPe ? 30 : 22)
    camera.lookAt((p - 0.5) * 1.2, emPe ? 5 : 4.2, -12)
  })

  return (
    <>
      <Ceu cores={cores} />
      <sprite ref={sol}>
        <spriteMaterial map={brilho} transparent depthWrite={false} fog={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <hemisphereLight ref={ambiente} args={['#cfe8ff', '#3d6b3a', 1]} />
      <directionalLight
        ref={luz}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-far={120}
      />
      <Terreno />
      <Arvores />
      <Nuvens vento={vento} />
      <Turbinas vento={vento} emPe={emPe} />
      <Fazenda inclinacao={inclinacao} emPe={emPe} />
    </>
  )
}

export default function DiaDeEnergia({ progresso, ativo, parado }: Props) {
  return (
    <Canvas
      shadows="soft"
      dpr={window.innerWidth < 761 ? [1, 1.5] : [1, 2]}
      frameloop={ativo ? 'always' : 'never'}
      camera={{ fov: 44, near: 0.5, far: 400 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
    >
      <Cena progresso={progresso} parado={parado} />
    </Canvas>
  )
}
