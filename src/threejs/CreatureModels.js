import * as THREE from 'three'

export function createCreatureModel(data) {
  const group = new THREE.Group()
  group.userData.creatureId = data.id
  group.position.set(data.position.x, data.position.y, data.position.z)

  switch (data.id) {
    case 'qinglong':
      createDragonModel(group, data.color)
      break
    case 'baihu':
      createTigerModel(group, data.color)
      break
    case 'zhuque':
      createVermilionBirdModel(group, data.color)
      break
    case 'xuanwu':
      createTortoiseModel(group, data.color)
      break
    case 'taotie':
      createTaotieModel(group, data.color)
      break
    case 'hundun':
      createHundunModel(group, data.color)
      break
    case 'taowu':
      createTaowuModel(group, data.color)
      break
    case 'qiongqi':
      createQiongqiModel(group, data.color)
      break
    case 'qilin':
      createQilinModel(group, data.color)
      break
    case 'fenghuang':
      createPhoenixModel(group, data.color)
      break
    case 'baize':
      createBaizeModel(group, data.color)
      break
    case 'jiuweihu':
      createNineTailFoxModel(group, data.color)
      break
    default:
      createDefaultModel(group, data.color)
  }

  group.traverse(child => {
    if (child.isMesh) {
      child.castShadow = true
      child.receiveShadow = true
    }
  })

  return group
}

function createDragonModel(group, color) {
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: color,
    metalness: 0.8,
    roughness: 0.2,
    emissive: color,
    emissiveIntensity: 0.25
  })

  const scaleMaterial = new THREE.MeshStandardMaterial({
    color: 0x4ecdc4,
    metalness: 0.9,
    roughness: 0.15,
    emissive: 0x4ecdc4,
    emissiveIntensity: 0.15
  })

  for (let i = 0; i < 16; i++) {
    const t = i / 15
    const segmentGeo = new THREE.SphereGeometry(0.7 - t * 0.35, 20, 20)
    const segment = new THREE.Mesh(segmentGeo, i % 2 === 0 ? bodyMaterial : scaleMaterial)
    segment.position.set(
      Math.sin(i * 0.4) * 0.6,
      Math.cos(i * 0.25) * 0.4,
      -i * 0.55
    )
    segment.rotation.y = Math.sin(i * 0.3) * 0.2
    group.add(segment)
  }

  const headGeo = new THREE.SphereGeometry(0.9, 24, 24)
  const head = new THREE.Mesh(headGeo, bodyMaterial)
  head.position.set(0, 0.6, 1.2)
  head.scale.set(1, 1.3, 1.6)
  group.add(head)

  const snoutGeo = new THREE.SphereGeometry(0.35, 16, 16)
  const snout = new THREE.Mesh(snoutGeo, bodyMaterial)
  snout.position.set(0, 0.4, 2.3)
  snout.scale.set(0.8, 0.7, 1.5)
  group.add(snout)

  const hornGeo = new THREE.ConeGeometry(0.18, 1.3, 12)
  const leftHorn = new THREE.Mesh(hornGeo, scaleMaterial)
  leftHorn.position.set(-0.5, 1.5, 1.4)
  leftHorn.rotation.x = 0.3
  leftHorn.rotation.z = 0.4
  group.add(leftHorn)
  
  const rightHorn = new THREE.Mesh(hornGeo, scaleMaterial)
  rightHorn.position.set(0.5, 1.5, 1.4)
  rightHorn.rotation.x = 0.3
  rightHorn.rotation.z = -0.4
  group.add(rightHorn)

  const antlerGeo = new THREE.CylinderGeometry(0.05, 0.08, 0.8, 8)
  for (let j = 0; j < 2; j++) {
    for (let i = 0; i < 4; i++) {
      const antler = new THREE.Mesh(antlerGeo, scaleMaterial)
      antler.position.set(
        (j - 0.5) * 1 + (i - 1.5) * 0.15,
        1.8 + i * 0.15,
        1 + i * 0.1
      )
      antler.rotation.z = (j - 0.5) * 0.8
      antler.rotation.x = -0.3
      group.add(antler)
    }
  }

  const eyeGeo = new THREE.SphereGeometry(0.12, 12, 12)
  const eyeMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x00ffff,
    emissiveIntensity: 0.8
  })
  const leftEye = new THREE.Mesh(eyeGeo, eyeMaterial)
  leftEye.position.set(-0.35, 0.8, 1.8)
  group.add(leftEye)
  const rightEye = new THREE.Mesh(eyeGeo, eyeMaterial)
  rightEye.position.set(0.35, 0.8, 1.8)
  group.add(rightEye)

  const whiskerGeo = new THREE.CylinderGeometry(0.02, 0.06, 1.8, 8)
  for (let i = 0; i < 6; i++) {
    const whisker = new THREE.Mesh(whiskerGeo, scaleMaterial)
    whisker.position.set(
      (i % 2 - 0.5) * 0.9,
      0.5,
      2.2
    )
    whisker.rotation.x = -0.4 + (i % 3) * 0.15
    whisker.rotation.z = (i - 2.5) * 0.25
    group.add(whisker)
  }

  for (let i = 0; i < 14; i++) {
    const spineGeo = new THREE.ConeGeometry(0.15, 0.6, 10)
    const spine = new THREE.Mesh(spineGeo, scaleMaterial)
    spine.position.set(0, 0.9, -i * 0.6 - 0.3)
    spine.rotation.x = Math.PI + 0.3
    group.add(spine)
  }

  for (let i = 0; i < 4; i++) {
    const clawGeo = new THREE.CylinderGeometry(0.1, 0.15, 0.8, 10)
    const claw = new THREE.Mesh(clawGeo, bodyMaterial)
    const angle = (i / 4) * Math.PI * 2
    claw.position.set(
      Math.cos(angle) * 1.2,
      -0.4,
      Math.sin(angle) * 1.2 - 2
    )
    claw.rotation.x = Math.cos(angle) * 0.6
    claw.rotation.z = -Math.sin(angle) * 0.6
    group.add(claw)
  }
}

function createTigerModel(group, color) {
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 0.3,
    roughness: 0.5
  })
  
  const goldMaterial = new THREE.MeshStandardMaterial({
    color: color,
    metalness: 0.9,
    roughness: 0.2,
    emissive: color,
    emissiveIntensity: 0.25
  })

  const bodyGeo = new THREE.SphereGeometry(1.3, 24, 24)
  const body = new THREE.Mesh(bodyGeo, bodyMaterial)
  body.scale.set(1.6, 1.1, 1.2)
  group.add(body)

  const chestGeo = new THREE.SphereGeometry(0.7, 16, 16)
  const chest = new THREE.Mesh(chestGeo, goldMaterial)
  chest.position.set(1.5, -0.1, 0)
  chest.scale.set(0.8, 0.9, 1)
  group.add(chest)

  const headGeo = new THREE.SphereGeometry(0.75, 24, 24)
  const head = new THREE.Mesh(headGeo, bodyMaterial)
  head.position.set(2.2, 0.4, 0)
  head.scale.set(1, 1.1, 1.1)
  group.add(head)

  const noseGeo = new THREE.SphereGeometry(0.2, 12, 12)
  const nose = new THREE.Mesh(noseGeo, goldMaterial)
  nose.position.set(2.8, 0.35, 0)
  group.add(nose)

  const earGeo = new THREE.ConeGeometry(0.22, 0.5, 12)
  const leftEar = new THREE.Mesh(earGeo, bodyMaterial)
  leftEar.position.set(1.9, 1.1, 0.4)
  leftEar.rotation.z = 0.4
  group.add(leftEar)
  
  const rightEar = new THREE.Mesh(earGeo, bodyMaterial)
  rightEar.position.set(1.9, 1.1, -0.4)
  rightEar.rotation.z = -0.4
  group.add(rightEar)

  const eyeGeo = new THREE.SphereGeometry(0.1, 12, 12)
  const eyeMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd700,
    emissive: 0xffaa00,
    emissiveIntensity: 0.6
  })
  const leftEye = new THREE.Mesh(eyeGeo, eyeMaterial)
  leftEye.position.set(2.4, 0.6, 0.3)
  group.add(leftEye)
  const rightEye = new THREE.Mesh(eyeGeo, eyeMaterial)
  rightEye.position.set(2.4, 0.6, -0.3)
  group.add(rightEye)

  for (let i = 0; i < 20; i++) {
    const stripeGeo = new THREE.BoxGeometry(0.1, 0.5, 0.9)
    const stripe = new THREE.Mesh(stripeGeo, goldMaterial)
    stripe.position.set(
      -1.8 + i * 0.22,
      0.6 + Math.sin(i * 0.5) * 0.2,
      0
    )
    stripe.rotation.z = 0.2 + Math.sin(i) * 0.3
    group.add(stripe)
  }

  for (let i = 0; i < 4; i++) {
    const legGeo = new THREE.CylinderGeometry(0.18, 0.25, 1.4, 12)
    const leg = new THREE.Mesh(legGeo, bodyMaterial)
    leg.position.set(
      -0.8 + (i % 2) * 1.6,
      -1,
      -0.4 + Math.floor(i / 2) * 0.8
    )
    group.add(leg)
    
    for (let j = 0; j < 3; j++) {
      const clawGeo = new THREE.ConeGeometry(0.06, 0.25, 8)
      const claw = new THREE.Mesh(clawGeo, goldMaterial)
      claw.position.set(
        -0.8 + (i % 2) * 1.6 + (j - 1) * 0.1,
        -1.7,
        -0.4 + Math.floor(i / 2) * 0.8
      )
      claw.rotation.x = Math.PI
      group.add(claw)
    }
  }

  const tailGeo = new THREE.CylinderGeometry(0.06, 0.18, 2.8, 12)
  const tail = new THREE.Mesh(tailGeo, bodyMaterial)
  tail.position.set(-2.2, 0.7, 0)
  tail.rotation.z = 0.6
  tail.rotation.x = 0.2
  group.add(tail)

  const tailTipGeo = new THREE.SphereGeometry(0.35, 16, 16)
  const tailTip = new THREE.Mesh(tailTipGeo, goldMaterial)
  tailTip.position.set(-3.5, 1.8, 0.5)
  group.add(tailTip)
}

function createVermilionBirdModel(group, color) {
  const fireMaterial = new THREE.MeshStandardMaterial({
    color: color,
    metalness: 0.4,
    roughness: 0.3,
    emissive: color,
    emissiveIntensity: 0.45
  })

  const orangeMaterial = new THREE.MeshStandardMaterial({
    color: 0xff9800,
    metalness: 0.4,
    roughness: 0.3,
    emissive: 0xff9800,
    emissiveIntensity: 0.35
  })

  const yellowMaterial = new THREE.MeshStandardMaterial({
    color: 0xffeb3b,
    metalness: 0.5,
    roughness: 0.25,
    emissive: 0xffeb3b,
    emissiveIntensity: 0.4
  })

  const bodyGeo = new THREE.SphereGeometry(0.8, 24, 24)
  const body = new THREE.Mesh(bodyGeo, fireMaterial)
  body.scale.set(1, 0.9, 1.3)
  group.add(body)

  const headGeo = new THREE.SphereGeometry(0.5, 20, 20)
  const head = new THREE.Mesh(headGeo, fireMaterial)
  head.position.set(1, 0.3, 0)
  group.add(head)

  const crownGeo = new THREE.ConeGeometry(0.08, 1.1, 10)
  for (let i = 0; i < 7; i++) {
    const materials = [fireMaterial, orangeMaterial, yellowMaterial]
    const crown = new THREE.Mesh(crownGeo, materials[i % 3])
    crown.position.set(0.7 + i * 0.06, 0.8 + i * 0.06, (i - 3) * 0.11)
    crown.rotation.z = 0.35 - i * 0.11
    crown.rotation.x = 0.1
    group.add(crown)
  }

  const beakGeo = new THREE.ConeGeometry(0.15, 0.65, 10)
  const beak = new THREE.Mesh(beakGeo, yellowMaterial)
  beak.position.set(1.45, 0.25, 0)
  beak.rotation.z = -0.15
  group.add(beak)

  const eyeGeo = new THREE.SphereGeometry(0.08, 12, 12)
  const eyeMaterial = new THREE.MeshStandardMaterial({
    color: 0x000000,
    emissive: 0xff6600,
    emissiveIntensity: 0.3
  })
  const leftEye = new THREE.Mesh(eyeGeo, eyeMaterial)
  leftEye.position.set(1.2, 0.45, 0.2)
  group.add(leftEye)
  const rightEye = new THREE.Mesh(eyeGeo, eyeMaterial)
  rightEye.position.set(1.2, 0.45, -0.2)
  group.add(rightEye)

  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 12; i++) {
      const materials = [fireMaterial, orangeMaterial, yellowMaterial]
      const wingFeatherGeo = new THREE.BoxGeometry(0.1, 2.2 - i * 0.1, 0.4)
      const wingFeather = new THREE.Mesh(wingFeatherGeo, materials[i % 3])
      wingFeather.position.set(-0.2 + i * 0.06, 0.35 + i * 0.04, side * (0.6 + i * 0.28))
      wingFeather.rotation.x = 0.4
      wingFeather.rotation.y = side * (0.45 + i * 0.03)
      wingFeather.rotation.z = side * (i * 0.02)
      group.add(wingFeather)
    }
  }

  for (let i = 0; i < 18; i++) {
    const materials = [fireMaterial, orangeMaterial, yellowMaterial]
    const tailGeo = new THREE.BoxGeometry(0.07, 0.07, 3.5 - i * 0.12)
    const tailFeather = new THREE.Mesh(tailGeo, materials[i % 3])
    tailFeather.position.set(
      -0.5 - i * 0.14,
      0.5 - i * 0.06,
      (i - 8.5) * 0.13
    )
    tailFeather.rotation.y = (i - 8.5) * 0.09
    tailFeather.rotation.z = (i - 8.5) * 0.04
    group.add(tailFeather)
  }

  for (let i = 0; i < 2; i++) {
    const legGeo = new THREE.CylinderGeometry(0.06, 0.08, 0.8, 10)
    const leg = new THREE.Mesh(legGeo, yellowMaterial)
    leg.position.set(0.3 + i * 0.2, -0.8, (i - 0.5) * 0.3)
    group.add(leg)
    
    const footGeo = new THREE.SphereGeometry(0.12, 12, 12)
    const foot = new THREE.Mesh(footGeo, yellowMaterial)
    foot.position.set(0.3 + i * 0.2, -1.2, (i - 0.5) * 0.3)
    group.add(foot)
  }
}

function createTortoiseModel(group, color) {
  const shellMaterial = new THREE.MeshStandardMaterial({
    color: 0x2d4a3e,
    metalness: 0.6,
    roughness: 0.5
  })
  
  const waterMaterial = new THREE.MeshStandardMaterial({
    color: color,
    metalness: 0.85,
    roughness: 0.15,
    emissive: color,
    emissiveIntensity: 0.25
  })

  const shellGeo = new THREE.SphereGeometry(1.4, 32, 32)
  const shell = new THREE.Mesh(shellGeo, shellMaterial)
  shell.scale.set(1.5, 0.7, 1.3)
  shell.position.y = 0.4
  group.add(shell)

  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 4; j++) {
      const patternGeo = new THREE.BoxGeometry(0.35, 0.12, 0.55)
      const pattern = new THREE.Mesh(patternGeo, waterMaterial)
      pattern.position.set(
        -0.9 + i * 0.38,
        0.8,
        -0.82 + j * 0.55
      )
      pattern.rotation.z = (j - 1.5) * 0.05
      group.add(pattern)
    }
  }

  const headGeo = new THREE.SphereGeometry(0.4, 20, 20)
  const head = new THREE.Mesh(headGeo, waterMaterial)
  head.position.set(1.8, 0.1, 0)
  head.scale.set(1, 0.9, 0.9)
  group.add(head)

  const eyeGeo = new THREE.SphereGeometry(0.08, 12, 12)
  const eyeMaterial = new THREE.MeshStandardMaterial({
    color: 0xff0000,
    emissive: 0xff0000,
    emissiveIntensity: 0.6
  })
  const leftEye = new THREE.Mesh(eyeGeo, eyeMaterial)
  leftEye.position.set(2, 0.25, 0.2)
  group.add(leftEye)
  const rightEye = new THREE.Mesh(eyeGeo, eyeMaterial)
  rightEye.position.set(2, 0.25, -0.2)
  group.add(rightEye)

  const neckGeo = new THREE.CylinderGeometry(0.22, 0.28, 1, 16)
  const neck = new THREE.Mesh(neckGeo, waterMaterial)
  neck.position.set(1.2, 0.1, 0)
  neck.rotation.z = Math.PI / 2
  group.add(neck)

  for (let i = 0; i < 4; i++) {
    const legGeo = new THREE.CylinderGeometry(0.2, 0.28, 0.7, 14)
    const leg = new THREE.Mesh(legGeo, waterMaterial)
    const angle = (i / 4) * Math.PI * 2
    leg.position.set(
      Math.cos(angle) * 1.1,
      -0.45,
      Math.sin(angle) * 0.85
    )
    leg.rotation.x = Math.cos(angle) * 0.55
    leg.rotation.z = -Math.sin(angle) * 0.55
    group.add(leg)
  }

  const tailGeo = new THREE.CylinderGeometry(0.08, 0.15, 0.8, 12)
  const tail = new THREE.Mesh(tailGeo, waterMaterial)
  tail.position.set(-1.6, -0.1, 0)
  tail.rotation.z = -0.3
  group.add(tail)

  for (let i = 0; i < 12; i++) {
    const snakeGeo = new THREE.SphereGeometry(0.18, 16, 16)
    const snake = new THREE.Mesh(snakeGeo, waterMaterial)
    snake.position.set(
      Math.sin(i * 0.9) * 0.6,
      1 + i * 0.17,
      -1.2 + i * 0.25
    )
    snake.rotation.y = i * 0.3
    group.add(snake)
  }
  
  const snakeHeadGeo = new THREE.SphereGeometry(0.22, 16, 16)
  const snakeHead = new THREE.Mesh(snakeHeadGeo, waterMaterial)
  snakeHead.position.set(0.3, 2.8, 1.5)
  group.add(snakeHead)
}

function createTaotieModel(group, color) {
  const darkMaterial = new THREE.MeshStandardMaterial({
    color: color,
    metalness: 0.7,
    roughness: 0.4,
    emissive: color,
    emissiveIntensity: 0.15
  })

  const bronzeMaterial = new THREE.MeshStandardMaterial({
    color: 0xcd7b3e,
    metalness: 0.9,
    roughness: 0.3
  })

  const bodyGeo = new THREE.SphereGeometry(1.5, 28, 28)
  const body = new THREE.Mesh(bodyGeo, darkMaterial)
  body.scale.set(1.3, 1.4, 1.1)
  group.add(body)

  const mouthGeo = new THREE.SphereGeometry(0.75, 20, 20, 0, Math.PI * 2, 0, Math.PI / 2)
  const mouth = new THREE.Mesh(mouthGeo, darkMaterial)
  mouth.position.set(1, -0.3, 0)
  mouth.scale.set(1.1, 0.9, 1)
  group.add(mouth)

  const innerMouthGeo = new THREE.SphereGeometry(0.6, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2)
  const innerMouthMaterial = new THREE.MeshStandardMaterial({
    color: 0x1a0a1a,
    emissive: 0x4a004a,
    emissiveIntensity: 0.2
  })
  const innerMouth = new THREE.Mesh(innerMouthGeo, innerMouthMaterial)
  innerMouth.position.set(1, -0.35, 0)
  innerMouth.scale.set(0.9, 0.8, 0.9)
  group.add(innerMouth)

  for (let i = 0; i < 12; i++) {
    const toothGeo = new THREE.ConeGeometry(0.09, 0.3, 8)
    const toothMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xf5f5dc,
      roughness: 0.8
    })
    const tooth = new THREE.Mesh(toothGeo, toothMaterial)
    tooth.position.set(
      1.3 + Math.random() * 0.1,
      0.15 + (i % 2) * 0.2,
      -0.45 + i * 0.08
    )
    tooth.rotation.x = i % 2 === 0 ? Math.PI : 0
    group.add(tooth)
  }

  const eyeSocketGeo = new THREE.SphereGeometry(0.3, 16, 16)
  const eyeSocketMaterial = new THREE.MeshStandardMaterial({
    color: 0x2a0a2a
  })
  const leftSocket = new THREE.Mesh(eyeSocketGeo, eyeSocketMaterial)
  leftSocket.position.set(0.7, 0.65, 0.5)
  group.add(leftSocket)
  const rightSocket = new THREE.Mesh(eyeSocketGeo, eyeSocketMaterial)
  rightSocket.position.set(0.7, 0.65, -0.5)
  group.add(rightSocket)

  const eyeGeo = new THREE.SphereGeometry(0.18, 16, 16)
  const eyeMaterial = new THREE.MeshStandardMaterial({
    color: 0xff0000,
    emissive: 0xff2200,
    emissiveIntensity: 0.9
  })
  const leftEye = new THREE.Mesh(eyeGeo, eyeMaterial)
  leftEye.position.set(0.75, 0.7, 0.52)
  group.add(leftEye)
  const rightEye = new THREE.Mesh(eyeGeo, eyeMaterial)
  rightEye.position.set(0.75, 0.7, -0.52)
  group.add(rightEye)

  for (let i = 0; i < 6; i++) {
    const hornGeo = new THREE.ConeGeometry(0.18, 1.3, 12)
    const horn = new THREE.Mesh(hornGeo, bronzeMaterial)
    const angle = (i / 6) * Math.PI * 2.5 - Math.PI / 2
    horn.position.set(
      -0.4 + Math.cos(angle) * 0.6,
      1.1,
      Math.sin(angle) * 0.6
    )
    horn.rotation.x = Math.cos(angle) * 0.6
    horn.rotation.z = -Math.sin(angle) * 0.6 - 0.5
    group.add(horn)
  }

  for (let i = 0; i < 4; i++) {
    const pawGeo = new THREE.SphereGeometry(0.35, 16, 16)
    const paw = new THREE.Mesh(pawGeo, darkMaterial)
    paw.position.set(
      -0.7 + (i % 2) * 1.4,
      -1,
      -0.5 + Math.floor(i / 2)
    )
    group.add(paw)
  }

  for (let i = 0; i < 30; i++) {
    const spikeGeo = new THREE.ConeGeometry(0.08, 0.35, 8)
    const spike = new THREE.Mesh(spikeGeo, bronzeMaterial)
    spike.position.set(
      (Math.random() - 0.5) * 2.5,
      0.8 + Math.random() * 0.5,
      (Math.random() - 0.5) * 1.5
    )
    spike.rotation.x = Math.PI + (Math.random() - 0.5) * 0.5
    spike.rotation.z = (Math.random() - 0.5)
    group.add(spike)
  }
}

function createHundunModel(group, color) {
  const cloudMaterial = new THREE.MeshStandardMaterial({
    color: 0x5a5a6a,
    metalness: 0.2,
    roughness: 0.9,
    transparent: true,
    opacity: 0.75
  })

  const darkMaterial = new THREE.MeshStandardMaterial({
    color: 0x1a1a2a,
    transparent: true,
    opacity: 0.85
  })

  for (let i = 0; i < 30; i++) {
    const size = 0.35 + Math.random() * 0.65
    const blobGeo = new THREE.SphereGeometry(size, 16, 16)
    const blob = new THREE.Mesh(blobGeo, i % 3 === 0 ? darkMaterial : cloudMaterial)
    blob.position.set(
      (Math.random() - 0.5) * 2.2,
      (Math.random() - 0.5) * 1.8,
      (Math.random() - 0.5) * 2.2
    )
    blob.scale.set(
      0.8 + Math.random() * 0.4,
      0.7 + Math.random() * 0.4,
      0.8 + Math.random() * 0.4
    )
    group.add(blob)
  }

  for (let i = 0; i < 8; i++) {
    const tentacleGeo = new THREE.CylinderGeometry(0.08, 0.2, 2, 12)
    const tentacle = new THREE.Mesh(tentacleGeo, darkMaterial)
    const angle = (i / 8) * Math.PI * 2
    tentacle.position.set(
      Math.cos(angle) * 1.2,
      0,
      Math.sin(angle) * 1.2
    )
    tentacle.rotation.x = Math.cos(angle) * 0.8
    tentacle.rotation.z = -Math.sin(angle) * 0.8
    group.add(tentacle)
  }

  const auraGeo = new THREE.SphereGeometry(1.8, 32, 32)
  const auraMaterial = new THREE.MeshStandardMaterial({
    color: 0x000000,
    transparent: true,
    opacity: 0.35,
    side: THREE.BackSide
  })
  const aura = new THREE.Mesh(auraGeo, auraMaterial)
  group.add(aura)

  const coreGeo = new THREE.SphereGeometry(0.5, 24, 24)
  const coreMaterial = new THREE.MeshStandardMaterial({
    color: 0x2a2a3a,
    emissive: 0x3a2a4a,
    emissiveIntensity: 0.3
  })
  const core = new THREE.Mesh(coreGeo, coreMaterial)
  group.add(core)
}

function createTaowuModel(group, color) {
  const beastMaterial = new THREE.MeshStandardMaterial({
    color: color,
    metalness: 0.4,
    roughness: 0.65
  })

  const ivoryMaterial = new THREE.MeshStandardMaterial({
    color: 0xfffff0,
    roughness: 0.7
  })

  const bodyGeo = new THREE.SphereGeometry(1.2, 24, 24)
  const body = new THREE.Mesh(bodyGeo, beastMaterial)
  body.scale.set(1.5, 1.1, 1.1)
  group.add(body)

  const headGeo = new THREE.SphereGeometry(0.65, 24, 24)
  const head = new THREE.Mesh(headGeo, beastMaterial)
  head.position.set(1.6, 0.4, 0)
  head.scale.set(1, 1.15, 1.05)
  group.add(head)

  const muzzleGeo = new THREE.SphereGeometry(0.3, 16, 16)
  const muzzle = new THREE.Mesh(muzzleGeo, beastMaterial)
  muzzle.position.set(2.1, 0.25, 0)
  group.add(muzzle)

  const tuskGeo = new THREE.ConeGeometry(0.12, 1, 10)
  const leftTusk = new THREE.Mesh(tuskGeo, ivoryMaterial)
  leftTusk.position.set(2, 0.05, 0.35)
  leftTusk.rotation.x = 0.6
  leftTusk.rotation.z = 0.4
  group.add(leftTusk)
  
  const rightTusk = new THREE.Mesh(tuskGeo, ivoryMaterial)
  rightTusk.position.set(2, 0.05, -0.35)
  rightTusk.rotation.x = 0.6
  rightTusk.rotation.z = -0.4
  group.add(rightTusk)

  const eyeGeo = new THREE.SphereGeometry(0.1, 12, 12)
  const eyeMaterial = new THREE.MeshStandardMaterial({
    color: 0xff4444,
    emissive: 0xff2222,
    emissiveIntensity: 0.6
  })
  const leftEye = new THREE.Mesh(eyeGeo, eyeMaterial)
  leftEye.position.set(1.8, 0.55, 0.28)
  group.add(leftEye)
  const rightEye = new THREE.Mesh(eyeGeo, eyeMaterial)
  rightEye.position.set(1.8, 0.55, -0.28)
  group.add(rightEye)

  for (let i = 0; i < 4; i++) {
    const legGeo = new THREE.CylinderGeometry(0.18, 0.25, 1.2, 14)
    const leg = new THREE.Mesh(legGeo, beastMaterial)
    leg.position.set(
      -0.7 + (i % 2) * 1.4,
      -0.9,
      -0.4 + Math.floor(i / 2) * 0.8
    )
    group.add(leg)
    
    const hoofGeo = new THREE.SphereGeometry(0.22, 12, 12)
    const hoof = new THREE.Mesh(hoofGeo, ivoryMaterial)
    hoof.position.set(
      -0.7 + (i % 2) * 1.4,
      -1.55,
      -0.4 + Math.floor(i / 2) * 0.8
    )
    group.add(hoof)
  }

  const tailGeo = new THREE.BoxGeometry(2.5, 0.18, 0.18)
  const tail = new THREE.Mesh(tailGeo, beastMaterial)
  tail.position.set(-1.8, 0.4, 0)
  tail.rotation.z = 0.25
  group.add(tail)

  const tailTipGeo = new THREE.SphereGeometry(0.3, 16, 16)
  const tailTip = new THREE.Mesh(tailTipGeo, beastMaterial)
  tailTip.position.set(-3.5, 0.9, 0.2)
  group.add(tailTip)

  const spikeGeo = new THREE.ConeGeometry(0.12, 0.6, 10)
  for (let i = 0; i < 14; i++) {
    const spike = new THREE.Mesh(spikeGeo, beastMaterial)
    spike.position.set(
      -1 + i * 0.17,
      1,
      (Math.random() - 0.5) * 0.7
    )
    spike.rotation.x = Math.PI + 0.2
    spike.rotation.z = (Math.random() - 0.5) * 0.4
    group.add(spike)
  }

  const maneGeo = new THREE.CylinderGeometry(0.05, 0.1, 0.8, 8)
  for (let i = 0; i < 10; i++) {
    const mane = new THREE.Mesh(maneGeo, beastMaterial)
    mane.position.set(
      -0.5 + i * 0.1,
      0.9,
      0
    )
    mane.rotation.x = 0.5 + i * 0.05
    mane.rotation.z = (i - 5) * 0.1
    group.add(mane)
  }
}

function createQiongqiModel(group, color) {
  const beastMaterial = new THREE.MeshStandardMaterial({
    color: color,
    metalness: 0.5,
    roughness: 0.55
  })

  const wingMaterial = new THREE.MeshStandardMaterial({
    color: 0x4a3a2a,
    metalness: 0.4,
    roughness: 0.6
  })

  const bodyGeo = new THREE.SphereGeometry(1.1, 24, 24)
  const body = new THREE.Mesh(bodyGeo, beastMaterial)
  body.scale.set(1.5, 1, 1.1)
  group.add(body)

  const headGeo = new THREE.SphereGeometry(0.6, 20, 20)
  const head = new THREE.Mesh(headGeo, beastMaterial)
  head.position.set(1.6, 0.3, 0)
  group.add(head)

  const snoutGeo = new THREE.SphereGeometry(0.25, 16, 16)
  const snout = new THREE.Mesh(snoutGeo, beastMaterial)
  snout.position.set(2.1, 0.2, 0)
  group.add(snout)

  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 8; i++) {
      const wingFeatherGeo = new THREE.BoxGeometry(0.12, 1.8 - i * 0.12, 0.45)
      const wingFeather = new THREE.Mesh(wingFeatherGeo, i % 2 === 0 ? wingMaterial : beastMaterial)
      wingFeather.position.set(-0.15 + i * 0.07, 0.4 + i * 0.04, side * (0.7 + i * 0.32))
      wingFeather.rotation.x = 0.45
      wingFeather.rotation.y = side * (0.5 + i * 0.04)
      group.add(wingFeather)
    }
  }

  const clawGeo = new THREE.CylinderGeometry(0.15, 0.22, 1, 12)
  const clawMaterial = new THREE.MeshStandardMaterial({
    color: 0x2a2a2a,
    metalness: 0.8,
    roughness: 0.3
  })
  for (let i = 0; i < 4; i++) {
    const claw = new THREE.Mesh(clawGeo, clawMaterial)
    claw.position.set(
      -0.6 + (i % 2) * 1.2,
      -0.8,
      -0.35 + Math.floor(i / 2) * 0.7
    )
    group.add(claw)
    
    for (let j = 0; j < 3; j++) {
      const nailGeo = new THREE.ConeGeometry(0.07, 0.3, 8)
      const nail = new THREE.Mesh(nailGeo, clawMaterial)
      nail.position.set(
        -0.6 + (i % 2) * 1.2 + (j - 1) * 0.12,
        -1.35,
        -0.35 + Math.floor(i / 2) * 0.7
      )
      nail.rotation.x = Math.PI
      group.add(nail)
    }
  }

  const eyeGeo = new THREE.SphereGeometry(0.1, 12, 12)
  const eyeMaterial = new THREE.MeshStandardMaterial({
    color: 0xffff00,
    emissive: 0xffaa00,
    emissiveIntensity: 0.7
  })
  const leftEye = new THREE.Mesh(eyeGeo, eyeMaterial)
  leftEye.position.set(1.8, 0.45, 0.25)
  group.add(leftEye)
  const rightEye = new THREE.Mesh(eyeGeo, eyeMaterial)
  rightEye.position.set(1.8, 0.45, -0.25)
  group.add(rightEye)

  const earGeo = new THREE.ConeGeometry(0.15, 0.45, 10)
  const leftEar = new THREE.Mesh(earGeo, beastMaterial)
  leftEar.position.set(1.3, 0.8, 0.35)
  leftEar.rotation.z = 0.5
  group.add(leftEar)
  const rightEar = new THREE.Mesh(earGeo, beastMaterial)
  rightEar.position.set(1.3, 0.8, -0.35)
  rightEar.rotation.z = -0.5
  group.add(rightEar)

  const tailGeo = new THREE.CylinderGeometry(0.07, 0.15, 1.8, 12)
  const tail = new THREE.Mesh(tailGeo, beastMaterial)
  tail.position.set(-1.5, 0.5, 0)
  tail.rotation.z = 0.4
  group.add(tail)
}

function createQilinModel(group, color) {
  const goldMaterial = new THREE.MeshStandardMaterial({
    color: color,
    metalness: 0.95,
    roughness: 0.15,
    emissive: color,
    emissiveIntensity: 0.35
  })

  const scaleMaterial = new THREE.MeshStandardMaterial({
    color: 0x66bb6a,
    metalness: 0.8,
    roughness: 0.25,
    emissive: 0x4caf50,
    emissiveIntensity: 0.2
  })

  const bodyGeo = new THREE.SphereGeometry(1.1, 24, 24)
  const body = new THREE.Mesh(bodyGeo, scaleMaterial)
  body.scale.set(1.45, 1.05, 1.1)
  group.add(body)

  for (let i = 0; i < 40; i++) {
    const scaleGeo = new THREE.BoxGeometry(0.18, 0.06, 0.25)
    const scale = new THREE.Mesh(scaleGeo, goldMaterial)
    scale.position.set(
      -1.2 + Math.random() * 2.4,
      -0.6 + Math.random() * 1.2,
      -0.7 + Math.random() * 1.4
    )
    scale.lookAt(0, 3, 0)
    group.add(scale)
  }

  const headGeo = new THREE.SphereGeometry(0.55, 24, 24)
  const head = new THREE.Mesh(headGeo, scaleMaterial)
  head.position.set(1.5, 0.5, 0)
  group.add(head)

  const hornGeo = new THREE.ConeGeometry(0.15, 1.4, 14)
  const horn = new THREE.Mesh(hornGeo, goldMaterial)
  horn.position.set(1.5, 1.4, 0)
  horn.rotation.x = 0.15
  group.add(horn)

  for (let i = 0; i < 2; i++) {
    const smallHornGeo = new THREE.ConeGeometry(0.08, 0.7, 10)
    const smallHorn = new THREE.Mesh(smallHornGeo, goldMaterial)
    smallHorn.position.set(1.3 + (i - 0.5) * 0.4, 1.1, (i - 0.5) * 0.4)
    smallHorn.rotation.z = (i - 0.5) * 0.6
    smallHorn.rotation.x = 0.2
    group.add(smallHorn)
  }

  for (let i = 0; i < 10; i++) {
    const whiskerGeo = new THREE.CylinderGeometry(0.025, 0.05, 1.3, 10)
    const whisker = new THREE.Mesh(whiskerGeo, goldMaterial)
    whisker.position.set(
      1.8 + i * 0.06,
      0.5 - i * 0.1,
      (i - 4.5) * 0.14
    )
    whisker.rotation.x = 0.55 + i * 0.06
    whisker.rotation.z = (i - 4.5) * 0.2
    group.add(whisker)
  }

  const eyeGeo = new THREE.SphereGeometry(0.09, 12, 12)
  const eyeMaterial = new THREE.MeshStandardMaterial({
    color: 0x000000,
    emissive: 0xffd700,
    emissiveIntensity: 0.5
  })
  const leftEye = new THREE.Mesh(eyeGeo, eyeMaterial)
  leftEye.position.set(1.7, 0.65, 0.22)
  group.add(leftEye)
  const rightEye = new THREE.Mesh(eyeGeo, eyeMaterial)
  rightEye.position.set(1.7, 0.65, -0.22)
  group.add(rightEye)

  for (let i = 0; i < 4; i++) {
    const legGeo = new THREE.CylinderGeometry(0.2, 0.28, 1.3, 16)
    const leg = new THREE.Mesh(legGeo, scaleMaterial)
    leg.position.set(
      -0.6 + (i % 2) * 1.2,
      -0.85,
      -0.4 + Math.floor(i / 2) * 0.8
    )
    group.add(leg)
    
    const hoofGeo = new THREE.SphereGeometry(0.25, 16, 16)
    const hoof = new THREE.Mesh(hoofGeo, goldMaterial)
    hoof.position.set(
      -0.6 + (i % 2) * 1.2,
      -1.55,
      -0.4 + Math.floor(i / 2) * 0.8
    )
    group.add(hoof)
  }

  for (let i = 0; i < 25; i++) {
    const tailHairGeo = new THREE.CylinderGeometry(0.03, 0.12, 1.8 - i * 0.05, 8)
    const tailHair = new THREE.Mesh(tailHairGeo, goldMaterial)
    tailHair.position.set(
      -1.7 - i * 0.08,
      1 + i * 0.05,
      (i - 12) * 0.08
    )
    tailHair.rotation.z = 0.6 + i * 0.02
    tailHair.rotation.y = (i - 12) * 0.05
    group.add(tailHair)
  }
}

function createPhoenixModel(group, color) {
  const phoenixMaterial = new THREE.MeshStandardMaterial({
    color: color,
    metalness: 0.6,
    roughness: 0.35,
    emissive: color,
    emissiveIntensity: 0.5
  })

  const redMaterial = new THREE.MeshStandardMaterial({
    color: 0xf44336,
    emissive: 0xf44336,
    emissiveIntensity: 0.4
  })

  const purpleMaterial = new THREE.MeshStandardMaterial({
    color: 0x9c27b0,
    emissive: 0x9c27b0,
    emissiveIntensity: 0.3
  })

  const blueMaterial = new THREE.MeshStandardMaterial({
    color: 0x2196f3,
    emissive: 0x2196f3,
    emissiveIntensity: 0.25
  })

  const bodyGeo = new THREE.SphereGeometry(0.7, 24, 24)
  const body = new THREE.Mesh(bodyGeo, phoenixMaterial)
  body.scale.set(1.1, 0.95, 1.4)
  group.add(body)

  const headGeo = new THREE.SphereGeometry(0.4, 20, 20)
  const head = new THREE.Mesh(headGeo, phoenixMaterial)
  head.position.set(0.8, 0.3, 0)
  group.add(head)

  for (let i = 0; i < 9; i++) {
    const crownGeo = new THREE.ConeGeometry(0.07, 1.1, 10)
    const materials = [phoenixMaterial, redMaterial, purpleMaterial, blueMaterial]
    const crown = new THREE.Mesh(crownGeo, materials[i % 4])
    crown.position.set(0.55 + i * 0.05, 0.75 + i * 0.05, (i - 4) * 0.11)
    crown.rotation.z = 0.4 - i * 0.1
    crown.rotation.x = 0.15
    group.add(crown)
  }

  const beakGeo = new THREE.ConeGeometry(0.13, 0.55, 10)
  const beakMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd700,
    emissive: 0xffd700,
    emissiveIntensity: 0.3
  })
  const beak = new THREE.Mesh(beakGeo, beakMaterial)
  beak.position.set(1.15, 0.28, 0)
  beak.rotation.z = -0.2
  group.add(beak)

  const eyeGeo = new THREE.SphereGeometry(0.07, 12, 12)
  const eyeMaterial = new THREE.MeshStandardMaterial({
    color: 0x000000,
    emissive: 0xff6600,
    emissiveIntensity: 0.4
  })
  const leftEye = new THREE.Mesh(eyeGeo, eyeMaterial)
  leftEye.position.set(0.95, 0.42, 0.18)
  group.add(leftEye)
  const rightEye = new THREE.Mesh(eyeGeo, eyeMaterial)
  rightEye.position.set(0.95, 0.42, -0.18)
  group.add(rightEye)

  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 14; i++) {
      const materials = [phoenixMaterial, redMaterial, purpleMaterial, blueMaterial]
      const wingFeatherGeo = new THREE.BoxGeometry(0.09, 2.5 - i * 0.1, 0.38)
      const wingFeather = new THREE.Mesh(wingFeatherGeo, materials[i % 4])
      wingFeather.position.set(-0.15 + i * 0.05, 0.25 + i * 0.03, side * (0.65 + i * 0.3))
      wingFeather.rotation.x = 0.42
      wingFeather.rotation.y = side * (0.48 + i * 0.025)
      group.add(wingFeather)
    }
  }

  for (let i = 0; i < 20; i++) {
    const materials = [phoenixMaterial, redMaterial, purpleMaterial, blueMaterial]
    const tailGeo = new THREE.BoxGeometry(0.07, 0.07, 4 - i * 0.13)
    const tailFeather = new THREE.Mesh(tailGeo, materials[i % 4])
    tailFeather.position.set(
      -0.55 - i * 0.15,
      0.55 - i * 0.06,
      (i - 9.5) * 0.14
    )
    tailFeather.rotation.y = (i - 9.5) * 0.1
    tailFeather.rotation.z = (i - 9.5) * 0.05
    group.add(tailFeather)
  }

  for (let i = 0; i < 2; i++) {
    const legGeo = new THREE.CylinderGeometry(0.05, 0.07, 0.9, 10)
    const leg = new THREE.Mesh(legGeo, beakMaterial)
    leg.position.set(0.25 + i * 0.25, -0.85, (i - 0.5) * 0.3)
    group.add(leg)
    
    const footGeo = new THREE.SphereGeometry(0.11, 12, 12)
    const foot = new THREE.Mesh(footGeo, beakMaterial)
    foot.position.set(0.25 + i * 0.25, -1.3, (i - 0.5) * 0.3)
    group.add(foot)
  }
}

function createBaizeModel(group, color) {
  const whiteMaterial = new THREE.MeshStandardMaterial({
    color: color,
    metalness: 0.4,
    roughness: 0.45,
    emissive: color,
    emissiveIntensity: 0.2
  })

  const goldMaterial = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    metalness: 0.95,
    roughness: 0.15,
    emissive: 0xd4af37,
    emissiveIntensity: 0.3
  })

  const bodyGeo = new THREE.SphereGeometry(1.2, 28, 28)
  const body = new THREE.Mesh(bodyGeo, whiteMaterial)
  body.scale.set(1.5, 1.1, 1.15)
  group.add(body)

  const maneGeo = new THREE.TorusGeometry(0.9, 0.18, 12, 24, Math.PI)
  const mane = new THREE.Mesh(maneGeo, goldMaterial)
  mane.position.set(0.6, 0.95, 0)
  mane.rotation.z = Math.PI / 2
  mane.rotation.y = Math.PI
  group.add(mane)

  for (let i = 0; i < 20; i++) {
    const hairGeo = new THREE.CylinderGeometry(0.03, 0.08, 1.2, 8)
    const hair = new THREE.Mesh(hairGeo, whiteMaterial)
    hair.position.set(
      0.3 + i * 0.06,
      1.1,
      (i - 10) * 0.08
    )
    hair.rotation.x = 0.6 + Math.sin(i) * 0.2
    hair.rotation.z = (i - 10) * 0.1
    group.add(hair)
  }

  const headGeo = new THREE.SphereGeometry(0.65, 24, 24)
  const head = new THREE.Mesh(headGeo, whiteMaterial)
  head.position.set(1.7, 0.6, 0)
  head.scale.set(1, 1.1, 0.95)
  group.add(head)

  const leftHornGeo = new THREE.ConeGeometry(0.17, 1.2, 14)
  const leftHorn = new THREE.Mesh(leftHornGeo, goldMaterial)
  leftHorn.position.set(1.4, 1.25, 0.35)
  leftHorn.rotation.z = 0.35
  leftHorn.rotation.x = 0.25
  group.add(leftHorn)
  
  const rightHorn = new THREE.Mesh(leftHornGeo, goldMaterial)
  rightHorn.position.set(1.4, 1.25, -0.35)
  rightHorn.rotation.z = -0.35
  rightHorn.rotation.x = 0.25
  group.add(rightHorn)

  for (let i = 0; i < 3; i++) {
    const branchGeo = new THREE.ConeGeometry(0.06, 0.5, 8)
    const leftBranch = new THREE.Mesh(branchGeo, goldMaterial)
    leftBranch.position.set(1.3 + i * 0.1, 1.5 + i * 0.1, 0.4 + i * 0.05)
    leftBranch.rotation.z = 0.5 + i * 0.1
    group.add(leftBranch)
    
    const rightBranch = new THREE.Mesh(branchGeo, goldMaterial)
    rightBranch.position.set(1.3 + i * 0.1, 1.5 + i * 0.1, -0.4 - i * 0.05)
    rightBranch.rotation.z = -0.5 - i * 0.1
    group.add(rightBranch)
  }

  for (let i = 0; i < 8; i++) {
    const beardGeo = new THREE.CylinderGeometry(0.025, 0.06, 1.4, 10)
    const beard = new THREE.Mesh(beardGeo, goldMaterial)
    beard.position.set(
      1.9 + i * 0.07,
      0.25 - i * 0.1,
      (i - 3.5) * 0.12
    )
    beard.rotation.x = 0.6 + i * 0.07
    group.add(beard)
  }

  const eyeGeo = new THREE.SphereGeometry(0.1, 14, 14)
  const eyeMaterial = new THREE.MeshStandardMaterial({
    color: 0x000000,
    emissive: 0xadd8e6,
    emissiveIntensity: 0.6
  })
  const leftEye = new THREE.Mesh(eyeGeo, eyeMaterial)
  leftEye.position.set(1.95, 0.75, 0.28)
  group.add(leftEye)
  const rightEye = new THREE.Mesh(eyeGeo, eyeMaterial)
  rightEye.position.set(1.95, 0.75, -0.28)
  group.add(rightEye)

  for (let i = 0; i < 4; i++) {
    const legGeo = new THREE.CylinderGeometry(0.2, 0.26, 1.2, 16)
    const leg = new THREE.Mesh(legGeo, whiteMaterial)
    leg.position.set(
      -0.6 + (i % 2) * 1.2,
      -0.8,
      -0.4 + Math.floor(i / 2) * 0.8
    )
    group.add(leg)
    
    const pawGeo = new THREE.SphereGeometry(0.24, 16, 16)
    const paw = new THREE.Mesh(pawGeo, goldMaterial)
    paw.position.set(
      -0.6 + (i % 2) * 1.2,
      -1.45,
      -0.4 + Math.floor(i / 2) * 0.8
    )
    group.add(paw)
  }

  const tailGeo = new THREE.CylinderGeometry(0.08, 0.2, 2.2, 14)
  const tail = new THREE.Mesh(tailGeo, whiteMaterial)
  tail.position.set(-1.7, 0.7, 0)
  tail.rotation.z = 0.45
  group.add(tail)

  const tailTipGeo = new THREE.SphereGeometry(0.4, 20, 20)
  const tailTip = new THREE.Mesh(tailTipGeo, goldMaterial)
  tailTip.position.set(-3, 1.5, 0.5)
  group.add(tailTip)
}

function createNineTailFoxModel(group, color) {
  const foxMaterial = new THREE.MeshStandardMaterial({
    color: color,
    metalness: 0.5,
    roughness: 0.45,
    emissive: color,
    emissiveIntensity: 0.3
  })

  const whiteMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 0.35,
    roughness: 0.55
  })

  const bodyGeo = new THREE.SphereGeometry(0.9, 24, 24)
  const body = new THREE.Mesh(bodyGeo, foxMaterial)
  body.scale.set(1.4, 1, 1)
  group.add(body)

  const headGeo = new THREE.SphereGeometry(0.58, 24, 24)
  const head = new THREE.Mesh(headGeo, foxMaterial)
  head.position.set(1.3, 0.4, 0)
  group.add(head)

  const snoutGeo = new THREE.SphereGeometry(0.22, 16, 16)
  const snout = new THREE.Mesh(snoutGeo, whiteMaterial)
  snout.position.set(1.7, 0.32, 0)
  snout.scale.set(1, 0.85, 0.9)
  group.add(snout)

  const noseGeo = new THREE.SphereGeometry(0.08, 12, 12)
  const noseMaterial = new THREE.MeshStandardMaterial({
    color: 0x000000
  })
  const nose = new THREE.Mesh(noseGeo, noseMaterial)
  nose.position.set(1.88, 0.35, 0)
  group.add(nose)

  const earGeo = new THREE.ConeGeometry(0.2, 0.6, 12)
  const leftEar = new THREE.Mesh(earGeo, foxMaterial)
  leftEar.position.set(1.05, 0.95, 0.3)
  leftEar.rotation.z = 0.45
  group.add(leftEar)
  const rightEar = new THREE.Mesh(earGeo, foxMaterial)
  rightEar.position.set(1.05, 0.95, -0.3)
  rightEar.rotation.z = -0.45
  group.add(rightEar)

  const earInnerGeo = new THREE.ConeGeometry(0.1, 0.35, 8)
  const earInnerMaterial = new THREE.MeshStandardMaterial({
    color: 0xffc0cb
  })
  const leftEarInner = new THREE.Mesh(earInnerGeo, earInnerMaterial)
  leftEarInner.position.set(1.08, 0.95, 0.3)
  leftEarInner.rotation.z = 0.45
  group.add(leftEarInner)
  const rightEarInner = new THREE.Mesh(earInnerGeo, earInnerMaterial)
  rightEarInner.position.set(1.08, 0.95, -0.3)
  rightEarInner.rotation.z = -0.45
  group.add(rightEarInner)

  const eyeGeo = new THREE.SphereGeometry(0.09, 12, 12)
  const eyeMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd700,
    emissive: 0xff69b4,
    emissiveIntensity: 0.6
  })
  const leftEye = new THREE.Mesh(eyeGeo, eyeMaterial)
  leftEye.position.set(1.5, 0.52, 0.22)
  group.add(leftEye)
  const rightEye = new THREE.Mesh(eyeGeo, eyeMaterial)
  rightEye.position.set(1.5, 0.52, -0.22)
  group.add(rightEye)

  for (let i = 0; i < 4; i++) {
    const legGeo = new THREE.CylinderGeometry(0.12, 0.16, 1, 12)
    const leg = new THREE.Mesh(legGeo, foxMaterial)
    leg.position.set(
      -0.5 + (i % 2) * 1,
      -0.75,
      -0.3 + Math.floor(i / 2) * 0.6
    )
    group.add(leg)
    
    const pawGeo = new THREE.SphereGeometry(0.15, 12, 12)
    const paw = new THREE.Mesh(pawGeo, whiteMaterial)
    paw.position.set(
      -0.5 + (i % 2) * 1,
      -1.25,
      -0.3 + Math.floor(i / 2) * 0.6
    )
    group.add(paw)
  }

  for (let i = 0; i < 9; i++) {
    const tailGeo = new THREE.CylinderGeometry(0.09, 0.22, 2.5, 12)
    const tail = new THREE.Mesh(tailGeo, foxMaterial)
    const angle = (i / 9) * Math.PI - Math.PI / 2
    tail.position.set(
      -1.2 + Math.sin(angle) * 0.6,
      0.7 + i * 0.06,
      Math.cos(angle) * 0.6
    )
    tail.rotation.x = Math.sin(angle) * 0.5
    tail.rotation.z = -0.5 + angle * 0.35
    group.add(tail)

    const tipGeo = new THREE.SphereGeometry(0.18, 12, 12)
    const tip = new THREE.Mesh(tipGeo, whiteMaterial)
    tip.position.set(
      -2.2 + Math.sin(angle) * 1.5,
      1.4 + i * 0.1 + Math.cos(angle) * 0.4,
      Math.cos(angle) * 1.5
    )
    group.add(tip)
  }
}

function createDefaultModel(group, color) {
  const material = new THREE.MeshStandardMaterial({
    color: color,
    metalness: 0.6,
    roughness: 0.4,
    emissive: color,
    emissiveIntensity: 0.25
  })
  
  const geo = new THREE.SphereGeometry(1.2, 32, 32)
  const mesh = new THREE.Mesh(geo, material)
  group.add(mesh)
  
  for (let i = 0; i < 6; i++) {
    const decorGeo = new THREE.OctahedronGeometry(0.3, 0)
    const decor = new THREE.Mesh(decorGeo, material)
    const angle = (i / 6) * Math.PI * 2
    decor.position.set(
      Math.cos(angle) * 1.5,
      Math.sin(i * 0.5) * 0.5,
      Math.sin(angle) * 1.5
    )
    group.add(decor)
  }
}
