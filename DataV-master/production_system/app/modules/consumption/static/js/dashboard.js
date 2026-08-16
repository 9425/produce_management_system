new Vue({
  el: '#app',
  mixins: [DashboardCommonMixin],
  data: function () {
    return {
      activeNav: 'consumption',
      materialTab: 'overview',
      materialTabs: [],
      slimType: 'normal',
      panels: [],
      centerTargets: [],
      centerBubbles: [],
      chartInstances: {},
      asOf: '',
      unit: '米/箱',
      sortBy: 'machine',
      productType: 'all',
      month: '2026-07',
      dailyMachine: '1#',
      monthOptions: [],
      machineOptions: [],
      productTypeOptions: [],
      summary: {
        target: {
          title: '本月耗量目标值',
          normal_label: '非细支',
          normal_value: 0,
          slim_label: '细支',
          slim_value: 0,
          unit: '米/箱',
        },
        workshop: {
          title: '本月车间总体单箱耗量',
          normal_label: '非细支',
          normal_value: 0,
          normal_gap: 0,
          slim_label: '细支',
          slim_value: 0,
          slim_gap: 0,
          unit: '米/箱',
        },
        abnormal: {
          title: '本月耗量异常机台',
          consume_groups: 0,
          waste_groups: 0,
        },
      },
      monthlyRows: [],
      dailyRows: [],
      dailyTotal: {
        day_output: 0,
        usage: 0,
        day_consume: 0,
        deviation: 0,
      },
    }
  },
  computed: {
    isOverview: function () {
      return this.materialTab === 'overview'
    },
    panelsByPosition: function () {
      var order = { tl: 0, bl: 1, tr: 2, br: 3 }
      return this.panels.slice().sort(function (a, b) {
        return (order[a.position] || 0) - (order[b.position] || 0)
      })
    },
    usageUnit: function () {
      if (this.unit.indexOf('米') >= 0) return '米'
      if (this.unit.indexOf('千张') >= 0) return '千张'
      if (this.unit.indexOf('公斤') >= 0) return '公斤'
      if (this.unit.indexOf('粒') >= 0) return '粒'
      if (this.unit.indexOf('支') >= 0) return '支'
      return this.unit.split('/')[0] || this.unit
    },
    totalAbnormalGroups: function () {
      return (this.centerBubbles || []).reduce(function (sum, item) {
        return sum + (Number(item.groups) || 0)
      }, 0)
    },
  },
  mounted: function () {
    var self = this
    this.initDashboardShell(function () {
      if (self.isOverview) self.resizeCharts()
    })
    this.fetchDashboard()
  },
  beforeDestroy: function () {
    this.killCenterMotion()
    this.disposeCharts()
  },
  methods: {
    disposeCharts: function () {
      Object.keys(this.chartInstances).forEach(function (key) {
        var chart = this.chartInstances[key]
        if (chart) chart.dispose()
      }.bind(this))
      this.chartInstances = {}
    },
    prefersReducedMotion: function () {
      return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    },
    bubbleTone: function (bubble) {
      var n = Number(bubble && bubble.groups)
      return n >= 6 ? 'warn' : 'info'
    },
    killCenterMotion: function () {
      if (window.ConsumptionRadar && window.ConsumptionRadar.destroy) {
        window.ConsumptionRadar.destroy()
      }
      this._centerMotionReady = false
    },
    playCenterMotion: function () {
      this.killCenterMotion()
      if (!this.isOverview) return
      var stage = document.querySelector('.consumption-center .cc-radar-stage')
      if (!stage || !window.ConsumptionRadar) return
      window.ConsumptionRadar.mount(stage)
      this._centerMotionReady = true
    },
    fetchDashboard: function () {
      var self = this
      var params = new URLSearchParams({
        area: this.filters.area,
        machine: this.filters.machine,
        brand: this.filters.brand,
        material_tab: this.materialTab,
        slim_type: this.slimType,
        sort_by: this.sortBy,
        product_type: this.productType,
        month: this.month,
        daily_machine: this.dailyMachine,
      })

      fetch('/api/consumption-dashboard?' + params.toString())
        .then(function (res) { return res.json() })
        .then(function (result) {
          if (result.code !== 0) return
          var data = result.data
          self.filterOptions = data.filters
          self.materialTabs = data.material_tabs || []
          self.materialTab = data.material_tab || self.materialTab

          if (data.view_mode === 'overview') {
            self.disposeCharts()
            self.panels = data.panels || []
            self.centerTargets = data.center_targets || []
            self.centerBubbles = data.center_bubbles || []
            self.slimType = data.slim_type || self.slimType
            self.$nextTick(function () {
              self.renderAllCharts()
              self.afterDashboardPaint({
                pulseSelector: '.consumption-panel, .cc-node, .cc-target-card',
                onAlways: function () {
                  setTimeout(function () {
                    self.renderAllCharts()
                    self.resizeCharts()
                    self.playCenterMotion()
                    if (window.ConsumptionRadar && window.ConsumptionRadar.resize) {
                      window.ConsumptionRadar.resize()
                    }
                  }, 300)
                },
              })
              self.playCenterMotion()
            })
            return
          }

          self.killCenterMotion()
          self.disposeCharts()
          self.asOf = data.as_of || ''
          self.unit = data.unit || '米/箱'
          self.sortBy = data.sort_by || 'machine'
          self.productType = data.product_type || 'all'
          self.month = data.month || '2026-07'
          self.dailyMachine = data.daily_machine || '1#'
          self.monthOptions = data.month_options || []
          self.machineOptions = data.machine_options || []
          self.productTypeOptions = data.product_type_options || []
          self.summary = data.summary || self.summary
          self.monthlyRows = data.monthly_rows || []
          self.dailyRows = data.daily_rows || []
          self.dailyTotal = data.daily_total || self.dailyTotal
          self.$nextTick(function () {
            if (self._motionReady) {
              self.fixScreenLayout()
              self.playCardMotion('.sum-card, .cd-panel')
              self.playDataUpdateMotion('.sum-card')
            } else {
              self.afterDashboardPaint({
                pulseSelector: '.sum-card, .cd-panel',
              })
            }
          })
        })
        .catch(function (err) { console.error('加载数据失败:', err) })
    },
    renderAllCharts: function () {
      if (typeof echarts === 'undefined' || !this.isOverview) return
      var self = this
      this.panels.forEach(function (panel) {
        self.renderPanelChart(panel)
      })
    },
    renderPanelChart: function (panel) {
      var el = document.getElementById('chart-' + panel.key)
      if (!el) return

      var chart = this.chartInstances[panel.key]
      if (!chart) {
        chart = echarts.init(el)
        this.chartInstances[panel.key] = chart
      }

      var isSmall = panel.key === 'defective_cigarette'
      var values = panel.values
      var target = panel.target
      var maxVal = Math.max.apply(null, values.concat([target]))
      var minVal = Math.min.apply(null, values.concat([target]))
      var padding = (maxVal - minVal) * 0.15 || maxVal * 0.1
      var theme = window.DashboardChartTheme
      var C = theme ? theme.COLORS : { cyan: '#00e5ff', green: '#00ff88', muted: '#7eb8e8' }

      var option = {
        grid: { left: 44, right: 12, top: 16, bottom: 24 },
        tooltip: theme
          ? theme.tooltip({
            formatter: function (params) {
              var p = params[0]
              return p.name + '<br/>' + panel.title + ': ' + p.value + ' ' + panel.unit
            },
          })
          : { trigger: 'axis' },
        xAxis: theme
          ? theme.axisCategory({ data: panel.months })
          : { type: 'category', data: panel.months },
        yAxis: theme
          ? theme.axisValue({
            min: Math.floor((minVal - padding) * (isSmall ? 100 : 1)) / (isSmall ? 100 : 1),
            max: Math.ceil((maxVal + padding) * (isSmall ? 100 : 1)) / (isSmall ? 100 : 1),
            splitNumber: 4,
            axisLabel: {
              color: C.muted,
              fontSize: 11,
              formatter: function (v) {
                return isSmall ? v.toFixed(2) : Math.round(v)
              },
            },
          })
          : { type: 'value' },
        series: [
          {
            name: panel.title,
            type: 'bar',
            barWidth: '42%',
            data: values,
            itemStyle: {
              color: theme ? theme.cyanBarGradient(echarts) : C.cyan,
              borderRadius: [2, 2, 0, 0],
              shadowColor: 'rgba(0, 200, 255, 0.5)',
              shadowBlur: 8,
            },
            markLine: {
              silent: true,
              symbol: 'none',
              lineStyle: { color: C.green, type: 'solid', width: 1.5 },
              data: [{ yAxis: target }],
              label: {
                show: true,
                position: 'insideEndTop',
                formatter: '目标',
                color: C.green,
                fontSize: 11,
              },
            },
          },
        ],
      }

      chart.setOption(theme ? theme.withTheme(option) : option, true)
    },
    resizeCharts: function () {
      Object.keys(this.chartInstances).forEach(function (key) {
        var chart = this.chartInstances[key]
        if (chart) chart.resize()
      }.bind(this))
    },
    onFilterChange: function () {
      this.fetchDashboard()
    },
    setMaterialTab: function (key) {
      if (this.materialTab === key) return
      this.materialTab = key
      this.fetchDashboard()
    },
    setSlimType: function (type) {
      this.slimType = type
      this.fetchDashboard()
    },
    setSortBy: function (key) {
      this.sortBy = key
      this.fetchDashboard()
    },
    formatAnnual: function (num) {
      var n = Number(num)
      if (isNaN(n)) return num
      if (n < 10 && n !== Math.floor(n)) return n.toFixed(2)
      return n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    },
    formatTarget: function (num) {
      var n = Number(num)
      if (isNaN(n)) return num
      if (n < 10) return n.toFixed(2)
      return n.toLocaleString('zh-CN', { maximumFractionDigits: 0 })
    },
    formatNum: function (num) {
      var n = Number(num)
      if (isNaN(n)) return num
      if (n !== Math.floor(n)) return n.toFixed(2)
      return String(Math.round(n))
    },
    formatSigned: function (num) {
      var n = Number(num)
      if (isNaN(n)) return num
      var abs = Math.abs(n)
      var text = abs !== Math.floor(abs) ? abs.toFixed(2) : String(Math.round(abs))
      if (n > 0) return '+' + text
      if (n < 0) return '-' + text
      return text
    },
    signedClass: function (num) {
      var n = Number(num)
      if (n > 0) return 'signed-up'
      if (n < 0) return 'signed-down'
      return ''
    },
    rewardClass: function (num) {
      var n = Number(num)
      if (n > 0) return 'signed-down'
      if (n < 0) return 'signed-up'
      return ''
    },
  },
})
