window.DashboardCommonMixin = {
  data: function () {
    return {
      currentTime: '',
      filters: {
        area: '一区',
        machine: '全部机台',
        brand: '全部牌号',
      },
      filterOptions: {
        areas: [],
        machines: [],
        brands: [],
      },
      timer: null,
      _motionReady: false,
    }
  },
  computed: {
    bottomNavItems: function () {
      return [
        { key: 'home', label: '首页', icon: '⌂' },
        { key: 'production', label: '生产模块', icon: '▣' },
        { key: 'output', label: '产量模块', icon: '◎' },
        { key: 'quality', label: '质量模块', icon: '◈' },
        { key: 'consumption', label: '消耗模块', icon: '↻' },
      ]
    },
  },
  methods: {
    fixScreenLayout: function () {
      var container = document.getElementById('dv-full-screen-container')
      if (!container) return
      container.style.width = '100%'
      container.style.height = '100%'
      container.style.transform = 'none'
      container.style.position = 'relative'
      container.style.overflow = 'hidden'
    },
    updateClock: function () {
      var now = new Date()
      var pad = function (n) { return n < 10 ? '0' + n : '' + n }
      this.currentTime = now.getFullYear() + '.' +
        pad(now.getMonth() + 1) + '.' +
        pad(now.getDate()) + ' ' +
        pad(now.getHours()) + ':' +
        pad(now.getMinutes()) + ':' +
        pad(now.getSeconds())
    },
    initDashboardShell: function (onResize) {
      var self = this
      this.updateClock()
      this.timer = setInterval(this.updateClock, 1000)
      this.$nextTick(function () {
        self.fixScreenLayout()
        setTimeout(function () { self.fixScreenLayout() }, 200)
        setTimeout(function () { self.fixScreenLayout() }, 280)
      })
      this._resizeHandler = function () {
        self.fixScreenLayout()
        if (typeof onResize === 'function') {
          onResize()
        }
      }
      window.addEventListener('resize', this._resizeHandler)
    },
    /**
     * First successful data paint: chrome + content entrance.
     * Later calls are no-ops for entrance (use playDataUpdateMotion).
     */
    playDashboardMotion: function (opts) {
      if (!window.DashboardMotion) return
      if (this._motionReady && !(opts && opts.force)) return
      window.DashboardMotion.playPageEntrance(opts)
      this._motionReady = true
    },
    playCardMotion: function (selector) {
      if (window.DashboardMotion) {
        window.DashboardMotion.playStagger(selector)
      }
    },
    playCenterStageMotion: function () {
      if (window.DashboardMotion) {
        window.DashboardMotion.playCenterStage('#centerStage')
      }
    },
    /** Poll / filter refresh: pulse panels + sync data-* tweens. */
    playDataUpdateMotion: function (pulseSelector) {
      if (!window.DashboardMotion) return
      if (pulseSelector) {
        window.DashboardMotion.pulseUpdate(pulseSelector)
      }
      window.DashboardMotion.syncTweenNumbers()
      window.DashboardMotion.syncTweenProgress()
    },
    tweenKpi: function (elOrSelector, toValue, opts) {
      if (window.DashboardMotion) {
        window.DashboardMotion.tweenNumber(elOrSelector, toValue, opts)
      }
    },
    /**
     * After fetch+$nextTick: first paint plays entrance; later paints update motion.
     * onFirst / onUpdate optional hooks (e.g. chart render already done).
     */
    afterDashboardPaint: function (options) {
      options = options || {}
      this.fixScreenLayout()
      if (!this._motionReady) {
        this.playDashboardMotion()
        if (window.DashboardMotion) {
          window.DashboardMotion.syncTweenNumbers()
          window.DashboardMotion.syncTweenProgress()
        }
        if (typeof options.onFirst === 'function') options.onFirst()
      } else {
        this.playDataUpdateMotion(options.pulseSelector || options.pulse)
        if (typeof options.onUpdate === 'function') options.onUpdate()
      }
      if (typeof options.onAlways === 'function') options.onAlways()
    },
    onNavClick: function (key) {
      var routes = {
        home: '/',
        production: '/production-status',
        output: '/output-dashboard',
        quality: '/quality-dashboard',
        consumption: '/consumption-dashboard',
      }
      if (routes[key]) {
        window.location.href = routes[key]
        return
      }
      alert('「' + this.bottomNavItems.find(function (i) { return i.key === key }).label + '」页面开发中，敬请期待')
    },
  },
  beforeDestroy: function () {
    if (this.timer) clearInterval(this.timer)
    if (this._resizeHandler) {
      window.removeEventListener('resize', this._resizeHandler)
    }
  },
}
