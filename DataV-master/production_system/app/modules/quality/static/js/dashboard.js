new Vue({
  el: '#app',
  mixins: [DashboardCommonMixin],
  data: function () {
    return {
      activeNav: 'quality',
      warningTab: 'all',
      coefficientView: 'overview',
      feedbackPeriod: 'month',
      sampleType: 'daily',
      samplePeriod: 'today',
      inspectType: 'rolling',
      inspectPeriod: 'today',
      reworkPeriod: 'today',
      warnings: { today_pending_count: 0, items: [] },
      coefficient: { labels: [], values: [], reference: 1.0 },
      externalFeedback: { rows: [] },
      releaseSampling: {
        stats: { count: 0, percent_count: 0, low_score_count: 0 },
        shift_stats: {
          shift_a: { perfect_100: 0, low_score: 0 },
          shift_b: { perfect_100: 0, low_score: 0 },
        },
        rows: [],
      },
      selfInspection: { rows: [] },
      rework: { total_sheets: 0, ratios: [] },
      chart: null,
    }
  },
  computed: {
    warningTabs: function () {
      return [
        { key: 'all', label: '总览' },
        { key: 'pending', label: '未处理' },
        { key: 'processed', label: '已处理' },
      ]
    },
    coefficientTabs: function () {
      return [
        { key: 'overview', label: '总览' },
        { key: 'top5', label: '前五名' },
        { key: 'bottom5', label: '后五名' },
      ]
    },
    feedbackTabs: function () {
      return [
        { key: 'month', label: '月统计' },
        { key: 'year', label: '年统计' },
      ]
    },
    sampleTabs: function () {
      return [
        { key: 'daily', label: '日样' },
        { key: 'monthly', label: '月样' },
      ]
    },
    samplePeriodTabs: function () {
      return [
        { key: 'today', label: '今日' },
        { key: 'week', label: '近一周' },
        { key: 'month', label: '近一月' },
      ]
    },
    inspectTypeTabs: function () {
      return [
        { key: 'rolling', label: '卷制' },
        { key: 'packing', label: '包装' },
      ]
    },
    inspectPeriodTabs: function () {
      return [
        { key: 'today', label: '今日' },
        { key: 'week', label: '近一周' },
        { key: 'month', label: '近一月' },
      ]
    },
    reworkTabs: function () {
      return [
        { key: 'today', label: '今日' },
        { key: 'week', label: '近一周' },
        { key: 'month', label: '近一月' },
      ]
    },
    groupedInspectionRows: function () {
      var groups = {}
      this.selfInspection.rows.forEach(function (row) {
        if (!groups[row.machine]) groups[row.machine] = []
        groups[row.machine].push(row)
      })
      return Object.keys(groups).sort().map(function (machine) {
        return { machine: machine, shifts: groups[machine] }
      })
    },
  },
  mounted: function () {
    var self = this
    this.initDashboardShell(function () {
      if (self.chart) self.chart.resize()
    })
    this.fetchDashboard()
  },
  beforeDestroy: function () {
    if (this.chart) {
      this.chart.dispose()
      this.chart = null
    }
  },
  methods: {
    fetchDashboard: function () {
      var self = this
      var params = new URLSearchParams({
        area: this.filters.area,
        machine: this.filters.machine,
        brand: this.filters.brand,
        warning_status: this.warningTab,
        coefficient_view: this.coefficientView,
        feedback_period: this.feedbackPeriod,
        sample_type: this.sampleType,
        sample_period: this.samplePeriod,
        inspect_type: this.inspectType,
        inspect_period: this.inspectPeriod,
        rework_period: this.reworkPeriod,
      })

      fetch('/api/quality-dashboard?' + params.toString())
        .then(function (res) { return res.json() })
        .then(function (result) {
          if (result.code !== 0) return
          var data = result.data
          self.filterOptions = data.filters
          self.warnings = data.warnings
          self.coefficient = data.coefficient
          self.externalFeedback = data.external_feedback
          self.releaseSampling = data.release_sampling
          self.selfInspection = data.self_inspection
          self.rework = data.rework
          self.$nextTick(function () {
            self.renderChart()
            self.afterDashboardPaint({
              pulseSelector: '.quality-panel, .qrs-stat-num, .qrf-ring',
            })
          })
        })
        .catch(function (err) { console.error('加载数据失败:', err) })
    },
    renderChart: function () {
      if (typeof echarts === 'undefined') return
      var el = document.getElementById('coefficientChart')
      if (!el) return

      if (!this.chart) {
        this.chart = echarts.init(el)
      }

      var coef = this.coefficient
      var theme = window.DashboardChartTheme
      var C = theme ? theme.COLORS : {
        cyanMid: '#00d4ff',
        cyan: '#00e5ff',
        red: '#ff4d6a',
        muted: '#7eb8e8',
      }

      var option = {
        grid: { left: 42, right: 16, top: 24, bottom: 28 },
        tooltip: theme ? theme.tooltip() : { trigger: 'axis' },
        xAxis: theme
          ? theme.axisCategory({
            data: coef.labels,
            axisLabel: {
              color: C.muted,
              fontSize: 11,
              rotate: coef.labels.length > 10 ? 35 : 0,
            },
          })
          : { type: 'category', data: coef.labels },
        yAxis: theme
          ? theme.axisValue({ min: 0.8, max: 1.2, splitNumber: 4 })
          : { type: 'value', min: 0.8, max: 1.2 },
        series: [
          {
            name: '质量系数',
            type: 'line',
            smooth: true,
            data: coef.values,
            symbol: 'circle',
            symbolSize: 6,
            lineStyle: {
              color: C.cyanMid,
              width: 2,
              shadowColor: 'rgba(0,212,255,0.5)',
              shadowBlur: 8,
            },
            itemStyle: { color: C.cyan, borderColor: '#fff', borderWidth: 1 },
            areaStyle: {
              color: theme ? theme.cyanAreaGradient(echarts) : 'rgba(0,212,255,0.2)',
            },
            markLine: {
              silent: true,
              symbol: 'none',
              lineStyle: { color: C.red, type: 'dashed', width: 1 },
              data: [{ yAxis: coef.reference }],
              label: { show: false },
            },
          },
        ],
      }

      this.chart.setOption(theme ? theme.withTheme(option) : option, true)
    },
    onFilterChange: function () { this.fetchDashboard() },
    setWarningTab: function (key) { this.warningTab = key; this.fetchDashboard() },
    setCoefficientView: function (key) { this.coefficientView = key; this.fetchDashboard() },
    setFeedbackPeriod: function (key) { this.feedbackPeriod = key; this.fetchDashboard() },
    setSampleType: function (key) { this.sampleType = key; this.fetchDashboard() },
    setSamplePeriod: function (key) { this.samplePeriod = key; this.fetchDashboard() },
    setInspectType: function (key) { this.inspectType = key; this.fetchDashboard() },
    setInspectPeriod: function (key) { this.inspectPeriod = key; this.fetchDashboard() },
    setReworkPeriod: function (key) { this.reworkPeriod = key; this.fetchDashboard() },
    warningStatusLabel: function (status) {
      return status === 'pending' ? '未处理' : '已处理'
    },
    formatWarningCount: function (num) {
      var n = Number(num)
      if (isNaN(n)) return num
      return n < 10 ? '0' + n : '' + n
    },
    scoreClass: function (score) {
      return score <= 98 ? 'score-low' : 'score-normal'
    },
    formatShiftCount: function (num) {
      var n = Number(num)
      if (isNaN(n)) return num
      return n < 10 ? '0' + n : '' + n
    },
    reworkRingStyle: function (item) {
      var colors = { cyan: '#00d4ff', green: '#00ff88', orange: '#ff6b6b' }
      var color = colors[item.color] || '#00d4ff'
      return {
        background: 'conic-gradient(' + color + ' 0% ' + item.percent + '%, rgba(26,109,255,0.12) ' + item.percent + '% 100%)',
      }
    },
  },
})
