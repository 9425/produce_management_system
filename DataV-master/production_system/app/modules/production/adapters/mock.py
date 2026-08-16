from datetime import datetime
import random

from app.common.filters import BRANDS, get_filters


def _machine_status(index):
    if index % 4 == 3:
        return 'stopped'
    if index % 5 == 0:
        return 'maintenance'
    return 'running'


def get_warning_alerts(status='all'):
    alerts = [
        {'id': 1, 'machine': '12#', 'content': '自互检烟支圆周异常-偏大12支', 'status': 'pending'},
        {'id': 2, 'machine': '08#', 'content': '包装机封口温度偏高', 'status': 'pending'},
        {'id': 3, 'machine': '03#', 'content': '卷烟机搓板磨损预警', 'status': 'processed'},
        {'id': 4, 'machine': '15#', 'content': '辅料输送带速度异常', 'status': 'pending'},
        {'id': 5, 'machine': '06#', 'content': '烟支重量偏差超限', 'status': 'processed'},
        {'id': 6, 'machine': '01#', 'content': '压缩空气压力偏低', 'status': 'pending'},
        {'id': 7, 'machine': '10#', 'content': '小包透明纸张力异常', 'status': 'pending'},
        {'id': 8, 'machine': '14#', 'content': '条包热缩膜温度波动', 'status': 'processed'},
    ]

    if status == 'pending':
        alerts = [item for item in alerts if item['status'] == 'pending']
    elif status == 'processed':
        alerts = [item for item in alerts if item['status'] == 'processed']

    pending_count = sum(1 for item in alerts if item['status'] == 'pending') if status != 'processed' else 36
    if status == 'all':
        pending_count = 36

    return {
        'today_pending_count': pending_count,
        'items': alerts,
    }


def get_notifications(category='all'):
    items = [
        {'id': 1, 'title': '2026-05-21成品取样结果', 'time': '2026-05-21 16:45', 'status': '已阅', 'category': 'quality'},
        {'id': 2, 'title': '卷包车间夜班交接事项', 'time': '2026-05-21 08:10', 'status': '已阅', 'category': 'production'},
        {'id': 3, 'title': '设备保养计划更新通知', 'time': '2026-05-20 17:30', 'status': '已阅', 'category': 'other'},
        {'id': 4, 'title': '质量抽检合格率周报', 'time': '2026-05-20 14:20', 'status': '已阅', 'category': 'quality'},
        {'id': 5, 'title': 'A班产量达成情况通报', 'time': '2026-05-20 10:05', 'status': '已阅', 'category': 'production'},
        {'id': 6, 'title': '消防演练安排通知', 'time': '2026-05-19 15:00', 'status': '已阅', 'category': 'other'},
    ]

    if category != 'all':
        items = [item for item in items if item['category'] == category]

    return items


def get_machines(area='一区', status='all', machine='全部机台', brand='全部牌号'):
    machines = []
    for i in range(1, 37):
        machine_id = f'{i:02d}#'
        machine_status = _machine_status(i)
        machine_brand = BRANDS[(i - 1) % len(BRANDS)]

        if machine != '全部机台' and machine != machine_id:
            continue
        if brand != '全部牌号' and brand != machine_brand:
            continue
        if status != 'all' and machine_status != status:
            continue

        pending_warnings = random.randint(0, 5) if machine_status == 'running' else 0
        machines.append({
            'id': machine_id,
            'brand': machine_brand,
            'status': machine_status,
            'rolling_output': 350000 + i * 1200,
            'packing_output': 12430 + i * 35,
            'today_output': round(56.4 + i * 0.3, 1),
            'pending_warnings': pending_warnings,
            'area': area,
        })

    return machines


def get_dashboard_data(filters=None):
    filters = filters or {}
    return {
        'datetime': datetime.now().strftime('%Y.%m.%d %H:%M:%S'),
        'filters': get_filters(),
        'warnings': get_warning_alerts(filters.get('warning_status', 'all')),
        'notifications': get_notifications(filters.get('notification_category', 'all')),
        'machines': get_machines(
            area=filters.get('area', '一区'),
            status=filters.get('machine_status', 'all'),
            machine=filters.get('machine', '全部机台'),
            brand=filters.get('brand', '全部牌号'),
        ),
    }


def get_home_summary(filters=None):
    """Home-page production card — keep in sync with dashboard aggregates."""
    filters = filters or {}
    machines = get_machines(
        area=filters.get('area', '一区'),
        status='all',
        machine=filters.get('machine', '全部机台'),
        brand=filters.get('brand', '全部牌号'),
    )
    status_counts = {'normal': 0, 'warning': 0, 'maintenance': 0, 'offline': 0}
    for item in machines:
        key = item.get('status')
        if key in status_counts:
            status_counts[key] += 1
    return {
        'today_pending_count': get_warning_alerts('pending').get('today_pending_count', 0),
        'equipment_total': len(machines) or 36,
        'status_counts': status_counts,
        'area_progress': [
            {'area': '一区', 'done': 8, 'total': 13},
            {'area': '二区', 'done': 11, 'total': 13},
            {'area': '三区', 'done': 5, 'total': 13},
            {'area': '四区', 'done': 13, 'total': 13},
            {'area': '五区', 'done': 3, 'total': 13},
        ],
    }
