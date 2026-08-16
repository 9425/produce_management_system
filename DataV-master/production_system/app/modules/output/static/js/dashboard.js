new Vue({
  el: '#app',
  mixins: [DashboardCommonMixin],
  data: function () {
    return {
      progressPeriod: 'month',
      rankBy: 'model',
      activeNav: 'output',
      kpi: {
        month_plan: 0,
        month_current: 0,
        week_plan: 0,
        week_current: 0,
      },
      brandProgress: [],
      machineRanking: [],
      schedule: {
        update_time: '',
        dates: [],
        rows: [],
        totals: null,
      },
      _kpiMotionReady: false,
      _pageMotionReady: false,
    }
  },
  computed: {
    kpiCards: function () {
      return [
        { key: 'month_plan', label: '本月计划（箱）', value: this.kpi.month_plan },
        { key: 'month_current', label: '本月当前产量（箱）', value: this.kpi.month_current },
        { key: 'week_plan', label: '本周计划（箱）', value: this.kpi.week_plan },
        { key: 'week_current', label: '本周当前产量（箱）', value: this.kpi.week_current },
      ]
    },
  },
  mounted: function () {
    this.initDashboardShell()
    this.fetchDashboard()
  },
  methods: {
    prefersReducedMotion: function () {
      return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    },
    kpiIcon: function (key) {
      var icons = {
        month_plan:
          '<svg viewBox="0 0 24 24"><path d="M12 2l2.4 7.2H22l-6 4.4 2.3 7.2L12 16.8 5.7 20.8 8 13.6 2 9.2h7.6L12 2z"/></svg>',
        month_current:
          '<svg viewBox="0 0 24 24"><path d="M4 18V6h2v10h4V8h2v8h4V4h2v14H4zm0 2h16v2H4v-2z"/></svg>',
        week_plan:
          '<svg viewBox="0 0 24 24"><path d="M7 2h2v2h6V2h2v2h3v18H4V4h3V2zm13 8H6v10h14V10zm-3 2v2h-2v-2h2zm-4 0v2h-2v-2h2zm-4 0v2H7v-2h2z"/></svg>',
        week_current:
          '<svg viewBox="0 0 24 24"><path d="M4 18l5-6 3 3 5-7 3 2-6.5 9H4z"/></svg>',
      }
      return icons[key] || icons.month_plan
    },
    /** Ambient crystal loops + hover lift (entrance handled by page timeline). */
    initKpiAmbient: function () {
      if (this._kpiMotionReady || !window.gsap) return
      var cards = document.querySelectorAll('.kpi-card')
      if (!cards.length) return
      this._kpiMotionReady = true
      if (this.prefersReducedMotion()) return

      cards.forEach(function (card, idx) {
        var core = card.querySelector('.kpi-core')
        var ring = card.querySelector('.kpi-ring')
        var glow = card.querySelector('.kpi-glow')

        if (core) {
          window.gsap.to(core, {
            scale: 1.07,
            duration: 1.45 + idx * 0.08,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
          })
          window.gsap.to(core, {
            rotation: 7,
            duration: 2.8 + idx * 0.12,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
          })
        }

        if (ring) {
          window.gsap.set(ring, { scale: 0.85, opacity: 0.35 })
          window.gsap.to(ring, {
            scale: 1.35,
            opacity: 0,
            duration: 2.3,
            delay: idx * 0.25,
            repeat: -1,
            ease: 'power1.out',
          })
        }

        if (glow) {
          window.gsap.to(glow, {
            opacity: 0.35,
            duration: 1.7 + idx * 0.1,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
          })
        }

        card.addEventListener('mouseenter', function () {
          window.gsap.to(card, {
            y: -3,
            duration: 0.28,
            ease: 'power2.out',
            overwrite: 'auto',
          })
        })
        card.addEventListener('mouseleave', function () {
          window.gsap.to(card, {
            y: 0,
            duration: 0.32,
            ease: 'power2.out',
            overwrite: 'auto',
          })
        })
      })
    },
    /**
     * Content-layer choreography after shell entrance:
     * brand rows → ranking → schedule (+ KPI ambient, nav pulse).
     * Panel/KPI shell fade-in is handled by DashboardMotion.playPageEntrance.
     */
    playOutputPageMotion: function () {
      if (this._pageMotionReady || !window.gsap) return
      this._pageMotionReady = true
      if (this.prefersReducedMotion()) {
        this.initKpiAmbient()
        return
      }

      var gsap = window.gsap
      var bpRows = document.querySelectorAll('.bp-row')
      var rankCards = document.querySelectorAll('.rank-card')
      var scheduleRows = document.querySelectorAll('.schedule-row')
      var scheduleFoot = document.querySelector('.schedule-table tfoot tr')
      var activeNav = document.querySelector('.bottom-nav .nav-item.active')
      var self = this

      var tl = gsap.timeline({
        defaults: { ease: 'power2.out' },
        onComplete: function () {
          self.initKpiAmbient()
        },
      })

      if (bpRows.length) {
        gsap.set(bpRows, { autoAlpha: 0, x: -14 })
        tl.to(bpRows, {
          autoAlpha: 1,
          x: 0,
          duration: 0.42,
          stagger: 0.07,
          clearProps: 'transform',
        }, 0)
      }

      if (rankCards.length) {
        gsap.set(rankCards, { autoAlpha: 0, x: -16 })
        tl.to(rankCards, {
          autoAlpha: 1,
          x: 0,
          duration: 0.4,
          stagger: 0.06,
          clearProps: 'transform',
        }, 0.12)
      }

      if (scheduleRows.length) {
        gsap.set(scheduleRows, { autoAlpha: 0, y: 12 })
        tl.to(scheduleRows, {
          autoAlpha: 1,
          y: 0,
          duration: 0.36,
          stagger: 0.05,
          clearProps: 'transform',
        }, 0.18)
      }

      if (scheduleFoot) {
        gsap.set(scheduleFoot, { autoAlpha: 0 })
        tl.to(scheduleFoot, {
          autoAlpha: 1,
          duration: 0.4,
        }, '-=0.12')
      }

      if (activeNav) {
        gsap.to(activeNav, {
          boxShadow: '0 0 22px rgba(0, 200, 255, 0.45)',
          duration: 1.6,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
          delay: 0.5,
        })
      }
    },
    /** Lighter refresh when filters / period change. */
    playOutputUpdateMotion: function () {
      if (!window.gsap || this.prefersReducedMotion()) {
        this.playCardMotion('.rank-card')
        return
      }
      var gsap = window.gsap
      var bpRows = document.querySelectorAll('.bp-row')
      var rankCards = document.querySelectorAll('.rank-card')
      var scheduleRows = document.querySelectorAll('.schedule-row')

      if (bpRows.length) {
        gsap.fromTo(bpRows,
          { autoAlpha: 0.35, x: -8 },
          { autoAlpha: 1, x: 0, duration: 0.32, stagger: 0.04, ease: 'power2.out', clearProps: 'transform' }
        )
      }
      if (rankCards.length) {
        gsap.fromTo(rankCards,
          { autoAlpha: 0.35, x: -10 },
          { autoAlpha: 1, x: 0, duration: 0.32, stagger: 0.04, ease: 'power2.out', clearProps: 'transform' }
        )
      }
      if (scheduleRows.length) {
        gsap.fromTo(scheduleRows,
          { autoAlpha: 0.4, y: 6 },
          { autoAlpha: 1, y: 0, duration: 0.28, stagger: 0.03, ease: 'power2.out', clearProps: 'transform' }
        )
      }
    },
    fetchDashboard: function () {
      var self = this
      var params = new URLSearchParams({
        area: this.filters.area,
        machine: this.filters.machine,
        brand: this.filters.brand,
        progress_period: this.progressPeriod,
        rank_by: this.rankBy,
      })

      fetch('/api/output-dashboard?' + params.toString())
        .then(function (res) { return res.json() })
        .then(function (result) {
          if (result.code !== 0) return
          var data = result.data
          self.filterOptions = data.filters
          self.kpi = data.kpi
          self.brandProgress = data.brand_progress
          self.machineRanking = data.machine_ranking
          self.schedule = data.schedule
          self.$nextTick(function () {
            self.afterDashboardPaint({
              pulseSelector: '.kpi-card, .bp-row, .rank-card',
              onFirst: function () {
                // Delay slightly so panel entrance from playPageEntrance doesn't fight timeline
                setTimeout(function () {
                  self.playOutputPageMotion()
                }, 80)
              },
              onUpdate: function () {
                self.playOutputUpdateMotion()
              },
            })
          })
        })
        .catch(function (err) { console.error('加载数据失败:', err) })
    },
    onFilterChange: function () {
      this.fetchDashboard()
    },
    setProgressPeriod: function (period) {
      this.progressPeriod = period
      this.fetchDashboard()
    },
    setRankBy: function (rankBy) {
      this.rankBy = rankBy
      this.fetchDashboard()
    },
    formatNumber: function (num) {
      var n = Number(num)
      if (isNaN(n)) return num
      if (Math.floor(n) === n) {
        return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
      }
      return n.toFixed(2)
    },
    formatOutput: function (num) {
      var n = Number(num)
      if (isNaN(n)) return num
      return n.toFixed(1) + '箱'
    },
    deviationClass: function (value) {
      return value < 0 ? 'deviation-negative' : 'deviation-positive'
    },
  },
})
