from datetime import datetime, timedelta

from app.common.filters import OUTPUT_BRANDS, get_filters

PROGRESS_PERCENTS_MONTH = [85, 75, 65, 55, 45, 35, 25]
PROGRESS_PERCENTS_WEEK = [72, 68, 58, 48, 38, 28, 18]

WEEKDAY_NAMES = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日']


def _build_schedule_dates():
    base = datetime(2026, 5, 1)
    dates = []
    for i in range(7):
        day = base + timedelta(days=i)
        dates.append({
            'date': day.strftime('%m月%d日'),
            'weekday': WEEKDAY_NAMES[day.weekday()],
        })
    return dates


SCHEDULE_DATES = _build_schedule_dates()

MACHINE_MODELS = ['ZJ17-ZB45', 'ZJ119-ZB416', 'ZJ17-ZB45B']


def _daily_cells():
    return [
        {'plan': 450.00, 'actual': 483.20},
        {'plan': 450.00, 'actual': 483.20},
        {'plan': 450.00, 'actual': 483.20},
        {'plan': 450.00, 'actual': 483.20},
        {'plan': 450.00, 'actual': 483.20},
        {'plan': 450.00, 'actual': 483.20},
        {'plan': 450.00, 'actual': 483.20},
    ]


def get_brand_progress(period='month'):
    base = PROGRESS_PERCENTS_MONTH if period == 'month' else PROGRESS_PERCENTS_WEEK
    return [
        {'brand': brand, 'percent': base[i % len(base)]}
        for i, brand in enumerate(OUTPUT_BRANDS)
    ]


def get_machine_ranking(rank_by='model'):
    sample_outputs = [106.4, 105.8, 104.2, 103.6, 102.0, 101.4, 100.8, 99.2]
    items = []
    for i in range(1, 9):
        machine_no = 20 + i
        model = MACHINE_MODELS[(i - 1) % len(MACHINE_MODELS)]
        brand = OUTPUT_BRANDS[(i - 1) % len(OUTPUT_BRANDS)]
        items.append({
            'rank': i,
            'machine': f'{machine_no}# ({model})',
            'brand': brand,
            'output': sample_outputs[i - 1],
            'rank_by': rank_by,
        })
    return items


def get_schedule_table():
    rows = []
    for i, brand in enumerate(OUTPUT_BRANDS):
        deviation = -30.5 if i % 2 == 0 else 12.3
        rows.append({
            'brand': brand,
            'month_plan': 3820,
            'current_output': 3820,
            'daily': _daily_cells(),
            'deviation': deviation,
            'estimated_end': '05-08 白班' if i % 2 == 0 else '05-09 夜班',
        })

    return {
        'update_time': datetime.now().strftime('%Y年%m月%d日 %H:%M'),
        'dates': _build_schedule_dates(),
        'rows': rows,
        'totals': {
            'month_plan': 3820 * len(OUTPUT_BRANDS),
            'current_output': 3820 * len(OUTPUT_BRANDS),
            'daily': _daily_cells(),
            'deviation': -30.5,
            'estimated_end': '-',
        },
    }


def get_output_dashboard_data(filters=None):
    filters = filters or {}
    period = filters.get('progress_period', 'month')
    rank_by = filters.get('rank_by', 'model')

    return {
        'datetime': datetime.now().strftime('%Y.%m.%d %H:%M:%S'),
        'filters': get_filters(),
        'kpi': {
            'month_plan': 3820,
            'month_current': 3820,
            'week_plan': 3820,
            'week_current': 3820,
        },
        'brand_progress': get_brand_progress(period),
        'machine_ranking': get_machine_ranking(rank_by),
        'schedule': get_schedule_table(),
    }


def get_home_summary(filters=None):
    """Home-page output card — derived from output dashboard KPI/progress."""
    data = get_output_dashboard_data(filters or {'period': 'month', 'rank_by': 'model'})
    kpi = data.get('kpi') or {}
    progress = data.get('brand_progress') or []
    bars = []
    for i, item in enumerate(progress[:12]):
        bars.append({
            'id': f'{i + 1:02d}',
            'percent': int(item.get('percent') or 0),
            'abnormal': i == 5,
        })
    while len(bars) < 12:
        bars.append({'id': f'{len(bars) + 1:02d}', 'percent': 0, 'abnormal': False})
    return {
        'month_plan': kpi.get('month_plan', 0),
        'month_current': kpi.get('month_current', 0),
        'unit': '箱',
        'bars': bars,
    }
