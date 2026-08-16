/**
 * Shared dark ECharts theme tokens for industrial dashboards.
 * Aligns with CSS variables in common.css (--accent-cyan, --text-secondary, etc.).
 */
window.DashboardChartTheme = (function () {
  var COLORS = {
    cyan: '#00e5ff',
    cyanMid: '#00d4ff',
    blue: '#0088ff',
    green: '#00ff88',
    red: '#ff4d6a',
    text: '#e8f4ff',
    muted: '#7eb8e8',
    axis: 'rgba(26, 109, 255, 0.4)',
    split: 'rgba(26, 109, 255, 0.12)',
    tooltipBg: 'rgba(4, 25, 60, 0.92)',
    tooltipBorder: 'rgba(26, 109, 255, 0.5)',
  }

  function baseAnimation() {
    return {
      animation: true,
      animationDuration: 750,
      animationEasing: 'cubicOut',
      animationDurationUpdate: 450,
      animationEasingUpdate: 'cubicOut',
    }
  }

  function axisCategory(extra) {
    return Object.assign({
      type: 'category',
      axisLine: { lineStyle: { color: COLORS.axis } },
      axisLabel: { color: COLORS.muted, fontSize: 12 },
      axisTick: { show: false },
    }, extra || {})
  }

  function axisValue(extra) {
    return Object.assign({
      type: 'value',
      axisLine: { show: false },
      axisLabel: { color: COLORS.muted, fontSize: 11 },
      splitLine: { lineStyle: { color: COLORS.split } },
    }, extra || {})
  }

  function tooltip(extra) {
    return Object.assign({
      trigger: 'axis',
      backgroundColor: COLORS.tooltipBg,
      borderColor: COLORS.tooltipBorder,
      textStyle: { color: COLORS.text, fontSize: 13 },
    }, extra || {})
  }

  function cyanAreaGradient(echartsApi) {
    var api = echartsApi || window.echarts
    if (!api || !api.graphic) return 'rgba(0, 212, 255, 0.2)'
    return new api.graphic.LinearGradient(0, 0, 0, 1, [
      { offset: 0, color: 'rgba(0, 212, 255, 0.25)' },
      { offset: 1, color: 'rgba(0, 212, 255, 0.02)' },
    ])
  }

  function cyanBarGradient(echartsApi) {
    var api = echartsApi || window.echarts
    if (!api || !api.graphic) return COLORS.cyan
    return new api.graphic.LinearGradient(0, 0, 0, 1, [
      { offset: 0, color: COLORS.cyan },
      { offset: 0.5, color: COLORS.blue },
      { offset: 1, color: 'rgba(0, 80, 200, 0.6)' },
    ])
  }

  /** Deep-merge plain option objects (arrays replaced). */
  function mergeOption(base, override) {
    if (!override) return base
    var out = Object.assign({}, base)
    Object.keys(override).forEach(function (key) {
      var bv = base[key]
      var ov = override[key]
      if (
        ov &&
        typeof ov === 'object' &&
        !Array.isArray(ov) &&
        bv &&
        typeof bv === 'object' &&
        !Array.isArray(bv)
      ) {
        out[key] = mergeOption(bv, ov)
      } else {
        out[key] = ov
      }
    })
    return out
  }

  function withTheme(option) {
    return mergeOption(baseAnimation(), option || {})
  }

  return {
    COLORS: COLORS,
    baseAnimation: baseAnimation,
    axisCategory: axisCategory,
    axisValue: axisValue,
    tooltip: tooltip,
    cyanAreaGradient: cyanAreaGradient,
    cyanBarGradient: cyanBarGradient,
    withTheme: withTheme,
    mergeOption: mergeOption,
  }
})()
