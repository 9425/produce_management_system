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
              pulseSelector: '.kpi-card, .progress-item',
              onUpdate: function () {
                self.playCardMotion('.rank-card')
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
