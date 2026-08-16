from datetime import datetime


def get_notifications(category='all'):
    items = [
        {'id': 1, 'title': '2026-05-21成品取样结果', 'time': '2021-05-21 16:45', 'status': '已阅', 'category': 'quality'},
        {'id': 2, 'title': '截至05-21各机台质量系数', 'time': '2021-05-21 16:45', 'status': '已阅', 'category': 'quality'},
        {'id': 3, 'title': '2026五一劳动节放假通知', 'time': '2021-05-01 09:00', 'status': '已阅', 'category': 'other'},
        {'id': 4, 'title': '卷包车间夜班交接事项', 'time': '2021-05-20 08:10', 'status': '已阅', 'category': 'production'},
        {'id': 5, 'title': 'A班产量达成情况通报', 'time': '2021-05-20 10:05', 'status': '已阅', 'category': 'production'},
    ]
    if category != 'all':
        items = [item for item in items if item['category'] == category]
    return items


def get_production_summary():
    return {
        'today_pending_count': 36,
        'equipment_total': 36,
        'status_counts': {
            'normal': 16,
            'warning': 12,
            'maintenance': 8,
            'offline': 1,
        },
        'area_progress': [
            {'area': '一区', 'done': 8, 'total': 13},
            {'area': '二区', 'done': 8, 'total': 13},
            {'area': '三区', 'done': 8, 'total': 13},
            {'area': '四区', 'done': 8, 'total': 13},
            {'area': '五区', 'done': 8, 'total': 13},
        ],
    }


def get_output_summary():
    heights = [8, 22, 74, 36, 55, 70, 42, 50, 38, 84, 58, 68]
    bars = []
    for i in range(1, 13):
        bars.append({
            'id': f'{i:02d}',
            'percent': heights[i - 1],
            'abnormal': i == 6,
        })
    return {
        'month_plan': 3820,
        'month_current': 3820,
        'unit': '箱',
        'bars': bars,
    }


def get_quality_summary():
    return {
        'today_pending_count': 36,
        'top5': [
            {'name': '36#乙', 'value': 1.037},
            {'name': '20#甲', 'value': 1.021},
            {'name': '18#乙', 'value': 1.016},
            {'name': '21#甲', 'value': 1.009},
            {'name': '20#乙', 'value': 1.004},
        ],
        'bottom5': [
            {'name': '36#乙', 'value': 1.037},
            {'name': '20#甲', 'value': 1.021},
            {'name': '18#乙', 'value': 1.016},
            {'name': '21#甲', 'value': 1.009},
            {'name': '20#乙', 'value': 1.004},
        ],
        'entries': [
            {'key': 'self_check', 'label': '自互检情况'},
            {'key': 'release', 'label': '放行样情况'},
            {'key': 'flip', 'label': '翻烟翻库'},
            {'key': 'external', 'label': '外部信息'},
            {'key': 'coefficient', 'label': '质量系数'},
        ],
    }


def get_consumption_summary(slim_type='normal'):
    if slim_type == 'slim':
        metrics = [
            {
                'key': 'filter_rod',
                'label': '单箱耗滤棒量',
                'value': 11820.50,
                'deviation': -45.20,
                'unit': '支/箱',
            },
            {
                'key': 'coil_paper',
                'label': '单箱耗盘纸量',
                'value': 2760.30,
                'deviation': 12.80,
                'unit': '米/箱',
            },
            {
                'key': 'trademark',
                'label': '单箱耗商标纸量',
                'value': 2410.10,
                'deviation': -8.60,
                'unit': '千张/箱',
            },
            {
                'key': 'residue',
                'label': '单箱残次烟支量',
                'value': 0.42,
                'deviation': -0.03,
                'unit': '公斤/箱',
            },
        ]
    else:
        metrics = [
            {
                'key': 'filter_rod',
                'label': '单箱耗滤棒量',
                'value': 12515.79,
                'deviation': -12.43,
                'unit': '支/箱',
            },
            {
                'key': 'coil_paper',
                'label': '单箱耗盘纸量',
                'value': 2981.27,
                'deviation': 231.43,
                'unit': '米/箱',
            },
            {
                'key': 'trademark',
                'label': '单箱耗商标纸量',
                'value': 2505.79,
                'deviation': -12.43,
                'unit': '千张/箱',
            },
            {
                'key': 'residue',
                'label': '单箱残次烟支量',
                'value': 0.49,
                'deviation': -12.43,
                'unit': '公斤/箱',
            },
        ]
    return {
        'slim_type': slim_type,
        'metrics': metrics,
    }


def get_home_dashboard(filters=None):
    filters = filters or {}
    slim_type = filters.get('slim_type', 'normal')
    notification_category = filters.get('notification_category', 'all')
    return {
        'datetime': datetime.now().strftime('%Y.%m.%d %H:%M:%S'),
        'production': get_production_summary(),
        'output': get_output_summary(),
        'quality': get_quality_summary(),
        'consumption': get_consumption_summary(slim_type),
        'notifications': get_notifications(notification_category),
    }
