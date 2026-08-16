/**
 * DashboardMotion — GSAP helpers for industrial screens.
 * Keep motion subtle: fade + short rise, number/progress tweens, soft update pulse.
 */
window.DashboardMotion = (function () {
  var chromePlayed = false
  var contentPlayed = false

  function ready() {
    return typeof window.gsap !== 'undefined'
  }

  function reducedMotion() {
    return window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  function collect(selectors) {
    var nodes = []
    selectors.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        if (nodes.indexOf(el) === -1) nodes.push(el)
      })
    })
    return nodes
  }

  function resolveEl(elOrSelector) {
    if (!elOrSelector) return null
    if (typeof elOrSelector === 'string') {
      return document.querySelector(elOrSelector)
    }
    if (elOrSelector.nodeType === 1) return elOrSelector
    return null
  }

  function defaultNumberFormat(n, decimals, pad) {
    var d = decimals != null ? decimals : 0
    var v = Number(n)
    if (isNaN(v)) return String(n)
    var text
    if (d <= 0) {
      text = Math.round(v).toString()
      if (pad && text.length < pad) {
        text = (new Array(pad - text.length + 1)).join('0') + text
      }
      return text.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    }
    return v.toFixed(d).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  }

  function playChromeEntrance(opts) {
    opts = opts || {}
    if (!ready() || reducedMotion()) return
    if (chromePlayed && !opts.force) return
    chromePlayed = true

    var gsap = window.gsap
    var header = collect(['.page-header', '.home-page-header'])
    var tabs = collect(['.material-tabs'])
    var nav = collect(['.bottom-nav'])
    var deco = collect(['.title-decoration'])

    if (header.length) {
      gsap.fromTo(header,
        { autoAlpha: 0, y: -12 },
        { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out' }
      )
    }

    if (deco.length) {
      gsap.fromTo(deco,
        { scaleX: 0, transformOrigin: '50% 50%' },
        { scaleX: 1, duration: 0.55, delay: 0.18, ease: 'power2.out' }
      )
    }

    if (tabs.length) {
      gsap.fromTo(tabs,
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: 0.4, delay: 0.08, ease: 'power2.out' }
      )
    }

    if (nav.length) {
      gsap.fromTo(nav,
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.4, delay: 0.22, ease: 'power2.out' }
      )
    }
  }

  function playContentEntrance(opts) {
    opts = opts || {}
    if (!ready() || reducedMotion()) return
    if (contentPlayed && !opts.force) return
    contentPlayed = true

    var panels = collect([
      '.hud-panel',
      '.panel',
      '.operation-panel',
      '.quality-panel',
      '.cd-panel',
      '.consumption-panel',
      '.sum-card',
      '.kpi-card',
      '.center-stage',
      '.machine-card',
    ])

    if (!panels.length) return

    window.gsap.fromTo(panels,
      { autoAlpha: 0, y: 16 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.42,
        stagger: 0.06,
        delay: opts.delay || 0,
        ease: 'power2.out',
        clearProps: 'transform',
      }
    )
  }

  /** Full page entrance: chrome + content. One-shot unless force. */
  function playPageEntrance(opts) {
    opts = opts || {}
    if (!ready() || reducedMotion()) return
    if (chromePlayed && contentPlayed && !opts.force) return

    if (opts.force) {
      chromePlayed = false
      contentPlayed = false
    }

    playChromeEntrance({ force: opts.force })
    playContentEntrance({ force: opts.force, delay: 0.12 })
  }

  /** Soft re-entrance for detail cards when switching material tabs. */
  function playStagger(selector) {
    if (!ready() || reducedMotion()) return
    var els = document.querySelectorAll(selector || '.sum-card')
    if (!els.length) return
    window.gsap.fromTo(els,
      { autoAlpha: 0, y: 10 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.35,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform',
      }
    )
  }

  /**
   * Tween a DOM element's textContent from its current parsed value to toValue.
   * opts: { duration, decimals, formatter, from, force }
   */
  function tweenNumber(elOrSelector, toValue, opts) {
    opts = opts || {}
    var el = resolveEl(elOrSelector)
    if (!el) return

    var to = Number(toValue)
    if (isNaN(to)) {
      el.textContent = String(toValue)
      return
    }

    var formatter = opts.formatter || function (n) {
      return defaultNumberFormat(n, opts.decimals, opts.pad)
    }

    if (!ready() || reducedMotion()) {
      el.textContent = formatter(to)
      return
    }

    var from = opts.from != null ? Number(opts.from) : parseFloat(String(el.textContent).replace(/,/g, ''))
    if (isNaN(from)) from = 0
    if (!opts.force && from === to) {
      el.textContent = formatter(to)
      return
    }

    el.textContent = formatter(from)
    var proxy = { v: from }
    window.gsap.killTweensOf(proxy)
    window.gsap.to(proxy, {
      v: to,
      duration: opts.duration != null ? opts.duration : 0.65,
      ease: 'power2.out',
      onUpdate: function () {
        el.textContent = formatter(proxy.v)
      },
      onComplete: function () {
        el.textContent = formatter(to)
      },
    })
  }

  /**
   * Tween width (or a CSS percent prop) on a progress fill element.
   * opts: { duration, from, prop } — prop defaults to 'width'
   */
  function tweenProgress(elOrSelector, toPercent, opts) {
    opts = opts || {}
    var el = resolveEl(elOrSelector)
    if (!el) return

    var to = Math.max(0, Math.min(100, Number(toPercent) || 0))
    var prop = opts.prop || 'width'

    if (!ready() || reducedMotion()) {
      el.style[prop] = to + '%'
      return
    }

    var from = opts.from
    if (from == null) {
      var raw = el.style[prop] || window.getComputedStyle(el)[prop]
      from = parseFloat(raw)
      if (isNaN(from)) from = 0
    }
    from = Math.max(0, Math.min(100, Number(from) || 0))

    if (!opts.force && Math.abs(from - to) < 0.05) {
      el.style[prop] = to + '%'
      return
    }

    var proxy = { v: from }
    window.gsap.killTweensOf(el)
    window.gsap.to(proxy, {
      v: to,
      duration: opts.duration != null ? opts.duration : 0.7,
      ease: 'power2.out',
      onUpdate: function () {
        el.style[prop] = proxy.v + '%'
      },
      onComplete: function () {
        el.style[prop] = to + '%'
      },
    })
  }

  /** Soft flash on updated cards/panels after poll. */
  function pulseUpdate(selector) {
    if (!ready() || reducedMotion()) return
    var els = document.querySelectorAll(selector)
    if (!els.length) return

    window.gsap.fromTo(els,
      { boxShadow: '0 0 0 rgba(0, 229, 255, 0)' },
      {
        boxShadow: '0 0 18px rgba(0, 229, 255, 0.35)',
        duration: 0.35,
        yoyo: true,
        repeat: 1,
        stagger: 0.03,
        ease: 'power1.inOut',
        clearProps: 'boxShadow',
      }
    )
  }

  /**
   * Sync [data-tween-num] elements: expects data-to (target number).
   * Uses data-from when present; otherwise parses current text.
   */
  function syncTweenNumbers(root) {
    var scope = root && root.querySelectorAll ? root : document
    var nodes = scope.querySelectorAll('[data-tween-num]')
    nodes.forEach(function (el) {
      var to = el.getAttribute('data-to')
      if (to == null || to === '') return
      var fromAttr = el.getAttribute('data-from')
      var hasFrom = fromAttr != null && fromAttr !== ''
      var decimalsAttr = el.getAttribute('data-decimals')
      var padAttr = el.getAttribute('data-pad')
      tweenNumber(el, to, {
        from: hasFrom ? Number(fromAttr) : 0,
        decimals: decimalsAttr != null ? Number(decimalsAttr) : 0,
        pad: padAttr != null ? Number(padAttr) : 0,
      })
      el.setAttribute('data-from', to)
    })
  }

  /**
   * Sync [data-tween-progress] fills: data-to = percent 0–100.
   * Optional data-prop (default width; use height for vertical bars).
   */
  function syncTweenProgress(root) {
    var scope = root && root.querySelectorAll ? root : document
    var nodes = scope.querySelectorAll('[data-tween-progress]')
    nodes.forEach(function (el) {
      var to = el.getAttribute('data-to')
      if (to == null || to === '') return
      var fromAttr = el.getAttribute('data-from')
      var hasFrom = fromAttr != null && fromAttr !== ''
      var prop = el.getAttribute('data-prop') || 'width'
      tweenProgress(el, to, {
        from: hasFrom ? Number(fromAttr) : 0,
        prop: prop,
      })
      el.setAttribute('data-from', to)
    })
  }

  var centerStageStarted = false
  var centerStageTweens = []

  function orbitElement(el, radiusX, radiusY, duration, startDeg, reverse) {
    var state = { a: startDeg || 0 }
    var tween = window.gsap.to(state, {
      a: (startDeg || 0) + (reverse ? -360 : 360),
      duration: duration,
      repeat: -1,
      ease: 'none',
      onUpdate: function () {
        var rad = (state.a * Math.PI) / 180
        window.gsap.set(el, {
          x: Math.cos(rad) * radiusX,
          y: Math.sin(rad) * radiusY,
        })
      },
    })
    centerStageTweens.push(tween)
    return tween
  }

  /**
   * Home center stage — GSAP ambient loop (rings, cube, orbit nodes, scan, particles).
   * Free GSAP core only; no Club plugins required.
   */
  function playCenterStage(rootSelector) {
    if (window.HubStage && typeof window.HubStage.init === 'function') {
      window.HubStage.init(rootSelector || '#centerStage')
      return
    }
    if (!ready() || reducedMotion()) return
    if (centerStageStarted) return
    var root = resolveEl(rootSelector || '#centerStage') || resolveEl('.center-stage')
    if (!root) return
    centerStageStarted = true

    var gsap = window.gsap
    var q = function (sel) { return root.querySelector(sel) }
    var qa = function (sel) { return root.querySelectorAll(sel) }

    var r1 = q('.stage-ring.r1')
    var r2 = q('.stage-ring.r2')
    var r3 = q('.stage-ring.r3')
    var cube = q('.stage-cube')
    var glow = q('.stage-glow')
    var beam = q('.stage-beam')
    var scan = q('.stage-scan')
    var label = q('.stage-hub-label')
    var particles = qa('.stage-particles i')
    var avatars = qa('.orbit-avatar')

    // Kill CSS-driven transforms so GSAP owns motion
    gsap.set([r1, r2, r3, cube, glow, beam, scan, avatars], { clearProps: 'animation' })

    // Entrance
    gsap.fromTo(root,
      { autoAlpha: 0.2, scale: 0.92 },
      { autoAlpha: 1, scale: 1, duration: 0.8, ease: 'power2.out' }
    )

    if (r1) {
      centerStageTweens.push(gsap.to(r1, {
        rotation: 360, duration: 36, repeat: -1, ease: 'none', transformOrigin: '50% 50%',
      }))
    }
    if (r2) {
      centerStageTweens.push(gsap.to(r2, {
        rotation: -360, duration: 24, repeat: -1, ease: 'none', transformOrigin: '50% 50%',
      }))
    }
    if (r3) {
      centerStageTweens.push(gsap.to(r3, {
        rotation: 360, duration: 14, repeat: -1, ease: 'none', transformOrigin: '50% 50%',
      }))
      centerStageTweens.push(gsap.to(r3, {
        scale: 1.06, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut',
      }))
    }

    if (cube) {
      gsap.set(cube, { transformPerspective: 600, transformOrigin: '50% 50%' })
      centerStageTweens.push(gsap.to(cube, {
        y: -14,
        rotationY: 28,
        rotationX: 8,
        duration: 2.8,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
      }))
      var faces = cube.querySelectorAll('span')
      if (faces.length) {
        centerStageTweens.push(gsap.to(faces, {
          boxShadow: '0 0 36px rgba(0, 220, 255, 0.85)',
          duration: 1.6,
          yoyo: true,
          repeat: -1,
          stagger: 0.15,
          ease: 'sine.inOut',
        }))
      }
    }

    if (glow) {
      centerStageTweens.push(gsap.to(glow, {
        scale: 1.18,
        opacity: 0.95,
        duration: 2.2,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
      }))
    }

    if (beam) {
      centerStageTweens.push(gsap.fromTo(beam,
        { scaleY: 0.55, opacity: 0.35 },
        { scaleY: 1.05, opacity: 0.95, duration: 1.8, yoyo: true, repeat: -1, ease: 'sine.inOut', transformOrigin: '50% 50%' }
      ))
    }

    if (scan) {
      gsap.set(scan, { rotation: 0, transformOrigin: '50% 50%' })
      centerStageTweens.push(gsap.to(scan, {
        rotation: 360, duration: 8, repeat: -1, ease: 'none',
      }))
      centerStageTweens.push(gsap.to(scan, {
        opacity: 0.35, duration: 1.2, yoyo: true, repeat: -1, ease: 'sine.inOut',
      }))
    }

    if (avatars && avatars.length) {
      var base = Math.min(root.clientWidth, root.clientHeight)
      var rx = Math.max(70, Math.round(base * 0.28))
      var ry = Math.max(42, Math.round(base * 0.16))
      var duration = 16
      avatars.forEach(function (el, idx) {
        var start = idx * 90
        gsap.set(el, { top: '50%', left: '50%', xPercent: -50, yPercent: -50, margin: 0 })
        orbitElement(el, rx, ry, duration, start, idx % 2 === 1)
        centerStageTweens.push(gsap.to(el, {
          boxShadow: '0 0 18px rgba(0, 229, 255, 0.85)',
          duration: 1.4 + idx * 0.2,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
        }))
      })
    }

    if (particles && particles.length) {
      particles.forEach(function (p, idx) {
        gsap.set(p, {
          left: (12 + (idx * 11) % 76) + '%',
          top: (18 + (idx * 17) % 64) + '%',
          scale: 0.4 + (idx % 3) * 0.25,
        })
        centerStageTweens.push(gsap.to(p, {
          y: -28 - (idx % 4) * 8,
          opacity: 0,
          duration: 2.4 + (idx % 5) * 0.35,
          repeat: -1,
          delay: idx * 0.28,
          ease: 'sine.out',
        }))
      })
    }

    if (label) {
      centerStageTweens.push(gsap.fromTo(label,
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: 0.7, delay: 0.35, ease: 'power2.out' }
      ))
      centerStageTweens.push(gsap.to(label, {
        textShadow: '0 0 16px rgba(0, 229, 255, 0.75)',
        duration: 2,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
      }))
    }
  }

  return {
    playPageEntrance: playPageEntrance,
    playChromeEntrance: playChromeEntrance,
    playContentEntrance: playContentEntrance,
    playStagger: playStagger,
    playCenterStage: playCenterStage,
    tweenNumber: tweenNumber,
    tweenProgress: tweenProgress,
    pulseUpdate: pulseUpdate,
    syncTweenNumbers: syncTweenNumbers,
    syncTweenProgress: syncTweenProgress,
    hasPlayed: function () { return chromePlayed && contentPlayed },
    hasChromePlayed: function () { return chromePlayed },
    hasContentPlayed: function () { return contentPlayed },
  }
})()
