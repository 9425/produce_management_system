from datetime import datetime

from app.common.filters import get_filters

MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月']

PANEL_DEFS = [
    {
        'key': 'filter_rod',
        'title': '单箱耗滤棒量',
        'unit': '支/箱',
        'annual': 12515.79,
        'yoy': 2.5,
        'yoy_up': True,
        'target': 12500,
        'annual_target': 12500,
        'has_slim_toggle': True,
        'values': [12200, 12450, 12620, 12580, 12750, 12680, 12515],
        'abnormal_groups': 4,
        'abnormal_label': '单箱耗滤棒量异常机台',
        'position': 'tl',
    },
    {
        'key': 'coil_paper',
        'title': '单箱耗盘纸量',
        'unit': '米/箱',
        'annual': 2981.27,
        'yoy': 2.5,
        'yoy_up': True,
        'target': 2950,
        'annual_target': 2950,
        'has_slim_toggle': False,
        'values': [2900, 2920, 2960, 2980, 2990, 2975, 2981],
        'abnormal_groups': 8,
        'abnormal_label': '单箱耗盘纸量异常机台',
        'position': 'bl',
    },
    {
        'key': 'trademark_paper',
        'title': '单箱耗商标纸量',
        'unit': '张/箱',
        'annual': 2505.40,
        'yoy': 2.5,
        'yoy_up': True,
        'target': 2480,
        'annual_target': 2480,
        'has_slim_toggle': False,
        'values': [2450, 2470, 2490, 2500, 2510, 2508, 2505],
        'abnormal_groups': 2,
        'abnormal_label': '单箱耗商标纸量异常机台',
        'position': 'tr',
    },
    {
        'key': 'defective_cigarette',
        'title': '单箱残次烟支量',
        'unit': '公斤/箱',
        'annual': 0.49,
        'yoy': 2.5,
        'yoy_up': True,
        'target': 0.48,
        'annual_target': 0.48,
        'has_slim_toggle': False,
        'values': [0.46, 0.47, 0.48, 0.49, 0.50, 0.49, 0.49],
        'abnormal_groups': 6,
        'abnormal_label': '单箱残次烟支量异常机台',
        'position': 'br',
    },
]

MATERIAL_TABS = [
    {'key': 'overview', 'label': '总览'},
    {'key': 'cigarette_paper', 'label': '卷烟纸'},
    {'key': 'trademark_paper', 'label': '商标纸'},
    {'key': 'defective', 'label': '残次烟支'},
    {'key': 'forming_paper', 'label': '成型纸'},
    {'key': 'tow', 'label': '丝束'},
    {'key': 'capsule', 'label': '爆珠'},
]

TAB_META = {
    'cigarette_paper': {'unit': '米/箱', 'quota': 2958.13, 'as_of': '7月30日'},
    'trademark_paper': {'unit': '千张/箱', 'quota': 2505.79, 'as_of': '7月30日'},
    'defective': {'unit': '公斤/箱', 'quota': 0.48, 'as_of': '7月30日'},
    'forming_paper': {'unit': '米/箱', 'quota': 2100.50, 'as_of': '7月30日'},
    'tow': {'unit': '公斤/箱', 'quota': 3.25, 'as_of': '7月30日'},
    'capsule': {'unit': '粒/箱', 'quota': 120.0, 'as_of': '7月30日'},
}


def _build_panel(defn, slim_type='normal'):
    scale = 1.02 if slim_type == 'slim' and defn['has_slim_toggle'] else 1.0
    values = [round(v * scale, 2 if defn['key'] == 'defective_cigarette' else 0) for v in defn['values']]
    annual = round(defn['annual'] * scale, 2)
    target = round(defn['target'] * scale, 2 if defn['key'] == 'defective_cigarette' else 0)
    return {
        'key': defn['key'],
        'title': defn['title'],
        'unit': defn['unit'],
        'annual': annual,
        'yoy': defn['yoy'],
        'yoy_up': defn['yoy_up'],
        'target': target,
        'annual_target': defn['annual_target'],
        'has_slim_toggle': defn['has_slim_toggle'],
        'months': MONTHS,
        'values': values,
        'abnormal_groups': defn['abnormal_groups'],
        'abnormal_label': defn['abnormal_label'],
        'position': defn['position'],
    }


def _get_overview_data(filters):
    slim_type = filters.get('slim_type', 'normal')
    panels = [_build_panel(d, slim_type) for d in PANEL_DEFS]
    return {
        'datetime': datetime.now().strftime('%Y.%m.%d %H:%M:%S'),
        'filters': get_filters(),
        'material_tab': 'overview',
        'material_tabs': MATERIAL_TABS,
        'view_mode': 'overview',
        'slim_type': slim_type,
        'panels': panels,
        'center_targets': [
            {
                'label': p['title'] + '年度目标值',
                'value': p['annual_target'],
                'unit': p['unit'],
            }
            for p in panels
        ],
        'center_bubbles': [
            {
                'groups': panels[0]['abnormal_groups'],
                'label': panels[0]['abnormal_label'],
                'position': 'top-left',
            },
            {
                'groups': panels[2]['abnormal_groups'],
                'label': panels[2]['abnormal_label'],
                'position': 'top-right',
            },
            {
                'groups': panels[1]['abnormal_groups'],
                'label': panels[1]['abnormal_label'],
                'position': 'bottom-left',
            },
            {
                'groups': panels[3]['abnormal_groups'],
                'label': panels[3]['abnormal_label'],
                'position': 'bottom-right',
            },
        ],
    }


def _monthly_rows(unit_quota):
    rows = []
    samples = [
        (-24.7, 19.8), (-12.5, 10.0), (9.5, -7.6), (-8.2, 6.6),
        (15.3, -12.2), (-5.1, 4.1), (3.2, -2.6), (-18.4, 14.7),
        (6.8, -5.4), (-2.3, 1.8), (11.0, -8.8), (-9.6, 7.7),
    ]
    for i in range(1, 13):
        output = 280 + i * 12
        usage = round(output * unit_quota * (0.98 + (i % 5) * 0.008), 1)
        deviation, reward = samples[i - 1]
        rows.append({
            'machine': f'{i}#',
            'month_output': output,
            'usage': usage,
            'quota': unit_quota,
            'monthly_consume': round(unit_quota + deviation, 2),
            'deviation': deviation,
            'reward': reward,
        })
    return rows


def _daily_rows(unit_quota, daily_machine='1#'):
    events = [
        '暂无',
        f'{daily_machine}换牌贵烟(新贵)',
        '暂无',
        f'{daily_machine}维修内衬纸褶皱',
        '暂无',
        f'{daily_machine}产生复检烟: 烟支漏气',
        '暂无',
        '暂无',
        f'{daily_machine}换辅料盘纸批次',
        '暂无',
    ]
    rows = []
    for i in range(1, 11):
        day = 20 + i
        if day > 30:
            day = day - 30
        output = 18 + (i % 4) * 3
        usage = round(output * unit_quota * (0.97 + (i % 3) * 0.01), 1)
        daily = round(usage / output, 2) if output else 0
        deviation = round(daily - unit_quota, 1)
        rows.append({
            'machine': daily_machine if daily_machine != '全部机台' else '1#',
            'date': f'2026-07-{day:02d}',
            'day_output': output,
            'usage': usage,
            'quota': unit_quota,
            'day_consume': daily,
            'deviation': deviation,
            'event': events[i - 1],
        })
    return rows


def _summary(meta, _monthly_rows=None):
    unit = meta['unit']
    quota = meta['quota']
    # Align with design mock for 卷烟纸; scale for other materials
    if abs(quota - 2958.13) < 0.01:
        normal_target, slim_target = 2958.13, 2981.40
        normal_actual, slim_actual = 2958.13, 2981.40
        normal_gap, slim_gap = 23.67, 25.76
    else:
        normal_target = quota
        slim_target = round(quota * 1.0078, 2)
        normal_actual = round(quota * 1.008, 2)
        slim_actual = round(slim_target * 1.008, 2)
        normal_gap = round(normal_actual - normal_target, 2)
        slim_gap = round(slim_actual - slim_target, 2)

    return {
        'target': {
            'title': '本月耗量目标值',
            'normal_label': '非细支',
            'normal_value': normal_target,
            'slim_label': '细支',
            'slim_value': slim_target,
            'unit': unit,
        },
        'workshop': {
            'title': '本月车间总体单箱耗量',
            'normal_label': '非细支',
            'normal_value': normal_actual,
            'normal_gap': normal_gap,
            'slim_label': '细支',
            'slim_value': slim_actual,
            'slim_gap': slim_gap,
            'unit': unit,
        },
        'abnormal': {
            'title': '本月耗量异常机台',
            'consume_groups': 12,
            'waste_groups': 4,
        },
    }




def _get_detail_data(filters, material_tab):
    meta = TAB_META[material_tab]
    sort_by = filters.get('sort_by', 'machine')
    product_type = filters.get('product_type', 'all')
    month = filters.get('month', '2026-07')
    daily_machine = filters.get('daily_machine', '1#')

    monthly_rows = _monthly_rows(meta['quota'])
    if sort_by == 'deviation':
        monthly_rows = sorted(monthly_rows, key=lambda r: r['deviation'], reverse=True)
    else:
        monthly_rows = sorted(monthly_rows, key=lambda r: int(r['machine'].rstrip('#')))

    daily_rows = _daily_rows(meta['quota'], daily_machine)
    daily_total = {
        'day_output': sum(r['day_output'] for r in daily_rows),
        'usage': round(sum(r['usage'] for r in daily_rows), 1),
        'day_consume': round(
            sum(r['day_consume'] for r in daily_rows) / len(daily_rows), 2
        ) if daily_rows else 0,
        'deviation': round(
            sum(r['deviation'] for r in daily_rows) / len(daily_rows), 1
        ) if daily_rows else 0,
    }

    return {
        'datetime': datetime.now().strftime('%Y.%m.%d %H:%M:%S'),
        'filters': get_filters(),
        'material_tab': material_tab,
        'material_tabs': MATERIAL_TABS,
        'view_mode': 'detail',
        'as_of': meta['as_of'],
        'unit': meta['unit'],
        'sort_by': sort_by,
        'product_type': product_type,
        'month': month,
        'daily_machine': daily_machine,
        'month_options': ['2026-07', '2026-06', '2026-05'],
        'machine_options': ['全部机台'] + [f'{i}#' for i in range(1, 13)],
        'product_type_options': [
            {'key': 'all', 'label': '按产品类型筛选'},
            {'key': 'normal', 'label': '非细支'},
            {'key': 'slim', 'label': '细支'},
        ],
        'summary': _summary(meta, monthly_rows),
        'monthly_rows': monthly_rows,
        'daily_rows': daily_rows,
        'daily_total': daily_total,
    }


def get_consumption_dashboard_data(filters=None):
    filters = filters or {}
    material_tab = filters.get('material_tab', 'overview')
    if material_tab == 'overview' or material_tab not in TAB_META:
        if material_tab != 'overview':
            material_tab = 'overview'
        return _get_overview_data(filters)
    return _get_detail_data(filters, material_tab)


def get_home_summary(filters=None):
    """Home-page consumption metrics — derived from overview panels."""
    filters = filters or {}
    slim_type = filters.get('slim_type', 'normal')
    overview = _get_overview_data({'slim_type': slim_type})
    metrics = []
    for panel in overview.get('panels') or []:
        metrics.append({
            'key': panel['key'],
            'label': panel['title'],
            'value': panel['annual'],
            'deviation': panel['yoy'] if panel.get('yoy_up') else -abs(panel.get('yoy') or 0),
            'unit': panel['unit'],
        })
    # Prefer signed deviation from target when available (mock uses yoy as proxy).
    for i, panel in enumerate(overview.get('panels') or []):
        if i < len(metrics):
            metrics[i]['deviation'] = round(panel['annual'] - panel['target'], 2)
    return {
        'slim_type': slim_type,
        'metrics': metrics,
    }
