import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { beasts, effectTypes } from '../data/beasts.js'

export class SceneManager {
  constructor(container) {
    this.container = container
    this.scene = null
    this.camera = null
    this.renderer = null
    this.controls = null
    this.beastModels = new Map()
    this.particleSystems = new Map()
    this.raycaster = new THREE.Raycaster()
    this.mouse = new THREE.Vector2()
    this.selectedBeast = null
    this.isAnimating = false
    this.originalCameraPosition = new THREE.Vector3(0, 12, 18)
    this.originalCameraTarget = new THREE.Vector3(0, 0, 0)
    this.onBeastClick = null
    this.animationId = null
    this.clock = new THREE.Clock()
    this.isUserInteracting = false

    this.init()
  }

  init() {
    this.createScene()
    this.createCamera()
    this.createRenderer()
    this.createControls()
    this.createLights()
    this.createEnvironment()
    this.createBeastModels()
    this.setupEventListeners()
    this.animate()
  }

  createScene() {
    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(0x0a0a1a)
    this.scene.fog = new THREE.FogExp2(0x0a0a1a, 0.015)
  }

  createCamera() {
    const aspect = this.container.clientWidth / this.container.clientHeight
    this.camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 1000)
    this.camera.position.copy(this.originalCameraPosition)
    this.camera.lookAt(this.originalCameraTarget)
  }

  createRenderer() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.container.appendChild(this.renderer.domElement)
  }

  createControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.05
    this.controls.minDistance = 5
    this.controls.maxDistance = 30
    this.controls.maxPolarAngle = Math.PI / 2 - 0.1
    this.controls.target.copy(this.originalCameraTarget)
    
    this.controls.addEventListener('start', () => {
      this.isUserInteracting = true
    })
    
    this.controls.addEventListener('end', () => {
      setTimeout(() => {
        this.isUserInteracting = false
      }, 100)
    })
  }

  createLights() {
    const ambientLight = new THREE.AmbientLight(0x404060, 0.6)
    this.scene.add(ambientLight)

    const moonLight = new THREE.DirectionalLight(0xaaccff, 1.0)
    moonLight.position.set(10, 20, 10)
    moonLight.castShadow = true
    moonLight.shadow.mapSize.width = 2048
    moonLight.shadow.mapSize.height = 2048
    this.scene.add(moonLight)

    const fillLight = new THREE.DirectionalLight(0xffaa88, 0.4)
    fillLight.position.set(-10, 10, -10)
    this.scene.add(fillLight)

    const centerLight = new THREE.PointLight(0xffdd88, 0.8, 40)
    centerLight.position.set(0, 8, 0)
    this.scene.add(centerLight)
  }

  createEnvironment() {
    const platformGeometry = new THREE.CylinderGeometry(14, 16, 1, 64)
    const platformMaterial = new THREE.MeshStandardMaterial({
      color: 0x2a2a3a,
      roughness: 0.6,
      metalness: 0.4
    })
    const platform = new THREE.Mesh(platformGeometry, platformMaterial)
    platform.position.y = -0.5
    platform.receiveShadow = true
    this.scene.add(platform)

    const innerRingGeometry = new THREE.TorusGeometry(12, 0.2, 16, 100)
    const ringMaterial = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      emissive: 0xffaa00,
      emissiveIntensity: 0.4,
      metalness: 0.9,
      roughness: 0.1
    })
    const innerRing = new THREE.Mesh(innerRingGeometry, ringMaterial)
    innerRing.rotation.x = -Math.PI / 2
    innerRing.position.y = 0.05
    this.scene.add(innerRing)

    const outerRingGeometry = new THREE.TorusGeometry(13.5, 0.15, 16, 100)
    const outerRing = new THREE.Mesh(outerRingGeometry, ringMaterial)
    outerRing.rotation.x = -Math.PI / 2
    outerRing.position.y = 0.05
    this.scene.add(outerRing)

    const trigramColors = [0xff0000, 0xff8800, 0xffff00, 0x00ff00, 0x00ffff, 0x0088ff, 0x8800ff, 0xff0088]
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2
      const trigramGeometry = new THREE.BoxGeometry(0.6, 0.15, 0.15)
      const trigramMaterial = new THREE.MeshStandardMaterial({
        color: trigramColors[i],
        emissive: trigramColors[i],
        emissiveIntensity: 0.3
      })
      const trigram = new THREE.Mesh(trigramGeometry, trigramMaterial)
      trigram.position.set(
        Math.cos(angle) * 12.8,
        0.08,
        Math.sin(angle) * 12.8
      )
      trigram.rotation.y = -angle
      this.scene.add(trigram)
    }

    this.createStarField()
    this.createMountains()
  }

  createStarField() {
    const starGeometry = new THREE.BufferGeometry()
    const starCount = 1500
    const positions = new Float32Array(starCount * 3)
    const colors = new Float32Array(starCount * 3)

    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3
      positions[i3] = (Math.random() - 0.5) * 300
      positions[i3 + 1] = Math.random() * 80 + 30
      positions[i3 + 2] = (Math.random() - 0.5) * 300

      const color = new THREE.Color()
      color.setHSL(Math.random() * 0.2 + 0.5, 0.5, 0.8)
      colors[i3] = color.r
      colors[i3 + 1] = color.g
      colors[i3 + 2] = color.b
    }

    starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    starGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const starMaterial = new THREE.PointsMaterial({
      size: 0.4,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    })

    const stars = new THREE.Points(starGeometry, starMaterial)
    this.scene.add(stars)
    this.stars = stars
  }

  createMountains() {
    const mountainGeometry = new THREE.BufferGeometry()
    const mountainCount = 20
    const positions = []

    for (let i = 0; i < mountainCount; i++) {
      const angle = (i / mountainCount) * Math.PI * 2
      const radius = 60 + Math.random() * 20
      const height = 15 + Math.random() * 25
      const x = Math.cos(angle) * radius
      const z = Math.sin(angle) * radius

      positions.push(
        x - 8, 0, z - 8,
        x + 8, 0, z + 8,
        x, height, z,
        x - 8, 0, z - 8,
        x, height, z,
        x + 8, 0, z - 8
      )
    }

    mountainGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    mountainGeometry.computeVertexNormals()

    const mountainMaterial = new THREE.MeshStandardMaterial({
      color: 0x1a1a2e,
      roughness: 0.9,
      metalness: 0.1,
      transparent: true,
      opacity: 0.6
    })

    const mountains = new THREE.Mesh(mountainGeometry, mountainMaterial)
    this.scene.add(mountains)
  }

  createBeastModels() {
    beasts.forEach((beast, index) => {
      const model = this.createProceduralBeast(beast, index)
      this.beastModels.set(beast.id, model)
      this.scene.add(model.group)
    })
  }

  createProceduralBeast(beast, index) {
    const group = new THREE.Group()
    const angle = (index / beasts.length) * Math.PI * 2
    const radius = 8
    group.position.set(
      Math.cos(angle) * radius,
      0,
      Math.sin(angle) * radius
    )
    group.userData = { beastId: beast.id, beastData: beast }

    const baseGeometry = new THREE.CylinderGeometry(1, 1.2, 0.4, 32)
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: 0x3a3a4a,
      metalness: 0.6,
      roughness: 0.4
    })
    const base = new THREE.Mesh(baseGeometry, baseMaterial)
    base.position.y = 0.2
    base.receiveShadow = true
    group.add(base)

    const pedestalGeometry = new THREE.CylinderGeometry(0.9, 0.9, 0.1, 32)
    const pedestalMaterial = new THREE.MeshStandardMaterial({
      color: beast.color,
      emissive: beast.color,
      emissiveIntensity: 0.2,
      metalness: 0.7,
      roughness: 0.3
    })
    const pedestal = new THREE.Mesh(pedestalGeometry, pedestalMaterial)
    pedestal.position.y = 0.45
    group.add(pedestal)

    let mainMesh
    const color = beast.color

    switch (beast.id) {
      case 'qinglong':
        mainMesh = this.createDragonModel(color)
        break
      case 'baihu':
        mainMesh = this.createTigerModel(color)
        break
      case 'zhuque':
        mainMesh = this.createPhoenixModel(color)
        break
      case 'xuanwu':
        mainMesh = this.createTurtleSnakeModel(color)
        break
      case 'taotie':
        mainMesh = this.createTaotieModel(color)
        break
      case 'hundun':
        mainMesh = this.createHundunModel(color)
        break
      case 'taowu':
        mainMesh = this.createTaowuModel(color)
        break
      case 'qiongqi':
        mainMesh = this.createQiongqiModel(color)
        break
      case 'qilin':
        mainMesh = this.createQilinModel(color)
        break
      case 'fenghuang':
        mainMesh = this.createFenghuangModel(color)
        break
      case 'baize':
        mainMesh = this.createBaizeModel(color)
        break
      case 'jiuweihu':
        mainMesh = this.createNineTailedFoxModel(color)
        break
      default:
        mainMesh = this.createDefaultModel(color)
    }

    mainMesh.position.y = 1.8
    mainMesh.castShadow = true
    group.add(mainMesh)

    const nameSprite = this.createNameSprite(beast.name)
    nameSprite.position.y = 4.2
    group.add(nameSprite)

    const glowGeometry = new THREE.SphereGeometry(2.5, 32, 32)
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 0.08,
      side: THREE.BackSide
    })
    const glow = new THREE.Mesh(glowGeometry, glowMaterial)
    glow.position.y = 2
    group.add(glow)

    return {
      group,
      mainMesh,
      glow,
      base,
      originalY: group.position.y,
      floatOffset: Math.random() * Math.PI * 2,
      beastData: beast
    }
  }

  createDragonModel(color) {
    const group = new THREE.Group()

    const bodyCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.5, 0, 0),
      new THREE.Vector3(-0.5, 0.3, 0.2),
      new THREE.Vector3(0.5, 0, 0),
      new THREE.Vector3(1.5, 0.2, 0)
    ])
    const bodyGeometry = new THREE.TubeGeometry(bodyCurve, 20, 0.35, 12, false)
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: color,
      metalness: 0.7,
      roughness: 0.2,
      emissive: color,
      emissiveIntensity: 0.1
    })
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    group.add(body)

    const headGroup = new THREE.Group()
    headGroup.position.set(1.6, 0.2, 0)

    const headGeometry = new THREE.ConeGeometry(0.4, 0.9, 8)
    const head = new THREE.Mesh(headGeometry, bodyMaterial)
    head.rotation.z = -Math.PI / 2.5
    headGroup.add(head)

    const hornGeometry = new THREE.ConeGeometry(0.08, 0.6, 6)
    const horn1 = new THREE.Mesh(hornGeometry, bodyMaterial)
    horn1.position.set(0.2, 0.5, 0.15)
    horn1.rotation.z = -0.5
    headGroup.add(horn1)

    const horn2 = horn1.clone()
    horn2.position.set(0.2, 0.5, -0.15)
    headGroup.add(horn2)

    const eyeGeometry = new THREE.SphereGeometry(0.08, 8, 8)
    const eyeMaterial = new THREE.MeshStandardMaterial({
      color: 0xff0000,
      emissive: 0xff0000,
      emissiveIntensity: 0.8
    })
    const eye1 = new THREE.Mesh(eyeGeometry, eyeMaterial)
    eye1.position.set(0.3, 0.1, 0.15)
    headGroup.add(eye1)

    const eye2 = eye1.clone()
    eye2.position.set(0.3, 0.1, -0.15)
    headGroup.add(eye2)

    group.add(headGroup)

    for (let i = 0; i < 8; i++) {
      const finGeometry = new THREE.ConeGeometry(0.12, 0.7, 4)
      const fin = new THREE.Mesh(finGeometry, bodyMaterial)
      fin.position.set(-1.2 + i * 0.35, 0.5, 0)
      fin.rotation.x = Math.PI / 3
      fin.scale.z = 0.3
      group.add(fin)
    }

    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.5, 0, 0),
      new THREE.Vector3(-2.2, 0.5, 0),
      new THREE.Vector3(-2.8, 0.2, 0),
      new THREE.Vector3(-3.2, 0.6, 0)
    ])
    const tailGeometry = new THREE.TubeGeometry(tailCurve, 15, 0.2, 8, false)
    const tail = new THREE.Mesh(tailGeometry, bodyMaterial)
    group.add(tail)

    const tailFinGeometry = new THREE.ConeGeometry(0.3, 0.8, 6)
    const tailFin = new THREE.Mesh(tailFinGeometry, bodyMaterial)
    tailFin.position.set(-3.2, 0.6, 0)
    tailFin.rotation.z = Math.PI / 3
    group.add(tailFin)

    return group
  }

  createTigerModel(color) {
    const group = new THREE.Group()

    const bodyGeometry = new THREE.BoxGeometry(1.6, 0.9, 1)
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: color,
      metalness: 0.4,
      roughness: 0.5
    })
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    group.add(body)

    const stripeMaterial = new THREE.MeshStandardMaterial({
      color: 0x333333,
      metalness: 0.3,
      roughness: 0.6
    })
    for (let i = 0; i < 5; i++) {
      const stripeGeometry = new THREE.BoxGeometry(0.1, 0.92, 1.02)
      const stripe = new THREE.Mesh(stripeGeometry, stripeMaterial)
      stripe.position.set(-0.5 + i * 0.3, 0, 0)
      group.add(stripe)
    }

    const headGroup = new THREE.Group()
    headGroup.position.set(1.1, 0.3, 0)

    const headGeometry = new THREE.BoxGeometry(0.9, 0.8, 0.9)
    const head = new THREE.Mesh(headGeometry, bodyMaterial)
    headGroup.add(head)

    const earGeometry = new THREE.ConeGeometry(0.15, 0.4, 4)
    const ear1 = new THREE.Mesh(earGeometry, bodyMaterial)
    ear1.position.set(0, 0.6, 0.25)
    headGroup.add(ear1)

    const ear2 = ear1.clone()
    ear2.position.set(0, 0.6, -0.25)
    headGroup.add(ear2)

    const eyeGeometry = new THREE.SphereGeometry(0.1, 8, 8)
    const eyeMaterial = new THREE.MeshStandardMaterial({
      color: 0x00ff00,
      emissive: 0x00ff00,
      emissiveIntensity: 0.5
    })
    const eye1 = new THREE.Mesh(eyeGeometry, eyeMaterial)
    eye1.position.set(0.35, 0.1, 0.2)
    headGroup.add(eye1)

    const eye2 = eye1.clone()
    eye2.position.set(0.35, 0.1, -0.2)
    headGroup.add(eye2)

    const noseGeometry = new THREE.SphereGeometry(0.12, 8, 8)
    const noseMaterial = new THREE.MeshStandardMaterial({ color: 0xff88aa })
    const nose = new THREE.Mesh(noseGeometry, noseMaterial)
    nose.position.set(0.5, 0, 0)
    headGroup.add(nose)

    group.add(headGroup)

    const legGeometry = new THREE.CylinderGeometry(0.22, 0.18, 0.9, 8)
    const positions = [
      [-0.5, -0.85, 0.35],
      [-0.5, -0.85, -0.35],
      [0.5, -0.85, 0.35],
      [0.5, -0.85, -0.35]
    ]
    positions.forEach(pos => {
      const leg = new THREE.Mesh(legGeometry, bodyMaterial)
      leg.position.set(...pos)
      group.add(leg)
    })

    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.8, 0, 0),
      new THREE.Vector3(-1.3, 0.4, 0.2),
      new THREE.Vector3(-1.6, 0.7, 0),
      new THREE.Vector3(-1.8, 0.5, -0.1)
    ])
    const tailGeometry = new THREE.TubeGeometry(tailCurve, 12, 0.12, 8, false)
    const tail = new THREE.Mesh(tailGeometry, bodyMaterial)
    group.add(tail)

    return group
  }

  createPhoenixModel(color) {
    const group = new THREE.Group()

    const bodyGeometry = new THREE.SphereGeometry(0.5, 16, 12)
    bodyGeometry.scale(1, 0.7, 0.8)
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: color,
      emissive: color,
      emissiveIntensity: 0.3,
      metalness: 0.3,
      roughness: 0.4
    })
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    group.add(body)

    const headGeometry = new THREE.ConeGeometry(0.25, 0.6, 8)
    const head = new THREE.Mesh(headGeometry, bodyMaterial)
    head.position.set(0.6, 0.3, 0)
    head.rotation.z = -Math.PI / 3
    group.add(head)

    const crestGeometry = new THREE.ConeGeometry(0.1, 0.5, 6)
    const crest = new THREE.Mesh(crestGeometry, bodyMaterial)
    crest.position.set(0.5, 0.7, 0)
    crest.rotation.z = -0.3
    group.add(crest)

    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < 4; i++) {
        const wingShape = new THREE.Shape()
        wingShape.moveTo(0, 0)
        wingShape.quadraticCurveTo(1.5, 0.8 - i * 0.2, 2.2, 0.2 - i * 0.15)
        wingShape.quadraticCurveTo(1.8, -0.3 + i * 0.1, 0, -0.2)

        const wingGeometry = new THREE.ExtrudeGeometry(wingShape, {
          depth: 0.05,
          bevelEnabled: false
        })
        const wingColors = [color, 0xff6600, 0xffaa00, 0xffdd44]
        const wingMaterial = new THREE.MeshStandardMaterial({
          color: wingColors[i],
          emissive: wingColors[i],
          emissiveIntensity: 0.2,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9
        })
        const wing = new THREE.Mesh(wingGeometry, wingMaterial)
        wing.position.set(0.2, i * 0.15, side * (0.1 + i * 0.05))
        wing.rotation.x = side * Math.PI / 2
        wing.rotation.z = side * 0.2
        group.add(wing)
      }
    }

    for (let i = 0; i < 7; i++) {
      const tailFeatherCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.4, 0, 0),
        new THREE.Vector3(-1, -0.3 - i * 0.1, 0),
        new THREE.Vector3(-1.8, -0.8 - i * 0.15, Math.sin(i * 0.8) * 0.3),
        new THREE.Vector3(-2.5, -1.2 - i * 0.1, Math.sin(i * 0.8) * 0.5)
      ])
      const tailGeometry = new THREE.TubeGeometry(tailFeatherCurve, 15, 0.08, 6, false)
      const tailColors = [0xff0000, 0xff4400, 0xff8800, 0xffaa00, 0xffcc00, 0xffdd88, 0xffffaa]
      const tailMaterial = new THREE.MeshStandardMaterial({
        color: tailColors[i],
        emissive: tailColors[i],
        emissiveIntensity: 0.3
      })
      const tail = new THREE.Mesh(tailGeometry, tailMaterial)
      group.add(tail)
    }

    return group
  }

  createTurtleSnakeModel(color) {
    const group = new THREE.Group()

    const shellGeometry = new THREE.SphereGeometry(0.9, 20, 16)
    shellGeometry.scale(1, 0.55, 1.3)
    const shellMaterial = new THREE.MeshStandardMaterial({
      color: 0x2a4a6a,
      metalness: 0.5,
      roughness: 0.4
    })
    const shell = new THREE.Mesh(shellGeometry, shellMaterial)
    group.add(shell)

    const patternMaterial = new THREE.MeshStandardMaterial({
      color: 0x1a3a5a,
      metalness: 0.4,
      roughness: 0.5
    })
    for (let i = 0; i < 6; i++) {
      const hexGeometry = new THREE.CylinderGeometry(0.2, 0.2, 0.05, 6)
      const hex = new THREE.Mesh(hexGeometry, patternMaterial)
      const angle = (i / 6) * Math.PI * 2
      hex.position.set(Math.cos(angle) * 0.5, 0.5, Math.sin(angle) * 0.6)
      hex.rotation.x = Math.PI / 2
      group.add(hex)
    }

    const headGeometry = new THREE.SphereGeometry(0.4, 16, 12)
    const headMaterial = new THREE.MeshStandardMaterial({
      color: 0x4a6a8a,
      metalness: 0.4,
      roughness: 0.5
    })
    const head = new THREE.Mesh(headGeometry, headMaterial)
    head.position.set(1.1, 0.2, 0)
    head.scale.set(1, 0.8, 0.9)
    group.add(head)

    const legGeometry = new THREE.CylinderGeometry(0.18, 0.15, 0.5, 8)
    const legPositions = [
      [0.6, -0.45, 0.55],
      [0.6, -0.45, -0.55],
      [-0.6, -0.45, 0.55],
      [-0.6, -0.45, -0.55]
    ]
    legPositions.forEach(pos => {
      const leg = new THREE.Mesh(legGeometry, headMaterial)
      leg.position.set(...pos)
      group.add(leg)
    })

    const snakeBodyCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.6, 0.3, 0),
      new THREE.Vector3(-1, 0.9, 0.4),
      new THREE.Vector3(-1.3, 1.4, 0.2),
      new THREE.Vector3(-1.1, 1.8, -0.2),
      new THREE.Vector3(-0.6, 1.6, 0)
    ])
    const snakeGeometry = new THREE.TubeGeometry(snakeBodyCurve, 25, 0.15, 10, false)
    const snakeMaterial = new THREE.MeshStandardMaterial({
      color: 0x3a5a7a,
      metalness: 0.4,
      roughness: 0.5
    })
    const snake = new THREE.Mesh(snakeGeometry, snakeMaterial)
    group.add(snake)

    const snakeHeadGeometry = new THREE.ConeGeometry(0.18, 0.5, 8)
    const snakeHead = new THREE.Mesh(snakeHeadGeometry, snakeMaterial)
    snakeHead.position.set(-0.6, 1.6, 0)
    snakeHead.rotation.z = -Math.PI / 3
    group.add(snakeHead)

    const snakeEyeGeometry = new THREE.SphereGeometry(0.06, 8, 8)
    const snakeEyeMaterial = new THREE.MeshStandardMaterial({
      color: 0xff0000,
      emissive: 0xff0000,
      emissiveIntensity: 0.6
    })
    const snakeEye = new THREE.Mesh(snakeEyeGeometry, snakeEyeMaterial)
    snakeEye.position.set(-0.4, 1.7, 0.1)
    group.add(snakeEye)

    return group
  }

  createTaotieModel(color) {
    const group = new THREE.Group()

    const bodyGeometry = new THREE.SphereGeometry(0.8, 16, 12)
    bodyGeometry.scale(1.3, 0.9, 1)
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: color,
      metalness: 0.3,
      roughness: 0.7
    })
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    group.add(body)

    const headGroup = new THREE.Group()
    headGroup.position.set(1, 0.3, 0)

    const headGeometry = new THREE.BoxGeometry(1, 0.8, 0.9)
    const head = new THREE.Mesh(headGeometry, bodyMaterial)
    headGroup.add(head)

    const hornGeometry = new THREE.ConeGeometry(0.12, 0.7, 6)
    const horn1 = new THREE.Mesh(hornGeometry, bodyMaterial)
    horn1.position.set(-0.2, 0.7, 0.25)
    horn1.rotation.z = -0.4
    headGroup.add(horn1)

    const horn2 = horn1.clone()
    horn2.position.set(-0.2, 0.7, -0.25)
    headGroup.add(horn2)

    const eyeGeometry = new THREE.SphereGeometry(0.15, 12, 10)
    const eyeMaterial = new THREE.MeshStandardMaterial({
      color: 0xff0000,
      emissive: 0xff0000,
      emissiveIntensity: 0.7
    })
    const eye1 = new THREE.Mesh(eyeGeometry, eyeMaterial)
    eye1.position.set(0.3, 0.15, 0.25)
    headGroup.add(eye1)

    const eye2 = eye1.clone()
    eye2.position.set(0.3, 0.15, -0.25)
    headGroup.add(eye2)

    const mouthGeometry = new THREE.BoxGeometry(0.4, 0.35, 0.6)
    const mouthMaterial = new THREE.MeshStandardMaterial({ color: 0x110011 })
    const mouth = new THREE.Mesh(mouthGeometry, mouthMaterial)
    mouth.position.set(0.55, -0.15, 0)
    headGroup.add(mouth)

    const toothGeometry = new THREE.ConeGeometry(0.04, 0.15, 4)
    const toothMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff })
    for (let i = 0; i < 4; i++) {
      const tooth = new THREE.Mesh(toothGeometry, toothMaterial)
      tooth.position.set(0.55, 0.05, -0.2 + i * 0.13)
      tooth.rotation.z = Math.PI
      headGroup.add(tooth)
    }

    group.add(headGroup)

    const legGeometry = new THREE.CylinderGeometry(0.2, 0.15, 0.7, 8)
    const legPositions = [
      [-0.3, -0.75, 0.4],
      [-0.3, -0.75, -0.4],
      [0.3, -0.75, 0.4],
      [0.3, -0.75, -0.4]
    ]
    legPositions.forEach(pos => {
      const leg = new THREE.Mesh(legGeometry, bodyMaterial)
      leg.position.set(...pos)
      group.add(leg)
    })

    return group
  }

  createHundunModel(color) {
    const group = new THREE.Group()

    const bodyGeometry = new THREE.SphereGeometry(1, 20, 16)
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: color,
      metalness: 0.2,
      roughness: 0.8
    })
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    group.add(body)

    for (let i = 0; i < 4; i++) {
      const wingGeometry = new THREE.BoxGeometry(0.15, 1, 0.5)
      const wing = new THREE.Mesh(wingGeometry, bodyMaterial)
      const angle = (i / 4) * Math.PI * 2
      wing.position.set(
        Math.cos(angle) * 0.8,
        Math.sin(angle) * 0.4,
        0
      )
      wing.rotation.z = angle
      group.add(wing)
    }

    for (let i = 0; i < 6; i++) {
      const legGeometry = new THREE.CylinderGeometry(0.1, 0.08, 0.7, 6)
      const leg = new THREE.Mesh(legGeometry, bodyMaterial)
      const angle = (i / 6) * Math.PI * 2
      leg.position.set(
        Math.cos(angle) * 0.6,
        -0.8,
        Math.sin(angle) * 0.6
      )
      group.add(leg)
    }

    return group
  }

  createTaowuModel(color) {
    const group = new THREE.Group()

    const bodyGeometry = new THREE.BoxGeometry(1.8, 1.1, 0.95)
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: color,
      metalness: 0.3,
      roughness: 0.7
    })
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    group.add(body)

    const headGroup = new THREE.Group()
    headGroup.position.set(1.2, 0.4, 0)

    const headGeometry = new THREE.BoxGeometry(0.9, 0.9, 0.85)
    const head = new THREE.Mesh(headGeometry, bodyMaterial)
    headGroup.add(head)

    const maneGeometry = new THREE.SphereGeometry(0.5, 12, 8)
    const mane = new THREE.Mesh(maneGeometry, bodyMaterial)
    mane.position.set(-0.3, 0.5, 0)
    mane.scale.set(0.6, 0.8, 1.2)
    headGroup.add(mane)

    const eyeGeometry = new THREE.SphereGeometry(0.12, 10, 8)
    const eyeMaterial = new THREE.MeshStandardMaterial({
      color: 0xffff00,
      emissive: 0xffff00,
      emissiveIntensity: 0.4
    })
    const eye1 = new THREE.Mesh(eyeGeometry, eyeMaterial)
    eye1.position.set(0.35, 0.1, 0.25)
    headGroup.add(eye1)

    const eye2 = eye1.clone()
    eye2.position.set(0.35, 0.1, -0.25)
    headGroup.add(eye2)

    const tuskGeometry = new THREE.ConeGeometry(0.08, 0.5, 6)
    const tuskMaterial = new THREE.MeshStandardMaterial({ color: 0xdddddd })
    const tusk1 = new THREE.Mesh(tuskGeometry, tuskMaterial)
    tusk1.position.set(0.5, -0.3, 0.15)
    tusk1.rotation.z = -Math.PI / 4
    headGroup.add(tusk1)

    const tusk2 = tusk1.clone()
    tusk2.position.set(0.5, -0.3, -0.15)
    headGroup.add(tusk2)

    group.add(headGroup)

    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.9, 0, 0),
      new THREE.Vector3(-1.8, 0.5, 0.3),
      new THREE.Vector3(-2.5, 0.8, 0),
      new THREE.Vector3(-3, 0.3, -0.2)
    ])
    const tailGeometry = new THREE.TubeGeometry(tailCurve, 20, 0.15, 8, false)
    const tail = new THREE.Mesh(tailGeometry, bodyMaterial)
    group.add(tail)

    return group
  }

  createQiongqiModel(color) {
    const group = new THREE.Group()

    const bodyGeometry = new THREE.BoxGeometry(1.6, 1.1, 1)
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: color,
      metalness: 0.4,
      roughness: 0.6
    })
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    group.add(body)

    for (let i = 0; i < 30; i++) {
      const spikeGeometry = new THREE.ConeGeometry(0.06, 0.4, 4)
      const spike = new THREE.Mesh(spikeGeometry, bodyMaterial)
      const u = Math.random()
      const v = Math.random()
      const theta = 2 * Math.PI * u
      const phi = Math.acos(2 * v - 1)
      const r = 0.9
      spike.position.set(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta) * 0.6,
        r * Math.cos(phi) * 0.6
      )
      spike.lookAt(0, 0, 0)
      group.add(spike)
    }

    const headGroup = new THREE.Group()
    headGroup.position.set(1.1, 0.3, 0)

    const headGeometry = new THREE.ConeGeometry(0.45, 1, 6)
    const head = new THREE.Mesh(headGeometry, bodyMaterial)
    head.rotation.z = -Math.PI / 2
    headGroup.add(head)

    const eyeGeometry = new THREE.SphereGeometry(0.1, 10, 8)
    const eyeMaterial = new THREE.MeshStandardMaterial({
      color: 0xff0000,
      emissive: 0xff0000,
      emissiveIntensity: 0.8
    })
    const eye1 = new THREE.Mesh(eyeGeometry, eyeMaterial)
    eye1.position.set(0.3, 0.15, 0.15)
    headGroup.add(eye1)

    const eye2 = eye1.clone()
    eye2.position.set(0.3, 0.15, -0.15)
    headGroup.add(eye2)

    group.add(headGroup)

    return group
  }

  createQilinModel(color) {
    const group = new THREE.Group()

    const bodyGeometry = new THREE.CylinderGeometry(0.45, 0.55, 1.6, 14)
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: color,
      emissive: color,
      emissiveIntensity: 0.2,
      metalness: 0.6,
      roughness: 0.3
    })
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    body.rotation.z = Math.PI / 2
    group.add(body)

    const headGroup = new THREE.Group()
    headGroup.position.set(1.1, 0.5, 0)

    const headGeometry = new THREE.ConeGeometry(0.35, 0.8, 8)
    const head = new THREE.Mesh(headGeometry, bodyMaterial)
    head.rotation.z = -Math.PI / 2.5
    headGroup.add(head)

    const hornGeometry = new THREE.ConeGeometry(0.1, 0.7, 6)
    const horn = new THREE.Mesh(hornGeometry, bodyMaterial)
    horn.position.set(0.1, 0.7, 0)
    horn.rotation.z = -0.3
    headGroup.add(horn)

    const beardGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.4, 4)
    const beard = new THREE.Mesh(beardGeometry, bodyMaterial)
    beard.position.set(0.5, -0.2, 0)
    beard.rotation.z = Math.PI / 4
    headGroup.add(beard)

    group.add(headGroup)

    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.8, 0, 0),
      new THREE.Vector3(-1.3, 0.4, 0),
      new THREE.Vector3(-1.6, 0.2, 0.2),
      new THREE.Vector3(-1.8, 0.5, 0)
    ])
    const tailGeometry = new THREE.TubeGeometry(tailCurve, 15, 0.12, 8, false)
    const tail = new THREE.Mesh(tailGeometry, bodyMaterial)
    group.add(tail)

    const legGeometry = new THREE.CylinderGeometry(0.15, 0.12, 0.7, 8)
    const hoofGeometry = new THREE.CylinderGeometry(0.18, 0.2, 0.15, 8)
    const legPositions = [
      [-0.4, -0.6, 0.35],
      [-0.4, -0.6, -0.35],
      [0.4, -0.6, 0.35],
      [0.4, -0.6, -0.35]
    ]
    legPositions.forEach(pos => {
      const legGroup = new THREE.Group()
      legGroup.position.set(pos[0], pos[1] + 0.35, pos[2])

      const leg = new THREE.Mesh(legGeometry, bodyMaterial)
      legGroup.add(leg)

      const hoof = new THREE.Mesh(hoofGeometry, bodyMaterial)
      hoof.position.y = -0.4
      legGroup.add(hoof)

      group.add(legGroup)
    })

    return group
  }

  createFenghuangModel(color) {
    const group = new THREE.Group()

    const bodyGeometry = new THREE.SphereGeometry(0.55, 16, 12)
    bodyGeometry.scale(1.1, 0.75, 0.85)
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: color,
      emissive: color,
      emissiveIntensity: 0.25,
      metalness: 0.4,
      roughness: 0.4
    })
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    group.add(body)

    const headGeometry = new THREE.ConeGeometry(0.22, 0.55, 8)
    const head = new THREE.Mesh(headGeometry, bodyMaterial)
    head.position.set(0.65, 0.4, 0)
    head.rotation.z = -Math.PI / 2.5
    group.add(head)

    const crestCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.4, 0.7, 0),
      new THREE.Vector3(0.2, 1, 0.1),
      new THREE.Vector3(0, 1.1, 0),
      new THREE.Vector3(-0.2, 0.9, -0.1)
    ])
    const crestGeometry = new THREE.TubeGeometry(crestCurve, 12, 0.06, 6, false)
    const crest = new THREE.Mesh(crestGeometry, bodyMaterial)
    group.add(crest)

    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < 5; i++) {
        const wingShape = new THREE.Shape()
        wingShape.moveTo(0, 0)
        wingShape.bezierCurveTo(1.2, 1 - i * 0.15, 2, 0.5 - i * 0.1, 2.5, 0)
        wingShape.bezierCurveTo(2, -0.3 + i * 0.05, 1.2, -0.2, 0, 0)

        const wingGeometry = new THREE.ExtrudeGeometry(wingShape, {
          depth: 0.04,
          bevelEnabled: true,
          bevelThickness: 0.02,
          bevelSize: 0.01,
          bevelSegments: 2
        })
        const wingColors = [color, 0xff1493, 0xff69b4, 0xffaa00, 0xffff00]
        const wingMaterial = new THREE.MeshStandardMaterial({
          color: wingColors[i],
          emissive: wingColors[i],
          emissiveIntensity: 0.2,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85
        })
        const wing = new THREE.Mesh(wingGeometry, wingMaterial)
        wing.position.set(0.1, i * 0.12, side * (0.08 + i * 0.04))
        wing.rotation.x = side * Math.PI / 2
        wing.rotation.z = side * 0.15
        group.add(wing)
      }
    }

    for (let i = 0; i < 9; i++) {
      const tailFeatherCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.5, 0, 0),
        new THREE.Vector3(-1.2, -0.4 - i * 0.08, Math.sin(i * 0.7) * 0.25),
        new THREE.Vector3(-2, -0.9 - i * 0.12, Math.sin(i * 0.7) * 0.45),
        new THREE.Vector3(-2.8, -1.3 - i * 0.08, Math.sin(i * 0.7) * 0.6)
      ])
      const tailGeometry = new THREE.TubeGeometry(tailFeatherCurve, 18, 0.07, 6, false)
      const tailColors = [0xff0000, 0xff2244, 0xff4488, 0xff66aa, 0xff88cc, 0xffaa66, 0xffcc44, 0xffee22, 0xffffaa]
      const tailMaterial = new THREE.MeshStandardMaterial({
        color: tailColors[i],
        emissive: tailColors[i],
        emissiveIntensity: 0.25
      })
      const tail = new THREE.Mesh(tailGeometry, tailMaterial)
      group.add(tail)
    }

    return group
  }

  createBaizeModel(color) {
    const group = new THREE.Group()

    const bodyGeometry = new THREE.BoxGeometry(1.5, 1, 0.85)
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: color,
      metalness: 0.3,
      roughness: 0.5
    })
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    group.add(body)

    const headGroup = new THREE.Group()
    headGroup.position.set(1.1, 0.35, 0)

    const headGeometry = new THREE.ConeGeometry(0.38, 0.85, 6)
    const head = new THREE.Mesh(headGeometry, bodyMaterial)
    head.rotation.z = -Math.PI / 2.5
    headGroup.add(head)

    const hornGeometry = new THREE.ConeGeometry(0.12, 0.7, 6)
    const horn1 = new THREE.Mesh(hornGeometry, bodyMaterial)
    horn1.position.set(0, 0.75, 0.2)
    horn1.rotation.z = -0.3
    headGroup.add(horn1)

    const horn2 = horn1.clone()
    horn2.position.set(0, 0.75, -0.2)
    headGroup.add(horn2)

    const eyeGeometry = new THREE.SphereGeometry(0.1, 10, 8)
    const eyeMaterial = new THREE.MeshStandardMaterial({
      color: 0x4488ff,
      emissive: 0x4488ff,
      emissiveIntensity: 0.5
    })
    const eye1 = new THREE.Mesh(eyeGeometry, eyeMaterial)
    eye1.position.set(0.3, 0.1, 0.15)
    headGroup.add(eye1)

    const eye2 = eye1.clone()
    eye2.position.set(0.3, 0.1, -0.15)
    headGroup.add(eye2)

    group.add(headGroup)

    const maneGeometry = new THREE.SphereGeometry(0.6, 14, 10)
    const mane = new THREE.Mesh(maneGeometry, bodyMaterial)
    mane.position.set(0.4, 0.5, 0)
    mane.scale.set(0.7, 0.9, 1.3)
    group.add(mane)

    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.75, 0, 0),
      new THREE.Vector3(-1.3, 0.4, 0.2),
      new THREE.Vector3(-1.7, 0.6, 0),
      new THREE.Vector3(-2, 0.3, -0.1)
    ])
    const tailGeometry = new THREE.TubeGeometry(tailCurve, 15, 0.15, 8, false)
    const tail = new THREE.Mesh(tailGeometry, bodyMaterial)
    group.add(tail)

    return group
  }

  createNineTailedFoxModel(color) {
    const group = new THREE.Group()

    const bodyGeometry = new THREE.CylinderGeometry(0.4, 0.5, 1.4, 12)
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: color,
      metalness: 0.3,
      roughness: 0.5
    })
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    body.rotation.z = Math.PI / 2
    group.add(body)

    const headGroup = new THREE.Group()
    headGroup.position.set(0.9, 0.25, 0)

    const headGeometry = new THREE.ConeGeometry(0.32, 0.65, 8)
    const head = new THREE.Mesh(headGeometry, bodyMaterial)
    head.rotation.z = -Math.PI / 2.5
    headGroup.add(head)

    const earGeometry = new THREE.ConeGeometry(0.12, 0.4, 4)
    const ear1 = new THREE.Mesh(earGeometry, bodyMaterial)
    ear1.position.set(0.1, 0.5, 0.18)
    ear1.rotation.z = -0.4
    headGroup.add(ear1)

    const ear2 = ear1.clone()
    ear2.position.set(0.1, 0.5, -0.18)
    headGroup.add(ear2)

    const eyeGeometry = new THREE.SphereGeometry(0.08, 10, 8)
    const eyeMaterial = new THREE.MeshStandardMaterial({
      color: 0xff66aa,
      emissive: 0xff66aa,
      emissiveIntensity: 0.5
    })
    const eye1 = new THREE.Mesh(eyeGeometry, eyeMaterial)
    eye1.position.set(0.25, 0.05, 0.12)
    headGroup.add(eye1)

    const eye2 = eye1.clone()
    eye2.position.set(0.25, 0.05, -0.12)
    headGroup.add(eye2)

    group.add(headGroup)

    for (let i = 0; i < 9; i++) {
      const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.6, 0, 0),
        new THREE.Vector3(-1.2, 0.4 + i * 0.06, Math.sin(i * 0.7) * 0.35),
        new THREE.Vector3(-1.8, 0.8 + i * 0.1, Math.sin(i * 0.7) * 0.55),
        new THREE.Vector3(-2.2, 0.6 + i * 0.08, Math.sin(i * 0.7) * 0.45)
      ])
      const tailGeometry = new THREE.TubeGeometry(tailCurve, 16, 0.1 - i * 0.008, 8, false)
      const tail = new THREE.Mesh(tailGeometry, bodyMaterial)
      tail.rotation.y = (i / 9) * Math.PI * 2
      group.add(tail)

      const tailTipGeometry = new THREE.ConeGeometry(0.15 - i * 0.01, 0.4, 6)
      const tailTip = new THREE.Mesh(tailTipGeometry, bodyMaterial)
      tailTip.position.set(-2.2, 0.6 + i * 0.08, Math.sin(i * 0.7) * 0.45)
      tailTip.rotation.z = Math.PI / 3
      tailTip.rotation.y = (i / 9) * Math.PI * 2
      group.add(tailTip)
    }

    return group
  }

  createDefaultModel(color) {
    const geometry = new THREE.IcosahedronGeometry(0.9, 2)
    const material = new THREE.MeshStandardMaterial({
      color: color,
      metalness: 0.5,
      roughness: 0.5,
      emissive: color,
      emissiveIntensity: 0.1
    })
    return new THREE.Mesh(geometry, material)
  }

  createNameSprite(name) {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')
    canvas.width = 256
    canvas.height = 72

    context.fillStyle = 'rgba(0, 0, 0, 0.7)'
    context.beginPath()
    context.roundRect(0, 0, 256, 72, 12)
    context.fill()

    context.strokeStyle = '#ffd700'
    context.lineWidth = 3
    context.beginPath()
    context.roundRect(2, 2, 252, 68, 10)
    context.stroke()

    context.font = 'bold 36px "Microsoft YaHei", sans-serif'
    context.fillStyle = '#ffd700'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.shadowColor = '#ffaa00'
    context.shadowBlur = 10
    context.fillText(name, 128, 36)

    const texture = new THREE.CanvasTexture(canvas)
    const spriteMaterial = new THREE.SpriteMaterial({ map: texture })
    const sprite = new THREE.Sprite(spriteMaterial)
    sprite.scale.set(2.2, 0.6, 1)

    return sprite
  }

  createParticleEffect(beastId, effectType) {
    if (this.particleSystems.has(beastId)) {
      return
    }

    const beast = this.beastModels.get(beastId)
    if (!beast) return

    const effect = effectTypes[effectType]
    if (!effect) return

    const particleCount = effect.particleCount
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const velocities = new Float32Array(particleCount * 3)
    const lifetimes = new Float32Array(particleCount)

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2
      const radius = Math.random() * 2.5
      positions[i * 3] = beast.group.position.x + Math.cos(angle) * radius
      positions[i * 3 + 1] = beast.group.position.y + Math.random() * 3
      positions[i * 3 + 2] = beast.group.position.z + Math.sin(angle) * radius

      velocities[i * 3] = (Math.random() - 0.5) * 0.03
      velocities[i * 3 + 1] = Math.random() * 0.04 + 0.01
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.03

      lifetimes[i] = Math.random()
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    let material
    switch (effectType) {
      case 'cloud':
        material = new THREE.PointsMaterial({
          color: effect.color,
          size: 0.2,
          transparent: true,
          opacity: 0.6,
          blending: THREE.AdditiveBlending,
          sizeAttenuation: true
        })
        break
      case 'tornado':
        material = new THREE.PointsMaterial({
          color: effect.color,
          size: 0.15,
          transparent: true,
          opacity: 0.7,
          blending: THREE.AdditiveBlending,
          sizeAttenuation: true
        })
        break
      case 'fire':
        material = new THREE.PointsMaterial({
          color: effect.color,
          size: 0.12,
          transparent: true,
          opacity: 0.8,
          blending: THREE.AdditiveBlending,
          sizeAttenuation: true
        })
        break
      case 'water':
        material = new THREE.PointsMaterial({
          color: effect.color,
          size: 0.1,
          transparent: true,
          opacity: 0.6,
          sizeAttenuation: true
        })
        break
      case 'smoke':
        material = new THREE.PointsMaterial({
          color: effect.color,
          size: 0.25,
          transparent: true,
          opacity: 0.5,
          sizeAttenuation: true
        })
        break
      case 'mist':
        material = new THREE.PointsMaterial({
          color: effect.color,
          size: 0.22,
          transparent: true,
          opacity: 0.4,
          sizeAttenuation: true
        })
        break
      case 'darkness':
        material = new THREE.PointsMaterial({
          color: effect.color,
          size: 0.18,
          transparent: true,
          opacity: 0.6,
          sizeAttenuation: true
        })
        break
      case 'blood':
        material = new THREE.PointsMaterial({
          color: effect.color,
          size: 0.12,
          transparent: true,
          opacity: 0.7,
          sizeAttenuation: true
        })
        break
      case 'lightbeam':
        material = new THREE.PointsMaterial({
          color: effect.color,
          size: 0.15,
          transparent: true,
          opacity: 0.8,
          blending: THREE.AdditiveBlending,
          sizeAttenuation: true
        })
        break
      case 'feather':
        material = new THREE.PointsMaterial({
          color: effect.color,
          size: 0.12,
          transparent: true,
          opacity: 0.7,
          blending: THREE.AdditiveBlending,
          sizeAttenuation: true
        })
        break
      case 'stars':
        material = new THREE.PointsMaterial({
          color: effect.color,
          size: 0.1,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          sizeAttenuation: true
        })
        break
      case 'magic':
        material = new THREE.PointsMaterial({
          color: effect.color,
          size: 0.13,
          transparent: true,
          opacity: 0.7,
          blending: THREE.AdditiveBlending,
          sizeAttenuation: true
        })
        break
      default:
        material = new THREE.PointsMaterial({
          color: effect.color,
          size: 0.12,
          transparent: true,
          opacity: 0.6,
          sizeAttenuation: true
        })
    }

    const particles = new THREE.Points(geometry, material)
    this.scene.add(particles)

    this.particleSystems.set(beastId, {
      mesh: particles,
      velocities,
      lifetimes,
      effectType,
      beastPosition: beast.group.position.clone()
    })
  }

  removeParticleEffect(beastId) {
    const system = this.particleSystems.get(beastId)
    if (system) {
      this.scene.remove(system.mesh)
      system.mesh.geometry.dispose()
      system.mesh.material.dispose()
      this.particleSystems.delete(beastId)
    }
  }

  updateParticles() {
    this.particleSystems.forEach((system, beastId) => {
      const positions = system.mesh.geometry.attributes.position.array
      const { velocities, lifetimes, effectType, beastPosition } = system

      for (let i = 0; i < lifetimes.length; i++) {
        lifetimes[i] -= 0.008

        if (lifetimes[i] <= 0) {
          lifetimes[i] = 1
          const angle = Math.random() * Math.PI * 2
          const radius = Math.random() * 2
          positions[i * 3] = beastPosition.x + Math.cos(angle) * radius
          positions[i * 3 + 1] = beastPosition.y + 0.5
          positions[i * 3 + 2] = beastPosition.z + Math.sin(angle) * radius
        }

        switch (effectType) {
          case 'cloud':
            positions[i * 3] += velocities[i * 3] + Math.sin(Date.now() * 0.001 + i) * 0.003
            positions[i * 3 + 1] += velocities[i * 3 + 1]
            positions[i * 3 + 2] += velocities[i * 3 + 2] + Math.cos(Date.now() * 0.001 + i) * 0.003
            break
          case 'tornado':
            const tx = positions[i * 3] - beastPosition.x
            const tz = positions[i * 3 + 2] - beastPosition.z
            const angle = 0.06
            positions[i * 3] = beastPosition.x + tx * Math.cos(angle) - tz * Math.sin(angle)
            positions[i * 3 + 2] = beastPosition.z + tx * Math.sin(angle) + tz * Math.cos(angle)
            positions[i * 3 + 1] += velocities[i * 3 + 1]
            break
          case 'fire':
            positions[i * 3] += (Math.random() - 0.5) * 0.025
            positions[i * 3 + 1] += velocities[i * 3 + 1] * 1.5
            positions[i * 3 + 2] += (Math.random() - 0.5) * 0.025
            break
          case 'water':
            positions[i * 3] += Math.sin(Date.now() * 0.002 + i) * 0.006
            positions[i * 3 + 1] += velocities[i * 3 + 1] * 0.5
            positions[i * 3 + 2] += Math.cos(Date.now() * 0.002 + i) * 0.006
            break
          case 'smoke':
            positions[i * 3] += velocities[i * 3] * 0.5
            positions[i * 3 + 1] += velocities[i * 3 + 1] * 0.8
            positions[i * 3 + 2] += velocities[i * 3 + 2] * 0.5
            break
          default:
            positions[i * 3] += velocities[i * 3]
            positions[i * 3 + 1] += velocities[i * 3 + 1]
            positions[i * 3 + 2] += velocities[i * 3 + 2]
        }
      }

      system.mesh.geometry.attributes.position.needsUpdate = true
    })
  }

  setupEventListeners() {
    this.renderer.domElement.addEventListener('click', (event) => this.onMouseClick(event))
    this.renderer.domElement.addEventListener('mousemove', (event) => this.onMouseMove(event))
    window.addEventListener('resize', () => this.onWindowResize())
  }

  onMouseClick(event) {
    if (this.isAnimating) return

    const rect = this.renderer.domElement.getBoundingClientRect()
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

    this.raycaster.setFromCamera(this.mouse, this.camera)

    const intersectObjects = []
    this.beastModels.forEach((model) => {
      intersectObjects.push(model.group)
    })

    const intersects = this.raycaster.intersectObjects(intersectObjects, true)

    if (intersects.length > 0) {
      let targetObject = intersects[0].object
      while (targetObject.parent && !targetObject.userData.beastId) {
        targetObject = targetObject.parent
      }
      
      const beastId = targetObject.userData?.beastId
      if (beastId) {
        this.selectBeast(beastId)
      }
    }
  }

  onMouseMove(event) {
    const rect = this.renderer.domElement.getBoundingClientRect()
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

    this.raycaster.setFromCamera(this.mouse, this.camera)

    const intersectObjects = []
    this.beastModels.forEach((model) => {
      intersectObjects.push(model.group)
    })

    const intersects = this.raycaster.intersectObjects(intersectObjects, true)

    if (intersects.length > 0) {
      this.container.style.cursor = 'pointer'
    } else {
      this.container.style.cursor = 'default'
    }
  }

  onWindowResize() {
    const width = this.container.clientWidth
    const height = this.container.clientHeight

    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(width, height)
  }

  selectBeast(beastId) {
    if (this.selectedBeast === beastId) return

    if (this.selectedBeast) {
      this.removeParticleEffect(this.selectedBeast)
    }

    this.selectedBeast = beastId
    const beast = this.beastModels.get(beastId)
    if (!beast) return

    this.isAnimating = true
    const targetPosition = beast.group.position.clone()
    const offset = new THREE.Vector3(0, 4, 6)
    const cameraTargetPosition = targetPosition.clone().add(offset)

    const startPosition = this.camera.position.clone()
    const startTarget = this.controls.target.clone()
    const duration = 1000
    const startTime = Date.now()

    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const easeProgress = 1 - Math.pow(1 - progress, 3)

      this.camera.position.lerpVectors(startPosition, cameraTargetPosition, easeProgress)
      this.controls.target.lerpVectors(startTarget, targetPosition, easeProgress)
      this.controls.update()

      if (progress < 1) {
        requestAnimationFrame(animate)
      } else {
        this.isAnimating = false
        this.createParticleEffect(beastId, beast.beastData.effectType)
        if (this.onBeastClick) {
          this.onBeastClick(beast.beastData)
        }
      }
    }

    animate()
  }

  resetCamera() {
    if (this.isAnimating) return

    this.isAnimating = true

    if (this.selectedBeast) {
      this.removeParticleEffect(this.selectedBeast)
      this.selectedBeast = null
    }

    const startPosition = this.camera.position.clone()
    const startTarget = this.controls.target.clone()
    const duration = 1200
    const startTime = Date.now()

    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const easeProgress = 1 - Math.pow(1 - progress, 3)

      this.camera.position.lerpVectors(startPosition, this.originalCameraPosition, easeProgress)
      this.controls.target.lerpVectors(startTarget, this.originalCameraTarget, easeProgress)
      this.controls.update()

      if (progress < 1) {
        requestAnimationFrame(animate)
      } else {
        this.isAnimating = false
      }
    }

    animate()
  }

  focusOnBeast(beastId) {
    this.selectBeast(beastId)
  }

  filterBeasts(category) {
    this.beastModels.forEach((model, beastId) => {
      const beast = model.beastData
      const matches = category === 'all' || 
        (Array.isArray(beast.category) && beast.category.includes(category)) ||
        beast.category === category
      
      if (matches) {
        model.group.visible = true
        model.glow.visible = true
      } else {
        model.group.visible = false
        model.glow.visible = false
      }
    })
  }

  searchBeasts(query) {
    if (!query || query.trim() === '') {
      this.beastModels.forEach((model) => {
        model.group.visible = true
        model.glow.visible = true
      })
      return null
    }

    const lowerQuery = query.toLowerCase()
    let firstMatch = null

    this.beastModels.forEach((model, beastId) => {
      const beast = model.beastData
      const match = beast.name.toLowerCase().includes(lowerQuery) ||
                    beast.pinyin.toLowerCase().includes(lowerQuery) ||
                    beast.origin.toLowerCase().includes(lowerQuery)
      
      if (match) {
        model.group.visible = true
        model.glow.visible = true
        if (!firstMatch) {
          firstMatch = beast
        }
      } else {
        model.group.visible = false
        model.glow.visible = false
      }
    })

    return firstMatch
  }

  closeBeastDetail() {
    if (this.selectedBeast) {
      this.removeParticleEffect(this.selectedBeast)
      this.selectedBeast = null
    }
  }

  reset() {
    this.resetCamera()
    this.beastModels.forEach((model) => {
      model.group.visible = true
      model.glow.visible = true
    })
  }

  animate() {
    this.animationId = requestAnimationFrame(() => this.animate())

    const time = this.clock.getElapsedTime()

    this.beastModels.forEach((model, id) => {
      if (id !== this.selectedBeast) {
        model.mainMesh.rotation.y = Math.sin(time * 0.5 + model.floatOffset) * 0.15
        model.mainMesh.position.y = 1.8 + Math.sin(time * 1.5 + model.floatOffset) * 0.08
        model.glow.rotation.y = time * 0.2
      } else {
        model.mainMesh.rotation.y += 0.01
        model.glow.rotation.y += 0.02
        const scale = 1 + Math.sin(time * 3) * 0.03
        model.glow.scale.setScalar(scale)
      }
    })

    if (this.stars) {
      this.stars.rotation.y = time * 0.02
    }

    this.updateParticles()

    this.controls.update()
    this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId)
    }

    this.particleSystems.forEach((system) => {
      this.scene.remove(system.mesh)
      system.mesh.geometry.dispose()
      system.mesh.material.dispose()
    })
    this.particleSystems.clear()

    this.beastModels.forEach((model) => {
      this.scene.remove(model.group)
    })
    this.beastModels.clear()

    this.renderer.dispose()
    this.container.removeChild(this.renderer.domElement)

    window.removeEventListener('resize', this.onWindowResize)
  }
}