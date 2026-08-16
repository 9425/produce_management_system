from datetime import datetime

from app.common.filters import get_filters

MACHINE_LABELS = [
    '36#甲', '35#乙', '34#甲', '33#乙', '32#甲', '31#乙', '30#甲',
    '29#乙', '28#甲', '27#乙', '26#甲', '25#乙', '24#甲', '23#乙',
    '22#甲', '21#乙', '20#乙', '19#甲', '18#乙', '17#甲',
]

COEFFICIENT_VALUES = [
    1.05, 1.02, 0.98, 1.01, 0.99, 1.03, 0.97, 1.00, 1.04, 0.96,
    1.02, 0.99, 1.01, 0.98, 1.03, 0.97, 1.00, 0.99, 1.02, 0.98,
]


def get_quality_warnings(status='all'):
    items = [
        {'id': 1, 'content': '12#长期圆周标偏过大', 'status': 'pending'},
        {'id': 2, 'content': '贵烟(硬高遵)长期自检通风率超标', 'status': 'pending'},
        {'id': 3, 'content': '08#条包透明纸皱折', 'status': 'processed'},
        {'id': 4, 'content': '贵烟(新贵)小包封口不严', 'status': 'pending'},
        {'id': 5, 'content': '15#烟支重量偏差超限', 'status': 'pending'},
        {'id': 6, 'content': '贵烟(红中支)圆周超标', 'status': 'processed'},
        {'id': 7, 'content': '03#烟支空头异常', 'status': 'pending'},
        {'id': 8, 'content': '21#包装标识异常', 'status': 'pending'},
    ]
    if status == 'pending':
        items = [i for i in items if i['status'] == 'pending']
    elif status == 'processed':
        items = [i for i in items if i['status'] == 'processed']

    pending = sum(1 for i in items if i['status'] == 'pending') if status != 'processed' else 0
    if status == 'all':
        pending = 8

    return {
        'today_pending_count': pending,
        'items': items,
    }


def get_quality_coefficient(view='overview'):
    labels = MACHINE_LABELS
    values = COEFFICIENT_VALUES
    if view == 'top5':
        pairs = sorted(zip(labels, values), key=lambda x: x[1], reverse=True)[:5]
        labels, values = zip(*pairs)
        labels, values = list(labels), list(values)
    elif view == 'bottom5':
        pairs = sorted(zip(labels, values), key=lambda x: x[1])[:5]
        labels, values = zip(*pairs)
        labels, values = list(labels), list(values)

    return {
        'labels': labels,
        'values': [round(v, 3) for v in values],
        'reference': 1.0,
    }


def get_external_feedback(period='month'):
    rows = [
        {
            'date': '2026-04-15',
            'source': '营销中心',
            'worker_id': 'W1023',
            'brand': '贵烟(跨越)',
            'defect_level': 'C',
            'defect_name': '透明纸包装不完整',
            'quantity': 2,
        },
        {
            'date': '2026-04-14',
            'source': '质检中心',
            'worker_id': 'W1088',
            'brand': '贵烟(硬高遵)',
            'defect_level': 'B',
            'defect_name': '条烟外观缺陷',
            'quantity': 1,
        },
        {
            'date': '2026-04-13',
            'source': '营销中心',
            'worker_id': 'W1102',
            'brand': '黄果树(蓝佳品)',
            'defect_level': 'C',
            'defect_name': '小包封口不严',
            'quantity': 3,
        },
        {
            'date': '2026-04-12',
            'source': '质检中心',
            'worker_id': 'W1056',
            'brand': '遵义(软)',
            'defect_level': 'A',
            'defect_name': '烟支空头',
            'quantity': 1,
        },
        {
            'date': '2026-04-11',
            'source': '营销中心',
            'worker_id': 'W1034',
            'brand': '贵烟(新贵)',
            'defect_level': 'C',
            'defect_name': '标识不清',
            'quantity': 2,
        },
    ]
    if period == 'year':
        rows = rows + [
            {
                'date': '2026-03-28',
                'source': '质检中心',
                'worker_id': 'W1011',
                'brand': '贵烟(红中支)',
                'defect_level': 'B',
                'defect_name': '圆周超标',
                'quantity': 1,
            },
        ]
    return {'rows': rows}


def get_release_sampling(sample_type='daily', period='today'):
    base_stats = {
        'daily': {'count': 114, 'percent_count': 32, 'low_score_count': 3},
        'monthly': {'count': 2860, 'percent_count': 820, 'low_score_count': 45},
    }[sample_type]

    period_scale = {'today': 1, 'week': 3, 'month': 8}.get(period, 1)
    stats = {
        'count': base_stats['count'] if period == 'today' else base_stats['count'] * period_scale,
        'percent_count': base_stats['percent_count'] if period == 'today' else base_stats['percent_count'] * period_scale,
        'low_score_count': base_stats['low_score_count'] if period == 'today' else base_stats['low_score_count'] * period_scale,
    }

    shift_stats = {
        'shift_a': {'perfect_100': 57, 'low_score': 1},
        'shift_b': {'perfect_100': 55, 'low_score': 2},
    }

    rows = [
        {
            'date': '05-21',
            'brand': '贵烟（硬高遵）',
            'machine_shift': '22#/乙班',
            'main_defect': '圆周大2、吸阻大3',
            'score': 95.0,
        },
        {
            'date': '05-21',
            'brand': '贵烟（硬高遵）',
            'machine_shift': '22#/乙班',
            'main_defect': '圆周大2、吸阻大3',
            'score': 95.0,
        },
        {
            'date': '05-21',
            'brand': '贵烟（硬高遵）',
            'machine_shift': '22#/乙班',
            'main_defect': '圆周大2、吸阻大3',
            'score': 95.0,
        },
    ]

    if sample_type == 'monthly':
        rows = rows + [
            {
                'date': '05-18',
                'brand': '贵烟（跨越）',
                'machine_shift': '18#/甲班',
                'main_defect': '条包外观',
                'score': 97.0,
            },
        ]

    return {
        'stats': stats,
        'shift_stats': shift_stats,
        'rows': rows,
    }


def get_self_inspection(inspect_type='rolling', period='today'):
    machines = ['01#', '02#', '03#', '04#']
    rows = []
    for m in machines:
        for shift, shift_label in [('a', '甲班'), ('b', '乙班')]:
            if period == 'week':
                total = 30 if shift == 'a' else 34
                abnormal = 3 if shift == 'a' else 5
                main_issue = '圆周偏大'
            elif period == 'month':
                total = 1280
                abnormal = 0
                main_issue = '-'
            else:
                total = 48
                abnormal = 2 if m in ('02#', '04#') and shift == 'a' else 0
                main_issue = '通风率偏大' if abnormal else '-'
            rows.append({
                'machine': m,
                'shift': shift_label,
                'total': total,
                'abnormal': abnormal,
                'main_issue': main_issue,
            })

    type_label = '卷制' if inspect_type == 'rolling' else '包装'
    return {'type': inspect_type, 'type_label': type_label, 'rows': rows}


def get_rework_situation(period='today'):
    totals = {'today': 13, 'week': 68, 'month': 245}
    return {
        'total_sheets': totals.get(period, 13),
        'ratios': [
            {'grade': 'C', 'label': 'C类缺陷复检占比', 'percent': 70, 'color': 'cyan'},
            {'grade': 'B', 'label': 'B类缺陷复检占比', 'percent': 40, 'color': 'mint'},
            {'grade': 'A', 'label': 'A类缺陷复检占比', 'percent': 20, 'color': 'rose'},
        ],
    }


def get_quality_dashboard_data(filters=None):
    filters = filters or {}

    return {
        'datetime': datetime.now().strftime('%Y.%m.%d %H:%M:%S'),
        'filters': get_filters(),
        'warnings': get_quality_warnings(filters.get('warning_status', 'all')),
        'coefficient': get_quality_coefficient(filters.get('coefficient_view', 'overview')),
        'external_feedback': get_external_feedback(filters.get('feedback_period', 'month')),
        'release_sampling': get_release_sampling(
            filters.get('sample_type', 'daily'),
            filters.get('sample_period', 'today'),
        ),
        'self_inspection': get_self_inspection(
            filters.get('inspect_type', 'rolling'),
            filters.get('inspect_period', 'today'),
        ),
        'rework': get_rework_situation(filters.get('rework_period', 'today')),
    }


def get_home_summary(filters=None):
    """Home-page quality card — derived from quality dashboard slices."""
    filters = filters or {}
    warnings = get_quality_warnings('pending')
    coef = get_quality_coefficient('overview')
    pairs = list(zip(coef.get('labels') or [], coef.get('values') or []))
    ranked = [{'name': name, 'value': value} for name, value in pairs]
    ranked_desc = sorted(ranked, key=lambda x: x['value'], reverse=True)
    ranked_asc = sorted(ranked, key=lambda x: x['value'])
    return {
        'today_pending_count': warnings.get('today_pending_count', 0) if isinstance(warnings, dict) else 0,
        'top5': ranked_desc[:5],
        'bottom5': ranked_asc[:5],
        'entries': [
            {'key': 'self_check', 'label': '自互检情况'},
            {'key': 'release', 'label': '放行样情况'},
            {'key': 'flip', 'label': '翻烟翻库'},
            {'key': 'external', 'label': '外部信息'},
            {'key': 'coefficient', 'label': '质量系数'},
        ],
    }
