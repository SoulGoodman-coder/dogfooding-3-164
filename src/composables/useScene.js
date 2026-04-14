import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { beasts } from '../data/beasts.js'

export class SceneManager {
  constructor(container, options = {}) {
    this.container = container
    this.width = container.clientWidth
    this.height = container.clientHeight
    this.callbacks = {}
    
    this.selectedBeast = null
    this.beastMeshes = new Map()
    this.beastLabels = new Map()
    this.beastEffects = new Map()
    this.activeEffect = null
    
    this.init()
  }
  
  on(event, callback) {
    this.callbacks[event] = callback
  }
  
  emit(event, data) {
    if (this.callbacks[event]) {
      this.callbacks[event](data)
    }
  }
  
  init() {
    this.scene = new THREE.Scene()
    
    this.camera = new THREE.PerspectiveCamera(60, this.width / this.height, 0.1, 1000)
    this.camera.position.set(0, 12, 22)
    
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    this.renderer.setSize(this.width, this.height)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.setClearColor(0x0a0a12, 1)
    this.container.appendChild(this.renderer.domElement)
    
    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.05
    this.controls.minDistance = 8
    this.controls.maxDistance = 40
    this.controls.maxPolarAngle = Math.PI / 2.1
    this.controls.target.set(0, 0, 0)
    
    this.setupLights()
    this.createEnvironment()
    this.createBeasts()
    this.setupRaycaster()
    
    window.addEventListener('resize', () => this.onResize())
  }
  
  setupLights() {
    const ambientLight = new THREE.AmbientLight(0x404050, 0.6)
    this.scene.add(ambientLight)
    
    const mainLight = new THREE.DirectionalLight(0xffeedd, 1.0)
    mainLight.position.set(10, 20, 10)
    this.scene.add(mainLight)
    
    const fillLight = new THREE.DirectionalLight(0x8888ff, 0.3)
    fillLight.position.set(-10, 10, -10)
    this.scene.add(fillLight)
    
    const pointLight = new THREE.PointLight(0xd4af37, 0.5, 50)
    pointLight.position.set(0, 15, 0)
    this.scene.add(pointLight)
  }
  
  createEnvironment() {
    const starGeometry = new THREE.BufferGeometry()
    const starCount = 2000
    const positions = new Float32Array(starCount * 3)
    
    for (let i = 0; i < starCount * 3; i += 3) {
      const radius = 100 + Math.random() * 100
      const theta = Math.random() * Math.PI * 2
      const phi = Math.random() * Math.PI
      
      positions[i] = radius * Math.sin(phi) * Math.cos(theta)
      positions[i + 1] = radius * Math.cos(phi)
      positions[i + 2] = radius * Math.sin(phi) * Math.sin(theta)
    }
    
    starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    
    const starMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.5,
      transparent: true,
      opacity: 0.8
    })
    
    const stars = new THREE.Points(starGeometry, starMaterial)
    this.scene.add(stars)
    
    const platformGeometry = new THREE.CylinderGeometry(15, 16, 2, 64)
    const platformMaterial = new THREE.MeshStandardMaterial({
      color: 0x1a1a2e,
      metalness: 0.3,
      roughness: 0.7
    })
    const platform = new THREE.Mesh(platformGeometry, platformMaterial)
    platform.position.y = -2
    this.scene.add(platform)
    
    const ringGeometry = new THREE.RingGeometry(12, 13, 64)
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0xd4af37,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.3
    })
    const ring = new THREE.Mesh(ringGeometry, ringMaterial)
    ring.rotation.x = -Math.PI / 2
    ring.position.y = -0.9
    this.scene.add(ring)
    
    const innerRingGeometry = new THREE.RingGeometry(9, 9.3, 64)
    const innerRing = new THREE.Mesh(innerRingGeometry, ringMaterial.clone())
    innerRing.material.opacity = 0.2
    innerRing.rotation.x = -Math.PI / 2
    innerRing.position.y = -0.9
    this.scene.add(innerRing)
    
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2
      const pillarGeometry = new THREE.CylinderGeometry(0.3, 0.4, 4, 8)
      const pillarMaterial = new THREE.MeshStandardMaterial({
        color: 0x2a2a3e,
        metalness: 0.5,
        roughness: 0.5
      })
      const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial)
      pillar.position.set(Math.cos(angle) * 14, 0, Math.sin(angle) * 14)
      this.scene.add(pillar)
    }
  }
  
  createBeasts() {
    beasts.forEach(beast => {
      const group = new THREE.Group()
      
      const bodyGeometry = new THREE.IcosahedronGeometry(1, 1)
      const bodyMaterial = new THREE.MeshStandardMaterial({
        color: beast.color,
        metalness: 0.6,
        roughness: 0.3,
        emissive: beast.color,
        emissiveIntensity: 0.15
      })
      const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
      body.userData.beastId = beast.id
      group.add(body)
      
      const hornGeometry = new THREE.ConeGeometry(0.15, 0.5, 8)
      const hornMaterial = new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        metalness: 0.8,
        roughness: 0.2
      })
      
      for (let i = 0; i < 2; i++) {
        const horn = new THREE.Mesh(hornGeometry, hornMaterial)
        horn.position.set(i === 0 ? 0.4 : -0.4, 0.8, 0)
        horn.rotation.z = i === 0 ? -0.3 : 0.3
        group.add(horn)
      }
      
      const eyeGeometry = new THREE.SphereGeometry(0.1, 8, 8)
      const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff })
      
      for (let i = 0; i < 2; i++) {
        const eye = new THREE.Mesh(eyeGeometry, eyeMaterial)
        eye.position.set(i === 0 ? 0.3 : -0.3, 0.3, 0.85)
        group.add(eye)
      }
      
      group.position.set(beast.position.x, beast.position.y + 1.5, beast.position.z)
      group.userData = { beastId: beast.id, beastData: beast }
      
      this.scene.add(group)
      this.beastMeshes.set(beast.id, group)
      
      this.createLabel(beast)
    })
  }
  
  createLabel(beast) {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 64
    const ctx = canvas.getContext('2d')
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0)'
    ctx.fillRect(0, 0, 256, 64)
    
    ctx.font = 'bold 32px "Microsoft YaHei"'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#d4af37'
    ctx.fillText(beast.name, 128, 40)
    
    const texture = new THREE.CanvasTexture(canvas)
    const spriteMaterial = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthTest: false
    })
    const sprite = new THREE.Sprite(spriteMaterial)
    sprite.scale.set(2, 0.5, 1)
    sprite.position.set(beast.position.x, beast.position.y + 3.5, beast.position.z)
    sprite.userData = { beastId: beast.id }
    
    this.scene.add(sprite)
    this.beastLabels.set(beast.id, sprite)
  }
  
  setupRaycaster() {
    this.raycaster = new THREE.Raycaster()
    this.mouse = new THREE.Vector2()
    
    this.renderer.domElement.addEventListener('click', (e) => this.onClick(e))
  }
  
  onClick(event) {
    const rect = this.renderer.domElement.getBoundingClientRect()
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
    
    this.raycaster.setFromCamera(this.mouse, this.camera)
    
    const allObjects = []
    this.beastMeshes.forEach(group => {
      group.traverse(child => {
        if (child.isMesh) {
          child.userData.beastId = group.userData.beastId
          allObjects.push(child)
        }
      })
    })
    
    const labelObjects = []
    this.beastLabels.forEach(sprite => {
      if (sprite.visible) labelObjects.push(sprite)
    })
    
    const intersects = this.raycaster.intersectObjects([...allObjects, ...labelObjects])
    
    if (intersects.length > 0) {
      let beastId = intersects[0].object.userData.beastId
      
      if (!beastId && intersects[0].object.parent) {
        beastId = intersects[0].object.parent.userData.beastId
      }
      
      if (beastId) {
        const beast = beasts.find(b => b.id === beastId)
        if (beast) {
          this.selectBeast(beast)
        }
      }
    }
  }
  
  selectBeast(beast) {
    this.selectedBeast = beast
    this.emit('select', beast)
    
    this.focusOnBeast(beast)
    this.playEffect(beast)
  }
  
  focusOnBeast(beast, instant = false) {
    const targetPosition = new THREE.Vector3(
      beast.position.x,
      beast.position.y + 2,
      beast.position.z + 6
    )
    
    if (instant) {
      this.camera.position.copy(targetPosition)
      this.controls.target.set(beast.position.x, beast.position.y + 1.5, beast.position.z)
    } else {
      this.animateCamera(targetPosition, new THREE.Vector3(beast.position.x, beast.position.y + 1.5, beast.position.z))
    }
  }
  
  animateCamera(targetPos, targetLookAt) {
    const startPos = this.camera.position.clone()
    const startTarget = this.controls.target.clone()
    const duration = 1000
    const startTime = Date.now()
    
    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      
      this.camera.position.lerpVectors(startPos, targetPos, eased)
      this.controls.target.lerpVectors(startTarget, targetLookAt, eased)
      
      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }
    
    animate()
  }
  
  resetView() {
    this.animateCamera(
      new THREE.Vector3(0, 12, 22),
      new THREE.Vector3(0, 0, 0)
    )
  }
  
  playEffect(beast) {
    this.clearEffect()
    
    const effectGroup = new THREE.Group()
    effectGroup.position.set(beast.position.x, beast.position.y + 1.5, beast.position.z)
    
    switch (beast.effect) {
      case 'cloud':
        this.createCloudEffect(effectGroup, beast.color)
        break
      case 'wind':
        this.createWindEffect(effectGroup, beast.color)
        break
      case 'fire':
        this.createFireEffect(effectGroup, beast.color)
        break
      case 'water':
        this.createWaterEffect(effectGroup, beast.color)
        break
      case 'aura':
        this.createAuraEffect(effectGroup, beast.color)
        break
      case 'feather':
        this.createFeatherEffect(effectGroup, beast.color)
        break
      case 'smoke':
        this.createSmokeEffect(effectGroup, beast.color)
        break
      case 'dark':
        this.createDarkEffect(effectGroup, beast.color)
        break
      case 'thorn':
        this.createThornEffect(effectGroup, beast.color)
        break
      case 'corruption':
        this.createCorruptionEffect(effectGroup, beast.color)
        break
      case 'wisdom':
        this.createWisdomEffect(effectGroup, beast.color)
        break
      case 'spirit':
        this.createSpiritEffect(effectGroup, beast.color)
        break
    }
    
    this.scene.add(effectGroup)
    this.activeEffect = { group: effectGroup, type: beast.effect }
  }
  
  createCloudEffect(group, color) {
    const particleCount = 50
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const velocities = []
    
    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2
      const radius = Math.random() * 2
      positions[i * 3] = Math.cos(angle) * radius
      positions[i * 3 + 1] = Math.random() * 3
      positions[i * 3 + 2] = Math.sin(angle) * radius
      velocities.push({
        y: 0.02 + Math.random() * 0.02,
        angle: 0.01,
        radius: radius
      })
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    
    const material = new THREE.PointsMaterial({
      color: color,
      size: 0.3,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending
    })
    
    const particles = new THREE.Points(geometry, material)
    particles.userData = { velocities, type: 'cloud' }
    group.add(particles)
  }
  
  createWindEffect(group, color) {
    const particleCount = 40
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const velocities = []
    
    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2
      const height = Math.random() * 4 - 2
      positions[i * 3] = Math.cos(angle) * 2
      positions[i * 3 + 1] = height
      positions[i * 3 + 2] = Math.sin(angle) * 2
      velocities.push({
        angle: 0.05 + Math.random() * 0.05,
        height: height,
        y: (Math.random() - 0.5) * 0.02
      })
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    
    const material = new THREE.PointsMaterial({
      color: color,
      size: 0.25,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    })
    
    const particles = new THREE.Points(geometry, material)
    particles.userData = { velocities, type: 'wind' }
    group.add(particles)
    
    const snowCount = 30
    const snowGeo = new THREE.BufferGeometry()
    const snowPos = new Float32Array(snowCount * 3)
    const snowVel = []
    
    for (let i = 0; i < snowCount; i++) {
      snowPos[i * 3] = (Math.random() - 0.5) * 5
      snowPos[i * 3 + 1] = Math.random() * 4
      snowPos[i * 3 + 2] = (Math.random() - 0.5) * 5
      snowVel.push({ y: -0.02 - Math.random() * 0.02, x: (Math.random() - 0.5) * 0.01 })
    }
    
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3))
    const snowMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.1, transparent: true, opacity: 0.6 })
    const snow = new THREE.Points(snowGeo, snowMat)
    snow.userData = { velocities: snowVel, type: 'snow' }
    group.add(snow)
  }
  
  createFireEffect(group, color) {
    const particleCount = 60
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const colors = new Float32Array(particleCount * 3)
    const velocities = []
    
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 1.5
      positions[i * 3 + 1] = Math.random() * 2
      positions[i * 3 + 2] = (Math.random() - 0.5) * 1.5
      
      const intensity = Math.random()
      colors[i * 3] = 1
      colors[i * 3 + 1] = 0.3 + intensity * 0.5
      colors[i * 3 + 2] = intensity * 0.2
      
      velocities.push({
        y: 0.03 + Math.random() * 0.03,
        x: (Math.random() - 0.5) * 0.02,
        z: (Math.random() - 0.5) * 0.02,
        life: 1
      })
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    
    const material = new THREE.PointsMaterial({
      size: 0.2,
      transparent: true,
      opacity: 0.9,
      vertexColors: true,
      blending: THREE.AdditiveBlending
    })
    
    const particles = new THREE.Points(geometry, material)
    particles.userData = { velocities, type: 'fire' }
    group.add(particles)
  }
  
  createWaterEffect(group, color) {
    const ringGeometry = new THREE.RingGeometry(0.5, 2, 32)
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide
    })
    
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(ringGeometry, ringMaterial.clone())
      ring.rotation.x = -Math.PI / 2
      ring.position.y = -1 - i * 0.3
      ring.userData = { delay: i * 0.3, baseY: -1 - i * 0.3 }
      group.add(ring)
    }
    
    const fogGeometry = new THREE.SphereGeometry(2, 16, 16)
    const fogMaterial = new THREE.MeshBasicMaterial({
      color: 0x88aaff,
      transparent: true,
      opacity: 0.15
    })
    const fog = new THREE.Mesh(fogGeometry, fogMaterial)
    fog.userData = { type: 'fog' }
    group.add(fog)
  }
  
  createAuraEffect(group, color) {
    const pillarGeometry = new THREE.CylinderGeometry(0.3, 0.8, 6, 16)
    const pillarMaterial = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending
    })
    const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial)
    pillar.userData = { type: 'pillar' }
    group.add(pillar)
    
    const petalCount = 30
    const petalGeometry = new THREE.BufferGeometry()
    const petalPositions = new Float32Array(petalCount * 3)
    const petalVelocities = []
    
    for (let i = 0; i < petalCount; i++) {
      const angle = Math.random() * Math.PI * 2
      const radius = 1 + Math.random() * 2
      petalPositions[i * 3] = Math.cos(angle) * radius
      petalPositions[i * 3 + 1] = Math.random() * 4 - 2
      petalPositions[i * 3 + 2] = Math.sin(angle) * radius
      
      const colors = [[1, 0.5, 0], [1, 0.8, 0.5], [1, 0.2, 0.5], [0.5, 0.8, 1]]
      const c = colors[Math.floor(Math.random() * colors.length)]
      petalVelocities.push({
        y: -0.02 - Math.random() * 0.02,
        angle: Math.random() * 0.02,
        radius: radius,
        color: c
      })
    }
    
    petalGeometry.setAttribute('position', new THREE.BufferAttribute(petalPositions, 3))
    
    const petalMaterial = new THREE.PointsMaterial({
      color: 0xffaa00,
      size: 0.25,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    })
    
    const petals = new THREE.Points(petalGeometry, petalMaterial)
    petals.userData = { velocities: petalVelocities, type: 'petals' }
    group.add(petals)
  }
  
  createFeatherEffect(group, color) {
    const trailCount = 5
    const trails = []
    
    for (let t = 0; t < trailCount; t++) {
      const trailGroup = new THREE.Group()
      const particleCount = 30
      const geometry = new THREE.BufferGeometry()
      const positions = new Float32Array(particleCount * 3)
      const velocities = []
      
      for (let i = 0; i < particleCount; i++) {
        const spread = i * 0.3
        positions[i * 3] = (Math.random() - 0.5) * spread
        positions[i * 3 + 1] = -i * 0.2
        positions[i * 3 + 2] = (Math.random() - 0.5) * spread
        
        const hue = 0.95 + t * 0.01 + Math.random() * 0.05
        velocities.push({
          baseY: -i * 0.2,
          spread: spread,
          delay: t * 0.2
        })
      }
      
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
      
      const hue = 0.95 + t * 0.01
      const trailColor = new THREE.Color().setHSL(hue, 1, 0.5)
      
      const material = new THREE.PointsMaterial({
        color: trailColor,
        size: 0.15,
        transparent: true,
        opacity: 0.8 - t * 0.15,
        blending: THREE.AdditiveBlending
      })
      
      const trail = new THREE.Points(geometry, material)
      trail.rotation.y = (t / trailCount) * Math.PI * 2
      trail.userData = { velocities, type: 'trail', index: t }
      trails.push(trail)
      group.add(trail)
    }
  }
  
  createSmokeEffect(group, color) {
    const smokeCount = 40
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(smokeCount * 3)
    const velocities = []
    
    for (let i = 0; i < smokeCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 0.5
      positions[i * 3 + 1] = Math.random() * 2 - 1
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.5
      
      velocities.push({
        y: 0.02 + Math.random() * 0.02,
        x: (Math.random() - 0.5) * 0.03,
        z: (Math.random() - 0.5) * 0.03,
        life: 1
      })
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    
    const material = new THREE.PointsMaterial({
      color: 0x220033,
      size: 0.4,
      transparent: true,
      opacity: 0.5
    })
    
    const smoke = new THREE.Points(geometry, material)
    smoke.userData = { velocities, type: 'smoke' }
    group.add(smoke)
  }
  
  createDarkEffect(group, color) {
    const particleCount = 30
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const velocities = []
    
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 3
      positions[i * 3 + 1] = Math.random() * 3
      positions[i * 3 + 2] = (Math.random() - 0.5) * 3
      
      velocities.push({
        x: (Math.random() - 0.5) * 0.02,
        y: (Math.random() - 0.5) * 0.02,
        z: (Math.random() - 0.5) * 0.02
      })
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    
    const material = new THREE.PointsMaterial({
      color: 0x444444,
      size: 0.3,
      transparent: true,
      opacity: 0.6
    })
    
    const particles = new THREE.Points(geometry, material)
    particles.userData = { velocities, type: 'dark' }
    group.add(particles)
  }
  
  createThornEffect(group, color) {
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2
      const thornGeometry = new THREE.ConeGeometry(0.1, 1.5, 4)
      const thornMaterial = new THREE.MeshBasicMaterial({
        color: 0x553311,
        transparent: true,
        opacity: 0.7
      })
      const thorn = new THREE.Mesh(thornGeometry, thornMaterial)
      thorn.position.set(Math.cos(angle) * 1.5, 0, Math.sin(angle) * 1.5)
      thorn.rotation.x = Math.PI / 4
      thorn.rotation.z = angle
      group.add(thorn)
    }
  }
  
  createCorruptionEffect(group, color) {
    const particleCount = 35
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const velocities = []
    
    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2
      const radius = Math.random() * 2
      positions[i * 3] = Math.cos(angle) * radius
      positions[i * 3 + 1] = Math.random() * 3 - 1.5
      positions[i * 3 + 2] = Math.sin(angle) * radius
      
      velocities.push({
        y: -0.015 - Math.random() * 0.01,
        angle: Math.random() * 0.02,
        radius: radius
      })
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    
    const material = new THREE.PointsMaterial({
      color: 0x22aa44,
      size: 0.2,
      transparent: true,
      opacity: 0.6
    })
    
    const particles = new THREE.Points(geometry, material)
    particles.userData = { velocities, type: 'corruption' }
    group.add(particles)
  }
  
  createWisdomEffect(group, color) {
    const ringCount = 3
    for (let i = 0; i < ringCount; i++) {
      const ringGeometry = new THREE.TorusGeometry(1 + i * 0.5, 0.02, 8, 32)
      const ringMaterial = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.5 - i * 0.15
      })
      const ring = new THREE.Mesh(ringGeometry, ringMaterial)
      ring.rotation.x = Math.PI / 2 + i * 0.3
      ring.userData = { type: 'wisdomRing', index: i }
      group.add(ring)
    }
    
    const starCount = 20
    const starGeometry = new THREE.BufferGeometry()
    const starPositions = new Float32Array(starCount * 3)
    
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.random() * Math.PI
      const radius = 2 + Math.random() * 1
      starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      starPositions[i * 3 + 1] = radius * Math.cos(phi)
      starPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta)
    }
    
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
    const starMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.15, transparent: true, opacity: 0.8 })
    const stars = new THREE.Points(starGeometry, starMaterial)
    stars.userData = { type: 'wisdomStars' }
    group.add(stars)
  }
  
  createSpiritEffect(group, color) {
    const tailCount = 3
    for (let t = 0; t < tailCount; t++) {
      const trailGroup = new THREE.Group()
      const particleCount = 20
      const geometry = new THREE.BufferGeometry()
      const positions = new Float32Array(particleCount * 3)
      
      for (let i = 0; i < particleCount; i++) {
        const spread = i * 0.2
        positions[i * 3] = (Math.random() - 0.5) * spread
        positions[i * 3 + 1] = -i * 0.15
        positions[i * 3 + 2] = (Math.random() - 0.5) * spread
      }
      
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
      
      const trailMaterial = new THREE.PointsMaterial({
        color: color,
        size: 0.15,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending
      })
      
      const trail = new THREE.Points(geometry, trailMaterial)
      trail.rotation.y = (t / tailCount) * Math.PI * 2 + t * 0.5
      trail.userData = { type: 'spiritTrail', index: t }
      group.add(trail)
    }
  }
  
  clearEffect() {
    if (this.activeEffect) {
      this.scene.remove(this.activeEffect.group)
      this.activeEffect.group.traverse(obj => {
        if (obj.geometry) obj.geometry.dispose()
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach(m => m.dispose())
          } else {
            obj.material.dispose()
          }
        }
      })
      this.activeEffect = null
    }
  }
  
  updateEffects(delta) {
    if (!this.activeEffect) return
    
    this.activeEffect.group.traverse(obj => {
      if (!obj.userData || !obj.userData.type || !obj.geometry) return
      
      const positions = obj.geometry.attributes.position.array
      const velocities = obj.userData.velocities
      
      if (obj.userData.type === 'cloud' && velocities) {
        for (let i = 0; i < positions.length / 3; i++) {
          const v = velocities[i]
          positions[i * 3 + 1] += v.y
          const angle = v.angle + Math.atan2(positions[i * 3 + 2], positions[i * 3])
          const newRadius = v.radius + Math.sin(Date.now() * 0.001 + i) * 0.01
          positions[i * 3] = Math.cos(angle) * newRadius
          positions[i * 3 + 2] = Math.sin(angle) * newRadius
          
          if (positions[i * 3 + 1] > 4) {
            positions[i * 3 + 1] = -0.5
          }
        }
        obj.geometry.attributes.position.needsUpdate = true
      }
      
      if (obj.userData.type === 'wind' && velocities) {
        for (let i = 0; i < positions.length / 3; i++) {
          const v = velocities[i]
          const angle = v.angle * delta * 60
          const x = positions[i * 3]
          const z = positions[i * 3 + 2]
          positions[i * 3] = x * Math.cos(angle) - z * Math.sin(angle)
          positions[i * 3 + 2] = x * Math.sin(angle) + z * Math.cos(angle)
          positions[i * 3 + 1] += v.y
        }
        obj.geometry.attributes.position.needsUpdate = true
      }
      
      if (obj.userData.type === 'snow' && velocities) {
        for (let i = 0; i < positions.length / 3; i++) {
          const v = velocities[i]
          positions[i * 3 + 1] += v.y
          positions[i * 3] += v.x
          if (positions[i * 3 + 1] < -2) {
            positions[i * 3 + 1] = 4
          }
        }
        obj.geometry.attributes.position.needsUpdate = true
      }
      
      if (obj.userData.type === 'fire' && velocities) {
        for (let i = 0; i < positions.length / 3; i++) {
          const v = velocities[i]
          positions[i * 3] += v.x
          positions[i * 3 + 1] += v.y
          positions[i * 3 + 2] += v.z
          v.life -= 0.01
          
          if (v.life <= 0 || positions[i * 3 + 1] > 3) {
            positions[i * 3] = (Math.random() - 0.5) * 1.5
            positions[i * 3 + 1] = 0
            positions[i * 3 + 2] = (Math.random() - 0.5) * 1.5
            v.life = 1
          }
        }
        obj.geometry.attributes.position.needsUpdate = true
      }
      
      if (obj.userData.type === 'pillar') {
        obj.rotation.y += delta * 0.5
        obj.material.opacity = 0.2 + Math.sin(Date.now() * 0.003) * 0.1
      }
      
      if (obj.userData.type === 'petals' && velocities) {
        for (let i = 0; i < positions.length / 3; i++) {
          const v = velocities[i]
          positions[i * 3 + 1] += v.y
          const angle = v.angle + Math.atan2(positions[i * 3 + 2], positions[i * 3])
          positions[i * 3] = Math.cos(angle) * v.radius
          positions[i * 3 + 2] = Math.sin(angle) * v.radius
          
          if (positions[i * 3 + 1] < -2) {
            positions[i * 3 + 1] = 3
          }
        }
        obj.geometry.attributes.position.needsUpdate = true
      }
      
      if (obj.userData.type === 'smoke' && velocities) {
        for (let i = 0; i < positions.length / 3; i++) {
          const v = velocities[i]
          positions[i * 3] += v.x
          positions[i * 3 + 1] += v.y
          positions[i * 3 + 2] += v.z
          
          if (positions[i * 3 + 1] > 2) {
            positions[i * 3] = (Math.random() - 0.5) * 0.5
            positions[i * 3 + 1] = -1
            positions[i * 3 + 2] = (Math.random() - 0.5) * 0.5
          }
        }
        obj.geometry.attributes.position.needsUpdate = true
      }
      
      if (obj.userData.type === 'wisdomRing') {
        obj.rotation.z += delta * (0.5 + obj.userData.index * 0.2)
      }
      
      if (obj.userData.type === 'wisdomStars') {
        obj.rotation.y += delta * 0.3
      }
    })
  }
  
  filterByCategory(category) {
    this.beastMeshes.forEach((group, id) => {
      const beast = beasts.find(b => b.id === id)
      const isMatch = category === 'all' || beast.category.includes(category)
      
      group.traverse(child => {
        if (child.isMesh) {
          if (isMatch) {
            child.material.opacity = 1
            child.material.transparent = false
          } else {
            child.material.transparent = true
            child.material.opacity = 0.2
          }
        }
      })
      
      const label = this.beastLabels.get(id)
      if (label) {
        label.visible = isMatch
        if (!isMatch) {
          label.material.opacity = 0.2
        } else {
          label.material.opacity = 1
        }
      }
    })
  }
  
  searchBeasts(query) {
    const q = query.toLowerCase().trim()
    
    if (!q) {
      this.beastMeshes.forEach((group, id) => {
        group.visible = true
        group.traverse(child => {
          if (child.isMesh) {
            child.material.opacity = 1
            child.material.transparent = false
          }
        })
        const label = this.beastLabels.get(id)
        if (label) {
          label.visible = true
          label.material.opacity = 1
        }
      })
      return null
    }
    
    let firstMatch = null
    
    this.beastMeshes.forEach((group, id) => {
      const beast = beasts.find(b => b.id === id)
      const nameMatch = beast.name.toLowerCase().includes(q)
      const pinyinMatch = beast.pinyin.toLowerCase().includes(q)
      const sourceMatch = beast.source.toLowerCase().includes(q)
      const isMatch = nameMatch || pinyinMatch || sourceMatch
      
      group.visible = isMatch
      group.traverse(child => {
        if (child.isMesh) {
          if (isMatch) {
            child.material.transparent = false
            child.material.opacity = 1
          } else {
            child.material.transparent = true
            child.material.opacity = 0.1
          }
        }
      })
      
      const label = this.beastLabels.get(id)
      if (label) {
        label.visible = isMatch
        if (!isMatch) {
          label.material.opacity = 0.1
        } else {
          label.material.opacity = 1
        }
      }
      
      if (isMatch && !firstMatch) {
        firstMatch = beast
      }
    })
    
    return firstMatch
  }
  
  reset() {
    this.selectedBeast = null
    this.clearEffect()
    
    this.beastMeshes.forEach((group, id) => {
      group.visible = true
      group.traverse(child => {
        if (child.isMesh) {
          child.material.transparent = false
          child.material.opacity = 1
        }
      })
      const label = this.beastLabels.get(id)
      if (label) {
        label.visible = true
        label.material.opacity = 1
      }
    })
    
    this.resetView()
  }
  
  update(time) {
    this.controls.update()
    
    this.beastMeshes.forEach((group, id) => {
      const beast = beasts.find(b => b.id === id)
      group.position.y = beast.position.y + 1.5 + Math.sin(time * 0.001 + group.position.x) * 0.1
      group.rotation.y = time * 0.0002
    })
    
    this.beastLabels.forEach((sprite, id) => {
      const beast = beasts.find(b => b.id === id)
      sprite.position.y = beast.position.y + 3.5 + Math.sin(time * 0.001 + sprite.position.x) * 0.15
    })
    
    this.updateEffects(0.016)
  }
  
  render() {
    this.renderer.render(this.scene, this.camera)
  }
  
  onResize() {
    this.width = this.container.clientWidth
    this.height = this.container.clientHeight
    
    this.camera.aspect = this.width / this.height
    this.camera.updateProjectionMatrix()
    
    this.renderer.setSize(this.width, this.height)
  }
  
  dispose() {
    window.removeEventListener('resize', () => this.onResize())
    
    this.beastMeshes.forEach(group => {
      group.traverse(child => {
        if (child.geometry) child.geometry.dispose()
        if (child.material) child.material.dispose()
      })
    })
    
    this.beastLabels.forEach(sprite => {
      if (sprite.material.map) sprite.material.map.dispose()
      sprite.material.dispose()
    })
    
    this.clearEffect()
    
    this.renderer.dispose()
    this.controls.dispose()
  }
}
