"""Home mock adapter — notifications local; domain cards from each module service."""
from datetime import datetime


def get_notifications(category='all'):
    items = [
        {
            'id': 1,
            'title': '2026-05-21 成品取样结果已出，请相关班组确认抽检明细并闭环整改',
            'time': '2026-05-21 16:45',
            'status': '未读',
            'category': 'quality',
        },
        {
            'id': 2,
            'title': '截至 05-21 各机台质量系数汇总通报',
            'time': '2026-05-21 16:45',
            'status': '已阅',
            'category': 'quality',
        },
        {
            'id': 3,
            'title': '卷包车间夜班交接事项：重点关注 3#、7# 机台运行状态',
            'time': '2026-05-20 08:10',
            'status': '未读',
            'category': 'production',
        },
        {
            'id': 4,
            'title': 'A 班产量达成情况通报（日计划完成率）',
            'time': '2026-05-20 10:05',
            'status': '已阅',
            'category': 'production',
        },
        {
            'id': 5,
            'title': '2026 五一劳动节放假与值班安排通知',
            'time': '2026-05-01 09:00',
            'status': '已阅',
            'category': 'other',
        },
    ]
    if category != 'all':
        items = [item for item in items if item['category'] == category]
    return items


def get_home_dashboard(filters=None):
    """Aggregate home payload from each domain's get_home_summary (respects per-module DATA_SOURCE_*)."""
    filters = filters or {}
    slim_type = filters.get('slim_type', 'normal')
    notification_category = filters.get('notification_category', 'all')

    # Import via public facades so mock/real switching stays consistent.
    from app.modules.production.service import get_home_summary as production_summary
    from app.modules.output.service import get_home_summary as output_summary
    from app.modules.quality.service import get_home_summary as quality_summary
    from app.modules.consumption.service import get_home_summary as consumption_summary

    return {
        'datetime': datetime.now().strftime('%Y.%m.%d %H:%M:%S'),
        'production': production_summary(filters),
        'output': output_summary(filters),
        'quality': quality_summary(filters),
        'consumption': consumption_summary({'slim_type': slim_type}),
        'notifications': get_notifications(notification_category),
    }
