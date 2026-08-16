"""Real data adapter for consumption — wire to own DB / HTTP middleware.

Env: DATA_SOURCE_CONSUMPTION=real
"""
from app.common.data_source import DataSourceNotConfigured


def get_consumption_dashboard_data(filters=None):
    raise DataSourceNotConfigured('consumption.real.get_consumption_dashboard_data')


def get_home_summary(filters=None):
    raise DataSourceNotConfigured('consumption.real.get_home_summary')
