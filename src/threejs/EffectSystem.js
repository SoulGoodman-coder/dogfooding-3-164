import * as THREE from 'three'

export class EffectSystem {
  constructor(scene) {
    this.scene = scene
    this.activeEffect = null
    this.particleSystems = []
    this.clock = new THREE.Clock()
  }

  playEffect(effectType, position, color) {
    this.stopEffect()
    
    const pos = new THREE.Vector3(position.x, position.y, position.z)
    
    switch (effectType) {
      case 'cloud':
        this.createCloudEffect(pos, color)
        break
      case 'wind':
        this.createWindEffect(pos, color)
        break
      case 'fire':
        this.createFireEffect(pos, color)
        break
      case 'water':
        this.createWaterEffect(pos, color)
        break
      case 'smoke':
        this.createSmokeEffect(pos, color)
        break
      case 'light':
        this.createLightEffect(pos, color)
        break
      case 'trail':
        this.createTrailEffect(pos, color)
        break
      default:
        this.createDefaultEffect(pos, color)
    }
  }

  stopEffect() {
    this.particleSystems.forEach(system => {
      this.scene.remove(system.mesh)
      if (system.geometry) system.geometry.dispose()
      if (system.material) system.material.dispose()
    })
    this.particleSystems = []
    this.activeEffect = null
  }

  createCloudEffect(position, color) {
    const particleCount = 300
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const velocities = []
    const sizes = new Float32Array(particleCount)

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2
      const radius = Math.random() * 3
      positions[i * 3] = position.x + Math.cos(angle) * radius
      positions[i * 3 + 1] = position.y - 2 + Math.random() * 0.5
      positions[i * 3 + 2] = position.z + Math.sin(angle) * radius
      
      velocities.push({
        x: Math.cos(angle) * 0.01,
        y: 0.02 + Math.random() * 0.02,
        z: Math.sin(angle) * 0.01,
        rotation: Math.random() * 0.02
      })
      sizes[i] = Math.random() * 0.5 + 0.2
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1))

    const material = new THREE.PointsMaterial({
      color: color,
      size: 0.3,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })

    const mesh = new THREE.Points(geometry, material)
    this.scene.add(mesh)

    this.particleSystems.push({
      mesh,
      geometry,
      material,
      velocities,
      update: (time) => {
        const posAttr = geometry.getAttribute('position')
        for (let i = 0; i < particleCount; i++) {
          posAttr.array[i * 3] += velocities[i].x + Math.sin(time + i) * 0.01
          posAttr.array[i * 3 + 1] += velocities[i].y
          posAttr.array[i * 3 + 2] += velocities[i].z + Math.cos(time + i) * 0.01
          
          if (posAttr.array[i * 3 + 1] > position.y + 4) {
            const angle = Math.random() * Math.PI * 2
            const radius = Math.random() * 2
            posAttr.array[i * 3] = position.x + Math.cos(angle) * radius
            posAttr.array[i * 3 + 1] = position.y - 1
            posAttr.array[i * 3 + 2] = position.z + Math.sin(angle) * radius
          }
        }
        posAttr.needsUpdate = true
        mesh.rotation.y += 0.005
      }
    })
  }

  createWindEffect(position, color) {
    const particleCount = 400
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const velocities = []

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2
      const radius = 1 + Math.random() * 2
      positions[i * 3] = position.x + Math.cos(angle) * radius
      positions[i * 3 + 1] = position.y + (Math.random() - 0.5) * 4
      positions[i * 3 + 2] = position.z + Math.sin(angle) * radius
      
      velocities.push({
        angle: angle,
        radius: radius,
        speed: 0.02 + Math.random() * 0.02,
        ySpeed: (Math.random() - 0.5) * 0.01
      })
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    const material = new THREE.PointsMaterial({
      color: color,
      size: 0.15,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    })

    const mesh = new THREE.Points(geometry, material)
    this.scene.add(mesh)

    const snowGeometry = new THREE.BufferGeometry()
    const snowPositions = new Float32Array(100 * 3)
    for (let i = 0; i < 100; i++) {
      snowPositions[i * 3] = position.x + (Math.random() - 0.5) * 6
      snowPositions[i * 3 + 1] = position.y + 3 + Math.random() * 3
      snowPositions[i * 3 + 2] = position.z + (Math.random() - 0.5) * 6
    }
    snowGeometry.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3))
    const snowMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.2,
      transparent: true,
      opacity: 0.9
    })
    const snowMesh = new THREE.Points(snowGeometry, snowMaterial)
    this.scene.add(snowMesh)

    this.particleSystems.push({
      mesh,
      geometry,
      material,
      velocities,
      update: () => {
        const posAttr = geometry.getAttribute('position')
        for (let i = 0; i < particleCount; i++) {
          velocities[i].angle += velocities[i].speed
          posAttr.array[i * 3] = position.x + Math.cos(velocities[i].angle) * velocities[i].radius
          posAttr.array[i * 3 + 1] += velocities[i].ySpeed
          posAttr.array[i * 3 + 2] = position.z + Math.sin(velocities[i].angle) * velocities[i].radius
        }
        posAttr.needsUpdate = true

        const snowPosAttr = snowGeometry.getAttribute('position')
        for (let i = 0; i < 100; i++) {
          snowPosAttr.array[i * 3 + 1] -= 0.02
          snowPosAttr.array[i * 3] += (Math.random() - 0.5) * 0.01
          if (snowPosAttr.array[i * 3 + 1] < position.y - 2) {
            snowPosAttr.array[i * 3] = position.x + (Math.random() - 0.5) * 6
            snowPosAttr.array[i * 3 + 1] = position.y + 5
            snowPosAttr.array[i * 3 + 2] = position.z + (Math.random() - 0.5) * 6
          }
        }
        snowPosAttr.needsUpdate = true
      }
    })
  }

  createFireEffect(position, color) {
    const particleCount = 500
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const colors = new Float32Array(particleCount * 3)
    const velocities = []

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = position.x + (Math.random() - 0.5) * 2
      positions[i * 3 + 1] = position.y - 0.5
      positions[i * 3 + 2] = position.z + (Math.random() - 0.5) * 2
      
      velocities.push({
        x: (Math.random() - 0.5) * 0.01,
        y: 0.03 + Math.random() * 0.03,
        z: (Math.random() - 0.5) * 0.01
      })

      const color = new THREE.Color()
      color.setHSL(0.05 + Math.random() * 0.1, 1, 0.5 + Math.random() * 0.3)
      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const material = new THREE.PointsMaterial({
      size: 0.2,
      transparent: true,
      opacity: 0.8,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })

    const mesh = new THREE.Points(geometry, material)
    this.scene.add(mesh)

    this.particleSystems.push({
      mesh,
      geometry,
      material,
      velocities,
      update: () => {
        const posAttr = geometry.getAttribute('position')
        for (let i = 0; i < particleCount; i++) {
          posAttr.array[i * 3] += velocities[i].x + (Math.random() - 0.5) * 0.01
          posAttr.array[i * 3 + 1] += velocities[i].y
          posAttr.array[i * 3 + 2] += velocities[i].z + (Math.random() - 0.5) * 0.01
          
          if (posAttr.array[i * 3 + 1] > position.y + 3) {
            posAttr.array[i * 3] = position.x + (Math.random() - 0.5) * 1.5
            posAttr.array[i * 3 + 1] = position.y - 0.5
            posAttr.array[i * 3 + 2] = position.z + (Math.random() - 0.5) * 1.5
          }
        }
        posAttr.needsUpdate = true
      }
    })
  }

  createWaterEffect(position, color) {
    const rippleGeometry = new THREE.RingGeometry(0.5, 1, 32)
    const rippleMaterial = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide
    })
    const ripples = []
    for (let i = 0; i < 5; i++) {
      const ripple = new THREE.Mesh(rippleGeometry, rippleMaterial.clone())
      ripple.rotation.x = -Math.PI / 2
      ripple.position.set(position.x, position.y - 1.5, position.z)
      ripple.scale.setScalar(0.1 + i * 0.2)
      this.scene.add(ripple)
      ripples.push({ mesh: ripple, speed: 0.02 + i * 0.005 })
    }

    const particleCount = 200
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const velocities = []

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = position.x + (Math.random() - 0.5) * 4
      positions[i * 3 + 1] = position.y - 1.5 + Math.random() * 0.5
      positions[i * 3 + 2] = position.z + (Math.random() - 0.5) * 4
      velocities.push({
        y: 0.005 + Math.random() * 0.01,
        x: (Math.random() - 0.5) * 0.005,
        z: (Math.random() - 0.5) * 0.005
      })
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const material = new THREE.PointsMaterial({
      color: color,
      size: 0.1,
      transparent: true,
      opacity: 0.4
    })
    const mesh = new THREE.Points(geometry, material)
    this.scene.add(mesh)

    this.particleSystems.push({
      mesh,
      geometry,
      material,
      velocities,
      ripples,
      update: () => {
        ripples.forEach(r => {
          r.mesh.scale.setScalar(r.mesh.scale.x + r.speed)
          r.mesh.material.opacity -= 0.005
          if (r.mesh.scale.x > 3) {
            r.mesh.scale.setScalar(0.1)
            r.mesh.material.opacity = 0.5
          }
        })

        const posAttr = geometry.getAttribute('position')
        for (let i = 0; i < particleCount; i++) {
          posAttr.array[i * 3 + 1] += velocities[i].y
          posAttr.array[i * 3] += velocities[i].x
          posAttr.array[i * 3 + 2] += velocities[i].z
          if (posAttr.array[i * 3 + 1] > position.y + 2) {
            posAttr.array[i * 3 + 1] = position.y - 1.5
          }
        }
        posAttr.needsUpdate = true
      }
    })
  }

  createSmokeEffect(position, color) {
    const particleCount = 250
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const velocities = []

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = position.x + 0.5 + (Math.random() - 0.5)
      positions[i * 3 + 1] = position.y + (Math.random() - 0.5)
      positions[i * 3 + 2] = position.z + (Math.random() - 0.5)
      velocities.push({
        x: (Math.random() - 0.5) * 0.01,
        y: 0.01 + Math.random() * 0.015,
        z: (Math.random() - 0.5) * 0.01,
        drag: 0.5 + Math.random() * 0.5
      })
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const material = new THREE.PointsMaterial({
      color: color,
      size: 0.4,
      transparent: true,
      opacity: 0.5
    })
    const mesh = new THREE.Points(geometry, material)
    this.scene.add(mesh)

    this.particleSystems.push({
      mesh,
      geometry,
      material,
      velocities,
      update: () => {
        const posAttr = geometry.getAttribute('position')
        for (let i = 0; i < particleCount; i++) {
          posAttr.array[i * 3] += velocities[i].x
          posAttr.array[i * 3 + 1] += velocities[i].y
          posAttr.array[i * 3 + 2] += velocities[i].z
          
          if (posAttr.array[i * 3 + 1] > position.y + 3) {
            posAttr.array[i * 3] = position.x + 0.5 + (Math.random() - 0.5) * 0.5
            posAttr.array[i * 3 + 1] = position.y
            posAttr.array[i * 3 + 2] = position.z + (Math.random() - 0.5) * 0.5
          }
        }
        posAttr.needsUpdate = true
      }
    })
  }

  createLightEffect(position, color) {
    const beamGeometry = new THREE.CylinderGeometry(0.3, 0.8, 15, 16, 1, true)
    const beamMaterial = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide
    })
    const beam = new THREE.Mesh(beamGeometry, beamMaterial)
    beam.position.set(position.x, position.y + 7.5, position.z)
    this.scene.add(beam)

    const particleCount = 150
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const colors = new Float32Array(particleCount * 3)
    const velocities = []

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = position.x + (Math.random() - 0.5) * 4
      positions[i * 3 + 1] = position.y + 2 + Math.random() * 5
      positions[i * 3 + 2] = position.z + (Math.random() - 0.5) * 4
      
      velocities.push({
        rotation: Math.random() * Math.PI * 2,
        radius: Math.random(),
        ySpeed: -0.01 - Math.random() * 0.01
      })

      const hue = Math.random()
      const petalColor = new THREE.Color()
      petalColor.setHSL(hue, 0.8, 0.6)
      colors[i * 3] = petalColor.r
      colors[i * 3 + 1] = petalColor.g
      colors[i * 3 + 2] = petalColor.b
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    const material = new THREE.PointsMaterial({
      size: 0.25,
      transparent: true,
      opacity: 0.9,
      vertexColors: true
    })
    const mesh = new THREE.Points(geometry, material)
    this.scene.add(mesh)

    this.particleSystems.push({
      mesh,
      geometry,
      material,
      beam,
      velocities,
      update: (time) => {
        beam.material.opacity = 0.2 + Math.sin(time * 3) * 0.1
        
        const posAttr = geometry.getAttribute('position')
        for (let i = 0; i < particleCount; i++) {
          velocities[i].rotation += 0.02
          posAttr.array[i * 3] = position.x + Math.cos(velocities[i].rotation) * (1 + velocities[i].radius)
          posAttr.array[i * 3 + 1] += velocities[i].ySpeed
          posAttr.array[i * 3 + 2] = position.z + Math.sin(velocities[i].rotation) * (1 + velocities[i].radius)
          
          if (posAttr.array[i * 3 + 1] < position.y - 1) {
            posAttr.array[i * 3 + 1] = position.y + 8
            velocities[i].radius = Math.random()
          }
        }
        posAttr.needsUpdate = true
      }
    })
  }

  createTrailEffect(position, color) {
    const particleCount = 400
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const velocities = []

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = position.x - 1
      positions[i * 3 + 1] = position.y
      positions[i * 3 + 2] = position.z
      velocities.push({
        angle: Math.random() * Math.PI * 2,
        speed: 0.02 + Math.random() * 0.02,
        life: Math.random()
      })
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const material = new THREE.PointsMaterial({
      color: color,
      size: 0.15,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending
    })
    const mesh = new THREE.Points(geometry, material)
    this.scene.add(mesh)

    this.particleSystems.push({
      mesh,
      geometry,
      material,
      velocities,
      update: () => {
        const posAttr = geometry.getAttribute('position')
        for (let i = 0; i < particleCount; i++) {
          velocities[i].life += 0.01
          posAttr.array[i * 3] += Math.cos(velocities[i].angle) * velocities[i].speed
          posAttr.array[i * 3 + 1] += Math.sin(velocities[i].angle) * velocities[i].speed * 0.5
          posAttr.array[i * 3 + 2] -= 0.03
          
          if (velocities[i].life > 1.5) {
            positions[i * 3] = position.x - 1.5 + Math.random()
            positions[i * 3 + 1] = position.y + (Math.random() - 0.5) * 0.5
            positions[i * 3 + 2] = position.z + (Math.random() - 0.5)
            velocities[i].life = 0
            velocities[i].angle = Math.PI + (Math.random() - 0.5) * 0.5
          }
        }
        posAttr.needsUpdate = true
      }
    })
  }

  createDefaultEffect(position, color) {
    const particleCount = 100
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = position.x + (Math.random() - 0.5) * 3
      positions[i * 3 + 1] = position.y + (Math.random() - 0.5) * 3
      positions[i * 3 + 2] = position.z + (Math.random() - 0.5) * 3
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const material = new THREE.PointsMaterial({
      color: color,
      size: 0.2,
      transparent: true,
      opacity: 0.6
    })
    const mesh = new THREE.Points(geometry, material)
    this.scene.add(mesh)

    this.particleSystems.push({
      mesh,
      geometry,
      material,
      update: (time) => {
        mesh.rotation.y = time * 0.5
      }
    })
  }

  update() {
    const time = this.clock.getElapsedTime()
    this.particleSystems.forEach(system => {
      if (system.update) {
        system.update(time)
      }
    })
  }
}
