new Vue({
  el: '#app',
  mixins: [DashboardCommonMixin],
  data: function () {
    return {
      warningTab: 'all',
      notificationTab: 'all',
      machineStatusFilter: 'all',
      viewMode: 'top',
      showWarnings: true,
      activeNav: 'production',
      warnings: { today_pending_count: 0, items: [] },
      notifications: [],
      machines: [],
    }
  },
  computed: {
    statusFilterOptions: function () {
      return [
        { key: 'all', label: '全部' },
        { key: 'stopped', label: '停机中' },
        { key: 'maintenance', label: '维修中' },
        { key: 'running', label: '生产中' },
      ]
    },
    warningTabs: function () {
      return [
        { key: 'all', label: '总览' },
        { key: 'pending', label: '未处理' },
        { key: 'processed', label: '已处理' },
      ]
    },
    notificationTabs: function () {
      return [
        { key: 'all', label: '总览' },
        { key: 'quality', label: '质量' },
        { key: 'production', label: '生产' },
        { key: 'other', label: '其他' },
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
        area: this.filters.area,
        machine: this.filters.machine,
        brand: this.filters.brand,
        machine_status: this.machineStatusFilter,
        warning_status: this.warningTab,
        notification_category: this.notificationTab,
      })

      fetch('/api/dashboard?' + params.toString())
        .then(function (res) { return res.json() })
        .then(function (result) {
          if (result.code !== 0) return
          var data = result.data
          self.filterOptions = data.filters
          self.warnings = data.warnings
          self.notifications = data.notifications
          self.machines = data.machines
          self.$nextTick(function () {
            self.afterDashboardPaint({
              pulseSelector: '.machine-card, .warning-panel, .panel',
              onUpdate: function () {
                self.playCardMotion('.machine-card')
              },
            })
          })
        })
        .catch(function (err) { console.error('加载数据失败:', err) })
    },
    formatNotifyTime: function (time) {
      if (!time) return ''
      // "2026-05-21 16:45" -> "05-21 16:45"
      var m = String(time).match(/(\d{4})-(\d{2}-\d{2})\s+(\d{2}:\d{2})/)
      if (m) return m[2] + ' ' + m[3]
      return time
    },
    onFilterChange: function () {
      this.fetchDashboard()
    },
    setWarningTab: function (tab) {
      this.warningTab = tab
      this.fetchDashboard()
    },
    setNotificationTab: function (tab) {
      this.notificationTab = tab
      this.fetchDashboard()
    },
    setMachineStatusFilter: function (status) {
      this.machineStatusFilter = status
      this.fetchDashboard()
    },
    statusLabel: function (status) {
      var map = {
        running: '生产中',
        stopped: '停机中',
        maintenance: '维修中',
      }
      return map[status] || status
    },
    warningStatusLabel: function (status) {
      return status === 'pending' ? '未处理' : '已处理'
    },
    formatNumber: function (num) {
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    },
  },
})
