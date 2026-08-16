"""Real data adapter for home — wire to HTTP/DB here.

Env: DATA_SOURCE_HOME=real
"""
from app.common.data_source import DataSourceNotConfigured


def get_notifications(category='all'):
    raise DataSourceNotConfigured(
        'home.real.get_notifications: configure HTTP/DB client for notifications'
    )


def get_home_dashboard(filters=None):
    """Prefer aggregating domain get_home_summary even in real mode.

    Override only if home has its own BFF. Default: reuse mock aggregation path
    by importing domain facades (each may be mock or real independently).
    """
    from app.modules.home.adapters import mock as home_mock
    return home_mock.get_home_dashboard(filters)
