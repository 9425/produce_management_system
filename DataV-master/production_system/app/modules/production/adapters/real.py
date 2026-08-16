"""Real data adapter for production — wire to own DB / HTTP middleware.

Env: DATA_SOURCE_PRODUCTION=real
"""
from app.common.data_source import DataSourceNotConfigured


def get_warning_alerts(status='all'):
    raise DataSourceNotConfigured('production.real.get_warning_alerts')


def get_notifications(category='all'):
    raise DataSourceNotConfigured('production.real.get_notifications')


def get_machines(area='一区', status='all', machine='全部机台', brand='全部牌号'):
    raise DataSourceNotConfigured('production.real.get_machines')


def get_dashboard_data(filters=None):
    raise DataSourceNotConfigured('production.real.get_dashboard_data')


def get_home_summary(filters=None):
    raise DataSourceNotConfigured('production.real.get_home_summary')
