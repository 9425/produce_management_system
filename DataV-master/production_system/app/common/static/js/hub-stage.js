/**
 * HubStage — command-center visual engine for home page.
 * Canvas particle field + Three.js core + GSAP orbit assist.
 */
window.HubStage = (function () {
  var root = null
  var canvas = null
  var ctx = null
  var threeHost = null
  var renderer = null
  var scene = null
  var camera = null
  var coreMesh = null
  var edges = null
  var coreGroup = null
  var keyLight = null
  var fillLight = null
  var rimLight = null
  var trayRing = null
  var rafId = 0
  var started = false
  var alertMode = false
  var reduced = false
  var particles = []
  var scanAngle = 0
  var orbitPhase = 0
  var pulse = 0
  var hoverKey = null
  var gsapTweens = []
  var resizeObserver = null

  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  function sizeCanvas() {
    if (!root || !canvas) return
    var rect = root.getBoundingClientRect()
    var dpr = Math.min(window.devicePixelRatio || 1, 2)
    var w = Math.max(1, Math.floor(rect.width))
    var h = Math.max(1, Math.floor(rect.height))
    canvas.width = Math.floor(w * dpr)
    canvas.height = Math.floor(h * dpr)
    canvas.style.width = w + 'px'
    canvas.style.height = h + 'px'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (renderer && camera) {
      renderer.setPixelRatio(dpr)
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
  }

  function seedParticles(count) {
    particles = []
    var rect = root.getBoundingClientRect()
    var w = rect.width
    var h = rect.height
    for (var i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.55,
        vy: (Math.random() - 0.5) * 0.55,
        r: 1 + Math.random() * 2.2,
        a: 0.25 + Math.random() * 0.7,
      })
    }
  }

  function initThree() {
    if (!window.THREE || !threeHost) return false
    var THREE = window.THREE
    var rect = root.getBoundingClientRect()
    var w = Math.max(1, rect.width)
    var h = Math.max(1, rect.height)

    scene = new THREE.Scene()
    camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100)
    camera.position.set(0, 0.55, 4.6)
    camera.lookAt(0, 0.35, 0)

    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    renderer.setClearColor(0x000000, 0)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(w, h, false)
    threeHost.innerHTML = ''
    threeHost.appendChild(renderer.domElement)

    var ambient = new THREE.AmbientLight(0x7ec8ff, 0.35)
    scene.add(ambient)

    keyLight = new THREE.DirectionalLight(0xd7f6ff, 1.55)
    keyLight.position.set(2.8, 4.2, 3.2)
    scene.add(keyLight)

    fillLight = new THREE.DirectionalLight(0x3d7dff, 0.55)
    fillLight.position.set(-3.2, 0.8, -1.2)
    scene.add(fillLight)

    rimLight = new THREE.PointLight(0x66e8ff, 1.35, 14)
    rimLight.position.set(0, -0.2, 2.8)
    scene.add(rimLight)

    coreGroup = new THREE.Group()
    coreGroup.position.y = 0.42
    scene.add(coreGroup)

    var geo = new THREE.OctahedronGeometry(0.92, 0)
    var mat
    if (THREE.MeshPhysicalMaterial) {
      mat = new THREE.MeshPhysicalMaterial({
        color: 0x1a6db8,
        metalness: 0.12,
        roughness: 0.08,
        transmission: 0.62,
        thickness: 1.1,
        transparent: true,
        opacity: 0.88,
        emissive: 0x047ab8,
        emissiveIntensity: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
      })
    } else {
      mat = new THREE.MeshStandardMaterial({
        color: 0x1a6db8,
        metalness: 0.25,
        roughness: 0.18,
        transparent: true,
        opacity: 0.72,
        emissive: 0x0490d0,
        emissiveIntensity: 0.35,
      })
    }
    coreMesh = new THREE.Mesh(geo, mat)
    coreGroup.add(coreMesh)

    var edgeGeo = new THREE.EdgesGeometry(geo)
    edges = new THREE.LineSegments(
      edgeGeo,
      new THREE.LineBasicMaterial({ color: 0xb8f4ff, transparent: true, opacity: 0.95 })
    )
    coreMesh.add(edges)

    var inner = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 0),
      new THREE.MeshBasicMaterial({
        color: 0x8cefff,
        transparent: true,
        opacity: 0.55,
      })
    )
    coreMesh.add(inner)

    trayRing = new THREE.Mesh(
      new THREE.RingGeometry(1.15, 1.28, 72),
      new THREE.MeshBasicMaterial({
        color: 0x5ad8ff,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
      })
    )
    trayRing.rotation.x = -Math.PI / 2.15
    trayRing.position.y = -0.55
    coreGroup.add(trayRing)

    var trayOuter = new THREE.Mesh(
      new THREE.RingGeometry(1.42, 1.5, 72),
      new THREE.MeshBasicMaterial({
        color: 0x2f8fff,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
      })
    )
    trayOuter.rotation.x = -Math.PI / 2.15
    trayOuter.position.y = -0.55
    coreGroup.add(trayOuter)

    return true
  }

  function drawCanvas(w, h) {
    ctx.clearRect(0, 0, w, h)

    // radial glow — cold by default; amber only when alert
    var g = ctx.createRadialGradient(w * 0.5, h * 0.40, 8, w * 0.5, h * 0.40, Math.min(w, h) * 0.44)
    if (alertMode) {
      g.addColorStop(0, 'rgba(255, 168, 72, 0.32)')
      g.addColorStop(0.35, 'rgba(0, 170, 255, 0.16)')
      g.addColorStop(1, 'rgba(0, 0, 0, 0)')
    } else {
      g.addColorStop(0, 'rgba(90, 220, 255, 0.36)')
      g.addColorStop(0.4, 'rgba(20, 110, 220, 0.14)')
      g.addColorStop(1, 'rgba(0, 0, 0, 0)')
    }
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)

    // scan cone
    ctx.save()
    ctx.translate(w * 0.5, h * 0.40)
    ctx.rotate(scanAngle)
    if (typeof ctx.createConicGradient === 'function') {
      var sweep = ctx.createConicGradient(0, 0, 0)
      sweep.addColorStop(0, 'rgba(0, 229, 255, 0)')
      sweep.addColorStop(0.07, alertMode ? 'rgba(255, 180, 80, 0.26)' : 'rgba(120, 230, 255, 0.26)')
      sweep.addColorStop(0.16, 'rgba(0, 229, 255, 0)')
      sweep.addColorStop(1, 'rgba(0, 229, 255, 0)')
      ctx.fillStyle = sweep
      ctx.beginPath()
      ctx.arc(0, 0, Math.min(w, h) * 0.36, 0, Math.PI * 2)
      ctx.fill()
    } else {
      ctx.strokeStyle = alertMode ? 'rgba(255,180,80,0.5)' : 'rgba(120,230,255,0.5)'
      ctx.lineWidth = 16
      ctx.beginPath()
      ctx.arc(0, 0, Math.min(w, h) * 0.32, -0.35, 0.55)
      ctx.stroke()
    }
    ctx.restore()

    // particles + links (stay cold; alert only softens amber into links lightly)
    var linkDist = 78
    var i
    var j
    for (i = 0; i < particles.length; i++) {
      var p = particles[i]
      p.x += p.vx
      p.y += p.vy
      if (p.x < 0 || p.x > w) p.vx *= -1
      if (p.y < 0 || p.y > h) p.vy *= -1
      p.x = Math.max(0, Math.min(w, p.x))
      p.y = Math.max(0, Math.min(h, p.y))
    }

    ctx.lineWidth = 1
    for (i = 0; i < particles.length; i++) {
      for (j = i + 1; j < particles.length; j++) {
        var a = particles[i]
        var b = particles[j]
        var dx = a.x - b.x
        var dy = a.y - b.y
        var d = Math.sqrt(dx * dx + dy * dy)
        if (d < linkDist) {
          ctx.strokeStyle = alertMode
            ? 'rgba(120, 200, 255,' + (0.16 * (1 - d / linkDist)) + ')'
            : 'rgba(90, 210, 255,' + (0.2 * (1 - d / linkDist)) + ')'
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.stroke()
        }
      }
    }

    for (i = 0; i < particles.length; i++) {
      var q = particles[i]
      ctx.beginPath()
      ctx.fillStyle = 'rgba(150, 230, 255,' + q.a + ')'
      ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  function updateOrbitNodes() {
    var nodes = root.querySelectorAll('.hub-node')
    if (!nodes.length) return
    var rect = root.getBoundingClientRect()
    var cx = rect.width * 0.5
    var cy = rect.height * 0.40
    var rx = Math.max(92, rect.width * 0.35)
    var ry = Math.max(50, rect.height * 0.27)
    var n = nodes.length
    for (var i = 0; i < n; i++) {
      var el = nodes[i]
      var base = (i / n) * Math.PI * 2 - Math.PI / 2
      var ang = base + orbitPhase
      var boost = (hoverKey && el.classList.contains('node-' + hoverKey)) ? 1.07 : 1
      var x = cx + Math.cos(ang) * rx * boost
      var y = cy + Math.sin(ang) * ry * boost
      el.style.left = x + 'px'
      el.style.top = y + 'px'
    }
  }

  function tick() {
    if (!started) return
    var rect = root.getBoundingClientRect()
    var w = rect.width
    var h = rect.height
    var speed = alertMode ? 1.25 : 1

    scanAngle += 0.022 * speed
    orbitPhase += 0.0042 * speed
    pulse += 0.035 * speed

    if (!reduced && ctx) drawCanvas(w, h)
    updateOrbitNodes()

    if (coreMesh && coreGroup) {
      coreMesh.rotation.y += 0.014 * speed
      coreMesh.rotation.x = Math.sin(pulse * 0.65) * 0.18
      coreGroup.position.y = 0.42 + Math.sin(pulse * 0.8) * 0.05
      var s = 1 + Math.sin(pulse) * (alertMode ? 0.06 : 0.035)
      coreMesh.scale.set(s, s, s)

      if (keyLight) {
        keyLight.intensity = alertMode ? 1.75 + Math.sin(pulse * 1.4) * 0.35 : 1.55
      }
      if (rimLight) {
        rimLight.color.setHex(alertMode ? 0xffb24a : 0x66e8ff)
        rimLight.intensity = alertMode ? 1.8 + Math.sin(pulse * 1.6) * 0.45 : 1.35
      }
      if (coreMesh.material && coreMesh.material.emissive) {
        coreMesh.material.emissive.setHex(alertMode ? 0xc46a12 : 0x047ab8)
        coreMesh.material.emissiveIntensity = alertMode ? 0.42 : 0.22
      }
      if (edges && edges.material) {
        edges.material.color.setHex(alertMode ? 0xffd08a : 0xb8f4ff)
        edges.material.opacity = alertMode ? 1 : 0.95
      }
      if (trayRing && trayRing.material) {
        trayRing.material.color.setHex(alertMode ? 0xffb45a : 0x5ad8ff)
      }
      renderer.render(scene, camera)
    }

    rafId = window.requestAnimationFrame(tick)
  }

  function playEntrance() {
    if (!window.gsap || reduced) return
    var gsap = window.gsap
    gsapTweens.forEach(function (t) { if (t && t.kill) t.kill() })
    gsapTweens = []

    var hit = root.querySelector('.hub-core-hit')
    var kpis = root.querySelector('.hub-core-kpis')
    var nodes = root.querySelectorAll('.hub-node')
    var rings = root.querySelectorAll('.stage-ring')
    var label = root.querySelector('.stage-hub-label')

    gsap.set([hit, kpis, nodes, rings, label], { autoAlpha: 0 })
    gsapTweens.push(gsap.fromTo(rings, { scale: 0.55, autoAlpha: 0 }, {
      scale: 1, autoAlpha: 1, duration: 0.7, stagger: 0.08, ease: 'power2.out',
    }))
    if (hit) {
      gsapTweens.push(gsap.fromTo(hit, { scale: 0.7, autoAlpha: 0 }, {
        scale: 1, autoAlpha: 1, duration: 0.65, delay: 0.12, ease: 'power2.out',
      }))
    }
    if (kpis) {
      gsapTweens.push(gsap.fromTo(kpis, { y: 14, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, duration: 0.55, delay: 0.28, ease: 'power2.out',
      }))
    }
    gsapTweens.push(gsap.fromTo(nodes, { scale: 0.55, autoAlpha: 0 }, {
      scale: 1, autoAlpha: 1, duration: 0.5, delay: 0.3, stagger: 0.06, ease: 'back.out(1.4)',
    }))
    if (label) {
      gsapTweens.push(gsap.fromTo(label, { y: 10, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, duration: 0.45, delay: 0.42, ease: 'power2.out',
      }))
    }

    rings.forEach(function (ring, idx) {
      var dir = idx % 2 === 0 ? 1 : -1
      var dur = 11 - idx * 2
      gsapTweens.push(gsap.to(ring, {
        rotation: dir * 360,
        duration: Math.max(7, dur),
        repeat: -1,
        ease: 'none',
        transformOrigin: '50% 50%',
      }))
    })
  }

  function pulseCore() {
    var hit = root && root.querySelector('.hub-core-hit')
    var kpis = root && root.querySelector('.hub-core-kpis')
    if (!window.gsap) return
    if (hit) {
      window.gsap.fromTo(hit, { boxShadow: '0 0 12px rgba(0,210,255,0.25)' }, {
        boxShadow: alertMode
          ? '0 0 42px rgba(255,160,50,0.85)'
          : '0 0 42px rgba(90,220,255,0.9)',
        duration: 0.32,
        yoyo: true,
        repeat: 1,
        ease: 'power2.out',
      })
    }
    if (kpis) {
      window.gsap.fromTo(kpis, { autoAlpha: 0.7 }, {
        autoAlpha: 1, duration: 0.28, yoyo: true, repeat: 1,
      })
    }
  }

  function init(selector) {
    if (started) return true
    root = typeof selector === 'string' ? document.querySelector(selector) : selector
    if (!root) return false
    reduced = reducedMotion()
    canvas = root.querySelector('#hubCanvas') || root.querySelector('.hub-canvas')
    threeHost = root.querySelector('#hubThree') || root.querySelector('.hub-three')
    if (canvas) ctx = canvas.getContext('2d')

    sizeCanvas()
    if (!reduced) {
      seedParticles(90)
      initThree()
    }
    started = true
    playEntrance()
    rafId = window.requestAnimationFrame(tick)

    if (window.ResizeObserver) {
      resizeObserver = new ResizeObserver(function () {
        sizeCanvas()
        if (!reduced && particles.length < 40) seedParticles(90)
      })
      resizeObserver.observe(root)
    } else {
      window.addEventListener('resize', sizeCanvas)
    }
    return true
  }

  function setAlert(on) {
    alertMode = !!on
    if (root) root.classList.toggle('alert', alertMode)
  }

  function setHover(key) {
    hoverKey = key || null
  }

  function destroy() {
    started = false
    if (rafId) window.cancelAnimationFrame(rafId)
    rafId = 0
    gsapTweens.forEach(function (t) { if (t && t.kill) t.kill() })
    gsapTweens = []
    if (resizeObserver) resizeObserver.disconnect()
    if (renderer) {
      renderer.dispose()
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement)
      }
    }
    renderer = null
    scene = null
    camera = null
    coreMesh = null
    coreGroup = null
    edges = null
    keyLight = null
    fillLight = null
    rimLight = null
    trayRing = null
  }

  return {
    init: init,
    setAlert: setAlert,
    setHover: setHover,
    pulseCore: pulseCore,
    destroy: destroy,
    resize: sizeCanvas,
  }
})()
