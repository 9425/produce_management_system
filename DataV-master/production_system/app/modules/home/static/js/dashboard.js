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
    }
  },
  computed: {
    notificationTabs: function () {
      return [
        { key: 'all', label: '总览' },
        { key: 'quality', label: '质量类通知' },
        { key: 'production', label: '生产类通知' },
        { key: 'other', label: '其他通知' },
      ]
    },
  },
  mounted: function () {
    this.initDashboardShell()
    this.fetchDashboard()
    setInterval(this.fetchDashboard, 30000)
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
              pulseSelector: '.hud-panel, .status-cell, .metric-box',
              onFirst: function () {
                if (window.DashboardMotion) {
                  window.DashboardMotion.playCenterStage('#centerStage')
                }
              },
            })
          })
        })
        .catch(function (err) { console.error('加载首页数据失败:', err) })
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
