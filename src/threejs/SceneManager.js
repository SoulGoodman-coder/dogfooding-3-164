import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { createCreatureModel } from './CreatureModels'
import { EffectSystem } from './EffectSystem'

export class SceneManager {
  constructor(container) {
    this.container = container
    this.scene = null
    this.camera = null
    this.renderer = null
    this.controls = null
    this.creatures = []
    this.selectedCreature = null
    this.raycaster = new THREE.Raycaster()
    this.mouse = new THREE.Vector2()
    this.effectSystem = null
    this.animationId = null
    this.targetCameraPosition = null
    this.targetLookAt = null
    this.onCreatureSelect = null
    this.onCreatureDeselect = null

    this.init()
  }

  init() {
    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(0x0a0a1a)
    this.scene.fog = new THREE.Fog(0x0a0a1a, 40, 80)

    this.camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    )
    this.camera.position.set(0, 18, 42)

    this.renderer = new THREE.WebGLRenderer({ antialias: true })
    this.renderer.setSize(window.innerWidth, window.innerHeight)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.container.appendChild(this.renderer.domElement)

    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.05
    this.controls.minDistance = 10
    this.controls.maxDistance = 65
    this.controls.maxPolarAngle = Math.PI / 2.1
    this.controls.target.set(0, 1, 0)

    this.effectSystem = new EffectSystem(this.scene)

    this.setupLighting()
    this.createExhibitionHall()
    this.createStarfieldBackground()
    this.setupEventListeners()
    this.animate()
  }

  setupLighting() {
    const ambientLight = new THREE.AmbientLight(0x404060, 0.5)
    this.scene.add(ambientLight)

    const mainLight = new THREE.DirectionalLight(0xffffff, 1.2)
    mainLight.position.set(10, 20, 10)
    mainLight.castShadow = true
    mainLight.shadow.mapSize.width = 2048
    mainLight.shadow.mapSize.height = 2048
    mainLight.shadow.camera.near = 0.5
    mainLight.shadow.camera.far = 100
    mainLight.shadow.camera.left = -30
    mainLight.shadow.camera.right = 30
    mainLight.shadow.camera.top = 30
    mainLight.shadow.camera.bottom = -30
    this.scene.add(mainLight)

    const rimLight = new THREE.DirectionalLight(0xd4af37, 0.6)
    rimLight.position.set(-10, 10, -10)
    this.scene.add(rimLight)

    const pointLight1 = new THREE.PointLight(0x00bcd4, 1, 30)
    pointLight1.position.set(-15, 5, -15)
    this.scene.add(pointLight1)

    const pointLight2 = new THREE.PointLight(0xff5722, 1, 30)
    pointLight2.position.set(15, 5, -15)
    this.scene.add(pointLight2)
  }

  createExhibitionHall() {
    const floorGeometry = new THREE.CylinderGeometry(25, 28, 1, 64)
    const floorMaterial = new THREE.MeshStandardMaterial({
      color: 0x1a1a2e,
      metalness: 0.8,
      roughness: 0.3
    })
    const floor = new THREE.Mesh(floorGeometry, floorMaterial)
    floor.position.y = -0.5
    floor.receiveShadow = true
    this.scene.add(floor)

    const platformGeometry = new THREE.CylinderGeometry(28, 30, 0.5, 64)
    const platformMaterial = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.9,
      roughness: 0.2,
      emissive: 0xd4af37,
      emissiveIntensity: 0.1
    })
    const platform = new THREE.Mesh(platformGeometry, platformMaterial)
    platform.position.y = -1
    this.scene.add(platform)

    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2
      const pillarGeometry = new THREE.CylinderGeometry(0.5, 0.7, 8, 12)
      const pillarMaterial = new THREE.MeshStandardMaterial({
        color: 0x2d2d44,
        metalness: 0.6,
        roughness: 0.4
      })
      const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial)
      pillar.position.set(
        Math.cos(angle) * 27,
        3.5,
        Math.sin(angle) * 27
      )
      pillar.castShadow = true
      this.scene.add(pillar)

      const capGeometry = new THREE.SphereGeometry(0.6, 16, 16)
      const capMaterial = new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        emissive: 0xd4af37,
        emissiveIntensity: 0.3
      })
      const cap = new THREE.Mesh(capGeometry, capMaterial)
      cap.position.copy(pillar.position)
      cap.position.y += 4.5
      this.scene.add(cap)
    }

    const baguaInnerRadius = 5
    const baguaOuterRadius = 8
    const baguaPoints = []
    for (let i = 0; i <= 64; i++) {
      const angle = (i / 64) * Math.PI * 2
      baguaPoints.push(
        new THREE.Vector2(Math.cos(angle) * baguaOuterRadius, Math.sin(angle) * baguaOuterRadius)
      )
    }
    for (let i = 64; i >= 0; i--) {
      const angle = (i / 64) * Math.PI * 2
      baguaPoints.push(
        new THREE.Vector2(Math.cos(angle) * baguaInnerRadius, Math.sin(angle) * baguaInnerRadius)
      )
    }
    const baguaShape = new THREE.Shape(baguaPoints)
    const baguaGeometry = new THREE.ExtrudeGeometry(baguaShape, {
      depth: 0.3,
      bevelEnabled: false
    })
    const baguaMaterial = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      emissive: 0xd4af37,
      emissiveIntensity: 0.15,
      side: THREE.DoubleSide
    })
    const bagua = new THREE.Mesh(baguaGeometry, baguaMaterial)
    bagua.rotation.x = -Math.PI / 2
    bagua.position.y = 0.01
    this.scene.add(bagua)
  }

  createStarfieldBackground() {
    const starGeometry = new THREE.BufferGeometry()
    const starCount = 2000
    const positions = new Float32Array(starCount * 3)
    const colors = new Float32Array(starCount * 3)

    for (let i = 0; i < starCount; i++) {
      const radius = 80 + Math.random() * 40
      const theta = Math.random() * Math.PI * 2
      const phi = Math.random() * Math.PI

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = radius * Math.cos(phi) + 20
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta)

      const color = new THREE.Color()
      color.setHSL(0.1 + Math.random() * 0.2, 0.5 + Math.random() * 0.5, 0.7)
      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b
    }

    starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    starGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const starMaterial = new THREE.PointsMaterial({
      size: 0.3,
      vertexColors: true,
      transparent: true,
      opacity: 0.8
    })

    const stars = new THREE.Points(starGeometry, starMaterial)
    stars.name = 'starfield'
    this.scene.add(stars)
  }

  loadCreatures(creaturesData) {
    creaturesData.forEach((data, index) => {
      const creature = createCreatureModel(data)
      this.creatures.push({
        mesh: creature,
        data: data,
        baseY: data.position.y,
        nameTag: this.createNameTag(data)
      })
      this.scene.add(creature)
    })
  }

  createNameTag(data) {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 64
    const ctx = canvas.getContext('2d')
    
    ctx.clearRect(0, 0, 256, 64)
    ctx.fillStyle = 'rgba(212, 175, 55, 0.9)'
    ctx.font = 'bold 28px Microsoft YaHei'
    ctx.textAlign = 'center'
    ctx.fillText(data.name, 128, 40)

    const texture = new THREE.CanvasTexture(canvas)
    const material = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false
    })
    const sprite = new THREE.Sprite(material)
    sprite.position.set(
      data.position.x,
      data.position.y + 5,
      data.position.z
    )
    sprite.scale.set(4, 1, 1)
    sprite.userData.creatureId = data.id
    this.scene.add(sprite)

    const lightGeometry = new THREE.SphereGeometry(0.3, 16, 16)
    const lightMaterial = new THREE.MeshBasicMaterial({
      color: data.color,
      transparent: true,
      opacity: 0.8
    })
    const light = new THREE.Mesh(lightGeometry, lightMaterial)
    light.position.copy(sprite.position)
    light.position.y -= 0.8
    light.userData.creatureId = data.id
    this.scene.add(light)

    return { sprite, light }
  }

  setupEventListeners() {
    window.addEventListener('resize', () => this.onWindowResize())
    this.renderer.domElement.addEventListener('click', (e) => this.onMouseClick(e))
    this.renderer.domElement.addEventListener('mousemove', (e) => this.onMouseMove(e))
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(window.innerWidth, window.innerHeight)
  }

  onMouseMove(event) {
    this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1
    this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1
  }

  onMouseClick(event) {
    this.raycaster.setFromCamera(this.mouse, this.camera)
    
    const allMeshes = []
    this.creatures.forEach(c => {
      allMeshes.push(c.mesh)
      allMeshes.push(c.nameTag.sprite)
      allMeshes.push(c.nameTag.light)
    })

    const intersects = this.raycaster.intersectObjects(allMeshes, true)
    
    if (intersects.length > 0) {
      let clickedObject = intersects[0].object
      while (clickedObject.parent && !clickedObject.userData.creatureId) {
        clickedObject = clickedObject.parent
      }
      
      if (clickedObject.userData.creatureId) {
        this.selectCreature(clickedObject.userData.creatureId)
      }
    }
  }

  selectCreature(creatureId) {
    const creature = this.creatures.find(c => c.data.id === creatureId)
    if (!creature) return

    this.selectedCreature = creature
    
    const pos = creature.data.position
    this.targetCameraPosition = new THREE.Vector3(
      pos.x - 6,
      pos.y + 6,
      pos.z + 10
    )
    this.targetLookAt = new THREE.Vector3(pos.x, pos.y + 2, pos.z)
    
    this.effectSystem.playEffect(creature.data.effectType, creature.data.position, creature.data.color)
    
    if (this.onCreatureSelect) {
      this.onCreatureSelect(creature.data)
    }
  }

  deselectCreature() {
    if (!this.selectedCreature) return

    this.effectSystem.stopEffect()
    this.selectedCreature = null
    
    this.targetCameraPosition = new THREE.Vector3(0, 18, 42)
    this.targetLookAt = new THREE.Vector3(0, 1, 0)
    
    if (this.onCreatureDeselect) {
      this.onCreatureDeselect()
    }
  }

  filterCreatures(category) {
    this.creatures.forEach(creature => {
      let visible = true
      
      if (category !== 'all') {
        visible = creature.data.category.includes(category)
      }
      
      creature.mesh.traverse(child => {
        if (child.isMesh) {
          child.material = child.material.clone()
          child.material.opacity = visible ? 1 : 0.2
          child.material.transparent = true
        }
      })
      
      creature.nameTag.sprite.material.opacity = visible ? 1 : 0.2
      creature.nameTag.light.material.opacity = visible ? 0.8 : 0.1
    })
  }

  searchCreatures(query) {
    if (!query) {
      this.filterCreatures('all')
      return
    }
    
    query = query.toLowerCase()
    let firstMatch = null
    
    this.creatures.forEach(creature => {
      const nameMatch = creature.data.name.toLowerCase().includes(query)
      const pinyinMatch = creature.data.pinyin.toLowerCase().includes(query)
      const sourceMatch = creature.data.source.toLowerCase().includes(query)
      const idMatch = creature.data.id.includes(query)
      
      const visible = nameMatch || pinyinMatch || sourceMatch || idMatch
      
      if (visible && !firstMatch) {
        firstMatch = creature
      }
      
      creature.mesh.traverse(child => {
        if (child.isMesh) {
          child.material = child.material.clone()
          child.material.opacity = visible ? 1 : 0.1
          child.material.transparent = true
        }
      })
      
      creature.nameTag.sprite.material.opacity = visible ? 1 : 0.1
      creature.nameTag.light.material.opacity = visible ? 0.8 : 0.05
    })
    
    if (firstMatch) {
      const pos = firstMatch.data.position
      this.targetCameraPosition = new THREE.Vector3(
        pos.x - 8,
        pos.y + 8,
        pos.z + 12
      )
      this.targetLookAt = new THREE.Vector3(pos.x, pos.y, pos.z)
    }
  }

  resetView() {
    this.deselectCreature()
    this.filterCreatures('all')
  }

  animate() {
    this.animationId = requestAnimationFrame(() => this.animate())

    const time = Date.now() * 0.001

    this.creatures.forEach((creature, index) => {
      const floatOffset = Math.sin(time + index * 0.5) * 0.3
      creature.mesh.position.y = creature.baseY + floatOffset
      creature.mesh.rotation.y += 0.002
      
      creature.nameTag.light.scale.setScalar(1 + Math.sin(time * 2 + index) * 0.2)
    })

    const starfield = this.scene.getObjectByName('starfield')
    if (starfield) {
      starfield.rotation.y += 0.0001
    }

    if (this.targetCameraPosition) {
      this.camera.position.lerp(this.targetCameraPosition, 0.02)
      this.controls.target.lerp(this.targetLookAt, 0.02)
      
      if (this.camera.position.distanceTo(this.targetCameraPosition) < 0.5) {
        this.targetCameraPosition = null
      }
    }

    this.effectSystem.update()

    this.controls.update()
    this.renderer.render(this.scene, this.camera)
  }

  destroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId)
    }
    this.renderer.dispose()
    this.container.removeChild(this.renderer.domElement)
  }
}
