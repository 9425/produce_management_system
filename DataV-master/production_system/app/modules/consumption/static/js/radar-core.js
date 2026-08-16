/**
 * ConsumptionRadar — Three.js crystal + GSAP radar sweep for consumption center.
 */
window.ConsumptionRadar = (function () {
  var root = null
  var threeHost = null
  var sweepEl = null
  var nodeEls = []
  var renderer = null
  var scene = null
  var camera = null
  var coreGroup = null
  var coreMesh = null
  var rafId = 0
  var started = false
  var reduced = false
  var paused = false
  var hoverKey = null
  var sweepTween = null
  var resizeObserver = null
  var gsapCtx = null

  var QUADRANTS = [
    { key: 'top-right', from: 315, to: 360 },
    { key: 'top-right', from: 0, to: 45 },
    { key: 'bottom-right', from: 45, to: 135 },
    { key: 'bottom-left', from: 135, to: 225 },
    { key: 'top-left', from: 225, to: 315 },
  ]

  function prefersReduced() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  function sizeThree() {
    if (!root || !renderer || !camera || !threeHost) return
    var rect = threeHost.getBoundingClientRect()
    var w = Math.max(1, Math.floor(rect.width))
    var h = Math.max(1, Math.floor(rect.height))
    var dpr = Math.min(window.devicePixelRatio || 1, 2)
    renderer.setPixelRatio(dpr)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }

  function initThree() {
    if (!window.THREE || !threeHost) return false
    var THREE = window.THREE
    var rect = threeHost.getBoundingClientRect()
    var w = Math.max(1, rect.width)
    var h = Math.max(1, rect.height)

    scene = new THREE.Scene()
    camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 40)
    camera.position.set(0, 0.35, 3.4)
    camera.lookAt(0, 0.1, 0)

    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    renderer.setClearColor(0x000000, 0)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(w, h, false)
    threeHost.innerHTML = ''
    threeHost.appendChild(renderer.domElement)

    scene.add(new THREE.AmbientLight(0x7ec8ff, 0.45))
    var key = new THREE.DirectionalLight(0xd7f6ff, 1.6)
    key.position.set(2.4, 3.2, 2.8)
    scene.add(key)
    var rim = new THREE.PointLight(0x66e8ff, 1.4, 12)
    rim.position.set(-1.2, 0.6, 2.2)
    scene.add(rim)
    var warn = new THREE.PointLight(0xff6ba0, 0.55, 10)
    warn.position.set(1.4, -0.4, 1.6)
    scene.add(warn)

    coreGroup = new THREE.Group()
    scene.add(coreGroup)

    var geo = new THREE.OctahedronGeometry(0.78, 0)
    var mat
    if (THREE.MeshPhysicalMaterial) {
      mat = new THREE.MeshPhysicalMaterial({
        color: 0x8ae8ff,
        metalness: 0.25,
        roughness: 0.18,
        transmission: 0.55,
        thickness: 0.7,
        transparent: true,
        opacity: 0.92,
        emissive: 0x1488cc,
        emissiveIntensity: 0.55,
      })
    } else {
      mat = new THREE.MeshStandardMaterial({
        color: 0x6ad8ff,
        metalness: 0.35,
        roughness: 0.22,
        emissive: 0x0a6aaa,
        emissiveIntensity: 0.7,
      })
    }
    coreMesh = new THREE.Mesh(geo, mat)
    coreGroup.add(coreMesh)

    var edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(geo),
      new THREE.LineBasicMaterial({ color: 0xc8f6ff, transparent: true, opacity: 0.95 })
    )
    coreGroup.add(edges)

    var inner = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.34, 0),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.55,
      })
    )
    coreGroup.add(inner)

    var ring = new THREE.Mesh(
      new THREE.RingGeometry(1.05, 1.18, 64),
      new THREE.MeshBasicMaterial({
        color: 0x00d4ff,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
      })
    )
    ring.rotation.x = -Math.PI / 2.35
    ring.position.y = -0.55
    coreGroup.add(ring)

    return true
  }

  function tick() {
    if (!started) return
    rafId = requestAnimationFrame(tick)
    if (paused || reduced) {
      if (renderer && scene && camera) renderer.render(scene, camera)
      return
    }
    if (coreGroup) {
      coreGroup.rotation.y += 0.012
      coreGroup.rotation.x = Math.sin(performance.now() * 0.0012) * 0.18
      if (coreMesh) {
        var s = 1 + Math.sin(performance.now() * 0.0024) * 0.05
        coreMesh.scale.set(s, s, s)
      }
    }
    if (renderer && scene && camera) renderer.render(scene, camera)
  }

  function angleToKey(deg) {
    var d = ((deg % 360) + 360) % 360
    for (var i = 0; i < QUADRANTS.length; i++) {
      var q = QUADRANTS[i]
      if (d >= q.from && d < q.to) return q.key
    }
    return null
  }

  function setActiveNode(key) {
    nodeEls.forEach(function (el) {
      var match = el.getAttribute('data-pos') === key
      el.classList.toggle('is-scanned', match && !hoverKey)
    })
  }

  function startSweep() {
    if (!window.gsap || !sweepEl || reduced) return
    if (sweepTween) sweepTween.kill()
    window.gsap.set(sweepEl, { rotation: 0, transformOrigin: '50% 50%' })
    sweepTween = window.gsap.to(sweepEl, {
      rotation: 360,
      duration: 4,
      repeat: -1,
      ease: 'none',
      onUpdate: function () {
        if (hoverKey) return
        var deg = Number(window.gsap.getProperty(sweepEl, 'rotation')) || 0
        setActiveNode(angleToKey(deg))
      },
    })
  }

  function bindHover() {
    nodeEls.forEach(function (el) {
      el.addEventListener('mouseenter', onEnter)
      el.addEventListener('mouseleave', onLeave)
    })
  }

  function unbindHover() {
    nodeEls.forEach(function (el) {
      el.removeEventListener('mouseenter', onEnter)
      el.removeEventListener('mouseleave', onLeave)
    })
  }

  function onEnter(e) {
    var el = e.currentTarget
    var key = el.getAttribute('data-pos')
    hoverKey = key
    paused = true
    if (sweepTween) sweepTween.pause()
    nodeEls.forEach(function (node) {
      node.classList.toggle('is-scanned', false)
      node.classList.toggle('is-hot', node === el)
    })
    if (window.gsap && !reduced) {
      window.gsap.to(el, {
        scale: 1.1,
        duration: 0.28,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    }
  }

  function onLeave(e) {
    var el = e.currentTarget
    hoverKey = null
    paused = false
    el.classList.remove('is-hot')
    if (window.gsap && !reduced) {
      window.gsap.to(el, {
        scale: 1,
        duration: 0.28,
        ease: 'power2.out',
        overwrite: 'auto',
        clearProps: 'transform',
      })
    }
    if (sweepTween) sweepTween.resume()
  }

  function playEntrance() {
    if (!window.gsap || !root || reduced) return
    if (gsapCtx && gsapCtx.kill) gsapCtx.kill()
    gsapCtx = window.gsap.context(function () {
      var gsap = window.gsap
      var nodes = root.querySelectorAll('.cc-node')
      var targets = root.parentElement
        ? root.parentElement.querySelectorAll('.cc-target-card')
        : []
      var disk = root.querySelector('.cc-radar-disk')
      var tl = gsap.timeline({ defaults: { ease: 'power2.out' } })
      if (disk) {
        gsap.set(disk, { autoAlpha: 0, scale: 0.86 })
        tl.to(disk, { autoAlpha: 1, scale: 1, duration: 0.55 }, 0)
      }
      if (nodes.length) {
        gsap.set(nodes, { autoAlpha: 0, scale: 0.85 })
        tl.to(nodes, {
          autoAlpha: 1,
          scale: 1,
          duration: 0.45,
          stagger: 0.08,
          clearProps: 'transform',
        }, 0.15)
      }
      if (targets.length) {
        gsap.set(targets, { autoAlpha: 0, y: 16 })
        tl.to(targets, {
          autoAlpha: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.06,
          clearProps: 'transform',
        }, 0.28)
      }
      var bars = root.parentElement
        ? root.parentElement.querySelectorAll('.cc-target-bar')
        : []
      if (bars.length) {
        gsap.fromTo(
          bars,
          { scaleX: 0, transformOrigin: 'left center' },
          { scaleX: 1, duration: 0.75, stagger: 0.08, ease: 'power3.out' },
          0.4
        )
      }
    }, root)
  }

  function mount(selector) {
    destroy()
    root = typeof selector === 'string' ? document.querySelector(selector) : selector
    if (!root) return false
    reduced = prefersReduced()
    threeHost = root.querySelector('.cc-three-host')
    sweepEl = root.querySelector('.cc-radar-sweep')
    nodeEls = Array.prototype.slice.call(root.querySelectorAll('.cc-node'))
    bindHover()
    initThree()
    sizeThree()
    started = true
    tick()
    startSweep()
    playEntrance()

    if (window.ResizeObserver) {
      resizeObserver = new ResizeObserver(function () { sizeThree() })
      resizeObserver.observe(root)
    } else {
      window.addEventListener('resize', sizeThree)
    }

    if (window.DashboardMotion && window.DashboardMotion.syncTweenNumbers) {
      var panel = root.closest('.cc-inner') || root
      window.DashboardMotion.syncTweenNumbers(panel)
    }
    return true
  }

  function destroy() {
    started = false
    paused = false
    hoverKey = null
    if (rafId) cancelAnimationFrame(rafId)
    rafId = 0
    if (sweepTween) {
      sweepTween.kill()
      sweepTween = null
    }
    if (gsapCtx && gsapCtx.kill) gsapCtx.kill()
    gsapCtx = null
    unbindHover()
    if (resizeObserver) {
      resizeObserver.disconnect()
      resizeObserver = null
    } else {
      window.removeEventListener('resize', sizeThree)
    }
    if (renderer) {
      renderer.dispose()
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement)
      }
    }
    renderer = null
    scene = null
    camera = null
    coreGroup = null
    coreMesh = null
    root = null
    threeHost = null
    sweepEl = null
    nodeEls = []
  }

  return {
    mount: mount,
    destroy: destroy,
    resize: sizeThree,
  }
})()
