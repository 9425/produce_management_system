new Vue({
  el: '#app',
  mixins: [DashboardCommonMixin],
  data: function () {
    return {
      activeNav: 'home',
      slimType: 'normal',
      notificationTab: 'all',
      production: {
        today_pending_count: 0,
        equipment_total: 0,
        status_counts: { normal: 0, warning: 0, maintenance: 0, offline: 0 },
        area_progress: [],
      },
      output: {
        month_plan: 0,
        month_current: 0,
        unit: '箱',
        bars: [],
      },
      quality: {
        today_pending_count: 0,
        top5: [],
        bottom5: [],
        entries: [],
      },
      consumption: {
        slim_type: 'normal',
        metrics: [],
      },
      notifications: [],
      _hubReady: false,
      brandChart: null,
      areaChart: null,
      _orbReady: false,
    }
  },
  computed: {
    notificationTabs: function () {
      return [
        { key: 'all', label: '总览' },
        { key: 'quality', label: '质量' },
        { key: 'production', label: '生产' },
        { key: 'other', label: '其他' },
      ]
    },
    outputCompletionRate: function () {
      var plan = Number(this.output.month_plan) || 0
      var cur = Number(this.output.month_current) || 0
      if (plan <= 0) return 0
      return Math.min(999, Math.round((cur / plan) * 100))
    },
    hubAlert: function () {
      var prodWarn = Number(this.production.today_pending_count) || 0
      var qualityWarn = Number(this.quality.today_pending_count) || 0
      return prodWarn > 0 || qualityWarn > 0
    },
    prodHasAlert: function () {
      return (Number(this.production.today_pending_count) || 0) > 0
    },
    qualityHasAlert: function () {
      return (Number(this.quality.today_pending_count) || 0) > 0
    },
    hubNodes: function () {
      var sc = this.production.status_counts || {}
      var prodWarn = Number(this.production.today_pending_count) || 0
      var qualityWarn = Number(this.quality.today_pending_count) || 0
      var unit = this.output.unit || '箱'
      var metrics = this.consumption.metrics || []
      var abnormal = 0
      for (var i = 0; i < metrics.length; i++) {
        if (Math.abs(Number(metrics[i].deviation) || 0) >= 10) abnormal += 1
      }
      return [
        {
          key: 'production',
          label: '生产',
          display: (sc.normal || 0) + ' 正常',
          alert: prodWarn > 0,
        },
        {
          key: 'output',
          label: '产量',
          display: this.formatNumber(this.output.month_current) + unit,
          alert: false,
        },
        {
          key: 'quality',
          label: '质量',
          display: qualityWarn + ' 预警',
          alert: qualityWarn > 0,
        },
        {
          key: 'consumption',
          label: '消耗',
          display: abnormal > 0 ? abnormal + ' 异常' : '运行稳定',
          alert: abnormal > 0,
        },
      ]
    },
  },
  mounted: function () {
    var self = this
    this.initDashboardShell(function () {
      if (window.HubStage && self._hubReady) window.HubStage.resize()
      self.resizeCharts()
    })
    this.fetchDashboard()
    setInterval(this.fetchDashboard, 30000)
  },
  beforeDestroy: function () {
    if (this.brandChart) {
      this.brandChart.dispose()
      this.brandChart = null
    }
    if (this.areaChart) {
      this.areaChart.dispose()
      this.areaChart = null
    }
  },
  methods: {
    fetchDashboard: function () {
      var self = this
      var params = new URLSearchParams({
        slim_type: this.slimType,
        notification_category: this.notificationTab,
      })
      fetch('/api/home-dashboard?' + params.toString())
        .then(function (res) { return res.json() })
        .then(function (result) {
          if (result.code !== 0) return
          var data = result.data
          self.production = data.production
          self.output = data.output
          self.quality = data.quality
          self.consumption = data.consumption
          self.notifications = data.notifications
          self.$nextTick(function () {
            self.afterDashboardPaint({
              pulseSelector: '.hud-panel, .status-chip, .metric-card, .qe-card, .quality-alert-card',
              onFirst: function () {
                self.initHubStage()
                self.initAlertOrb()
              },
              onUpdate: function () {
                self.syncHubStage()
              },
              onAlways: function () {
                self.tweenHubNumbers()
                self.renderBrandChart()
                self.renderAreaChart()
                self.syncAlertOrb()
              },
            })
          })
        })
        .catch(function (err) { console.error('加载首页数据失败:', err) })
    },
    initHubStage: function () {
      if (!window.HubStage) return
      window.HubStage.init('#centerStage')
      window.HubStage.setAlert(this.hubAlert)
      this._hubReady = true
    },
    syncHubStage: function () {
      if (!window.HubStage || !this._hubReady) return
      window.HubStage.setAlert(this.hubAlert)
    },
    tweenHubNumbers: function () {
      if (!window.DashboardMotion) return
      window.DashboardMotion.tweenNumber('.hub-equip-num', this.production.equipment_total, {
        formatter: function (n) { return Math.round(n).toLocaleString('zh-CN') },
      })
      window.DashboardMotion.tweenNumber('.hub-warn-num', this.production.today_pending_count, {
        formatter: function (n) { return Math.round(n).toLocaleString('zh-CN') },
      })
    },
    initAlertOrb: function () {
      if (this._orbReady || !window.gsap) return
      var roots = document.querySelectorAll('.crystal-orb')
      if (!roots.length) return
      roots.forEach(function (root) {
        var rings = root.querySelectorAll('.orb-ring')
        var core = root.querySelector('.crystal-core')
        window.gsap.set(rings, { scale: 0.82, opacity: 0.2 })
        rings.forEach(function (ring, idx) {
          window.gsap.to(ring, {
            scale: 1.35,
            opacity: 0,
            duration: 2.6,
            delay: idx * 0.55,
            repeat: -1,
            ease: 'power1.out',
          })
        })
        if (core) {
          window.gsap.to(core, {
            scale: 1.05,
            duration: 1.6,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
          })
          window.gsap.to(core, {
            rotation: 8,
            duration: 3.2,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
          })
        }
      })
      this._orbReady = true
      this.syncAlertOrb()
    },
    syncAlertOrb: function () {
      var prodAside = document.querySelector('.prod-panel .prod-aside')
      if (prodAside) prodAside.classList.toggle('has-alert', this.prodHasAlert)
      var qualityAside = document.querySelector('.quality-aside')
      if (qualityAside) qualityAside.classList.toggle('has-alert', this.qualityHasAlert)
    },
    qualityEntryIcon: function (key) {
      var icons = {
        self_check:
          '<svg viewBox="0 0 24 24"><path d="M7 3h10a2 2 0 012 2v14a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2zm1 3v2h8V6H8zm0 4v2h8v-2H8zm0 4v2h5v-2H8zm8.2 1.2l-2.1 2.1-1.1-1.1-1.2 1.2 2.3 2.3 3.3-3.3-1.2-1.2z"/></svg>',
        release:
          '<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 017 7c0 2.4-1.2 4.5-3 5.8V17H8v-2.2C6.2 13.5 5 11.4 5 9a7 7 0 017-7zm-3 17h6v2H9v-2zm1.5-9.5L12 12l4-4.5-1.2-1.1L12 9.6l-1.8-1.7-1.2 1.1z"/></svg>',
        flip:
          '<svg viewBox="0 0 24 24"><path d="M7 7h7V4l5 4-5 4V9H9a2 2 0 00-2 2v2H5v-2a4 4 0 014-4zm10 10H10v3l-5-4 5-4v3h5a2 2 0 002-2v-2h2v2a4 4 0 01-4 4z"/></svg>',
        external:
          '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 100 18 9 9 0 000-18zm0 2c1.4 0 2.7.9 3.7 2.4H8.3C9.3 5.9 10.6 5 12 5zm-5.8 4.4h11.6c.3.8.5 1.7.5 2.6s-.2 1.8-.5 2.6H6.2A7.7 7.7 0 016 12c0-.9.2-1.8.5-2.6zM8.3 16.6h7.4C14.7 18.1 13.4 19 12 19s-2.7-.9-3.7-2.4zM4.7 9.2l1.7-1.7 1.1 1.1A9.6 9.6 0 005.6 12c0 1.2.2 2.3.5 3.4L4.7 14.8A7.7 7.7 0 014 12c0-1 .2-1.9.7-2.8zm14.6 0c.5.9.7 1.8.7 2.8a7.7 7.7 0 01-.7 2.8l-1.4 1.4c.3-1.1.5-2.2.5-3.4 0-1.2-.2-2.3-.5-3.4l1.4-1.2z"/></svg>',
        coefficient:
          '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 100 18 9 9 0 000-18zm0 2a7 7 0 110 14 7 7 0 010-14zm.8 2.2v5.1l3.6 2.1-.8 1.4-4.4-2.6V7.2h1.6z"/></svg>',
      }
      return icons[key] || icons.coefficient
    },
    renderBrandChart: function () {
      if (typeof echarts === 'undefined') return
      var el = document.getElementById('brandOutputChart')
      if (!el) return
      var theme = window.DashboardChartTheme
      var bars = this.output.bars || []
      var cats = bars.map(function (b) { return b.id })
      var vals = bars.map(function (b) { return Number(b.percent) || 0 })
      var normalGrad = theme ? theme.cyanBarGradient(echarts) : '#00e5ff'
      var alertGrad = echarts.graphic
        ? new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#ff8aa0' },
          { offset: 0.55, color: '#ff4d6a' },
          { offset: 1, color: 'rgba(140, 20, 40, 0.75)' },
        ])
        : '#ff4d6a'

      if (!this.brandChart) {
        this.brandChart = echarts.init(el)
      }

      var option = {
        grid: { left: 34, right: 10, top: 14, bottom: 22 },
        tooltip: theme
          ? theme.tooltip({
            trigger: 'axis',
            axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(0, 180, 255, 0.08)' } },
            formatter: function (params) {
              var p = params && params[0]
              if (!p) return ''
              var row = bars[p.dataIndex] || {}
              var tag = row.abnormal ? ' · 异常' : ''
              return p.name + '：' + p.value + '%' + tag
            },
          })
          : { trigger: 'axis' },
        xAxis: theme
          ? theme.axisCategory({
            data: cats,
            axisLabel: { color: '#7eb8e8', fontSize: 11 },
          })
          : { type: 'category', data: cats },
        yAxis: theme
          ? theme.axisValue({
            min: 0,
            max: 125,
            interval: 25,
            axisLabel: {
              color: '#7eb8e8',
              fontSize: 10,
              formatter: function (v) { return v === 125 ? '%' : String(v) },
            },
          })
          : { type: 'value', min: 0, max: 125 },
        series: [{
          type: 'bar',
          data: vals.map(function (v, i) {
            var abnormal = !!(bars[i] && bars[i].abnormal)
            return {
              value: v,
              itemStyle: {
                color: abnormal ? alertGrad : normalGrad,
                borderRadius: [4, 4, 0, 0],
                shadowBlur: abnormal ? 10 : 6,
                shadowColor: abnormal
                  ? 'rgba(255, 77, 106, 0.45)'
                  : 'rgba(0, 200, 255, 0.35)',
              },
            }
          }),
          barWidth: '48%',
          showBackground: true,
          backgroundStyle: {
            color: 'rgba(0, 90, 160, 0.12)',
            borderRadius: [4, 4, 0, 0],
          },
          markLine: {
            silent: true,
            symbol: 'none',
            label: {
              show: true,
              position: 'end',
              formatter: '100',
              color: 'rgba(126, 184, 232, 0.75)',
              fontSize: 10,
            },
            lineStyle: {
              color: 'rgba(0, 220, 255, 0.35)',
              type: 'dashed',
              width: 1,
            },
            data: [{ yAxis: 100 }],
          },
        }],
      }

      this.brandChart.setOption(theme ? theme.withTheme(option) : option, true)
      this.resizeCharts()
    },
    renderAreaChart: function () {
      if (typeof echarts === 'undefined') return
      var el = document.getElementById('areaProgressChart')
      if (!el) return
      var theme = window.DashboardChartTheme
      var rows = (this.production.area_progress || []).slice()
      var cats = rows.map(function (r) { return r.area })
      var vals = rows.map(function (r) { return this.areaPercent(r) }.bind(this))
      var countTexts = rows.map(function (r) {
        var done = Number(r.done) || 0
        var total = Number(r.total) || 0
        return done + '条 / ' + total + '条'
      })
      var barGrad = echarts.graphic
        ? new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: 'rgba(0, 70, 170, 0.65)' },
          { offset: 0.55, color: '#1a9cff' },
          { offset: 1, color: '#8af0ff' },
        ])
        : '#00e5ff'

      if (!this.areaChart) {
        this.areaChart = echarts.init(el)
      }

      var option = {
        grid: { left: 34, right: 88, top: 6, bottom: 4 },
        tooltip: theme
          ? theme.tooltip({
            trigger: 'axis',
            axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(0, 180, 255, 0.08)' } },
            formatter: function (params) {
              var p = params && params[0]
              if (!p) return ''
              var i = p.dataIndex
              return (
                cats[i] +
                '<br/>处理进度：' + vals[i] + '%' +
                '<br/>已处理 / 总数：' + countTexts[i]
              )
            },
          })
          : { trigger: 'axis' },
        xAxis: {
          type: 'value',
          min: 0,
          max: 100,
          axisLabel: { show: false },
          axisTick: { show: false },
          axisLine: { show: false },
          splitLine: {
            show: true,
            lineStyle: { color: 'rgba(26, 109, 255, 0.12)' },
          },
        },
        yAxis: {
          type: 'category',
          data: cats,
          inverse: true,
          axisTick: { show: false },
          axisLine: { show: false },
          axisLabel: { color: '#8ec8ef', fontSize: 12, margin: 8 },
        },
        series: [{
          type: 'bar',
          data: vals.map(function (v, i) {
            return {
              value: v,
              itemStyle: {
                color: barGrad,
                borderRadius: [0, 5, 5, 0],
                shadowBlur: 8,
                shadowColor: 'rgba(0, 200, 255, 0.35)',
              },
              // percent inside bar; count stays outside via rich label on right
              label: {
                show: true,
                position: v >= 28 ? 'insideRight' : 'insideLeft',
                distance: 6,
                color: v >= 28 ? '#001830' : '#b8e8ff',
                fontSize: 12,
                fontWeight: 700,
                formatter: v + '%',
              },
            }
          }),
          barWidth: 14,
          showBackground: true,
          backgroundStyle: {
            color: 'rgba(0, 60, 120, 0.22)',
            borderRadius: [0, 5, 5, 0],
          },
          // right-side count column (not a date)
          labelLayout: { hideOverlap: false },
        }, {
          // invisible series only for right-side count labels, always at x=100
          type: 'bar',
          data: vals.map(function () { return 100 }),
          barWidth: 14,
          barGap: '-100%',
          itemStyle: { color: 'transparent' },
          silent: true,
          z: 0,
          label: {
            show: true,
            position: 'right',
            distance: 8,
            color: '#9ec8e8',
            fontSize: 11,
            formatter: function (p) {
              return countTexts[p.dataIndex] || ''
            },
          },
        }],
      }

      this.areaChart.setOption(theme ? theme.withTheme(option) : option, true)
      this.resizeCharts()
    },
    resizeCharts: function () {
      if (this.brandChart) this.brandChart.resize()
      if (this.areaChart) this.areaChart.resize()
    },
    resizeBrandChart: function () {
      this.resizeCharts()
    },
    nodeStyle: function () {
      return {}
    },
    onHubCoreClick: function () {
      if (window.HubStage) window.HubStage.pulseCore()
    },
    onHubNodeEnter: function (key) {
      if (window.HubStage) window.HubStage.setHover(key)
    },
    onHubNodeLeave: function () {
      if (window.HubStage) window.HubStage.setHover(null)
    },
    setSlimType: function (type) {
      if (this.slimType === type) return
      this.slimType = type
      this.fetchDashboard()
    },
    setNotificationTab: function (key) {
      if (this.notificationTab === key) return
      this.notificationTab = key
      this.fetchDashboard()
    },
    notifyCategoryLabel: function (category) {
      var map = {
        quality: '质量',
        production: '生产',
        other: '其他',
      }
      return map[category] || '通知'
    },
    isNotifyUnread: function (item) {
      return !!(item && item.status && item.status !== '已阅')
    },
    formatNotifyTime: function (value) {
      if (!value) return '--'
      var parts = String(value).trim().split(/\s+/)
      if (parts.length < 2) return value
      var date = parts[0]
      var time = parts[1].slice(0, 5)
      var segs = date.split('-')
      if (segs.length === 3) {
        return segs[1] + '-' + segs[2] + ' ' + time
      }
      return date + ' ' + time
    },
    goDetail: function (key) {
      this.onNavClick(key)
    },
    pad2: function (n) {
      n = Number(n) || 0
      return n < 10 ? '0' + n : '' + n
    },
    areaPercent: function (item) {
      if (!item || !item.total) return 0
      return Math.min(100, Math.round((item.done / item.total) * 100))
    },
    formatNumber: function (n) {
      n = Number(n) || 0
      return n.toLocaleString('zh-CN')
    },
    formatMetric: function (n) {
      n = Number(n) || 0
      if (Math.abs(n) < 10) return n.toFixed(2)
      return n.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
    },
    formatDeviation: function (n) {
      n = Number(n) || 0
      var sign = n > 0 ? '+' : ''
      if (Math.abs(n) < 10) return sign + n.toFixed(2)
      return sign + n.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
    },
  },
})
