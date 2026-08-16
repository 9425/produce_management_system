"""Real data adapter for output — wire to own DB / HTTP middleware.

Env: DATA_SOURCE_OUTPUT=real
"""
from app.common.data_source import DataSourceNotConfigured


def get_brand_progress(period='month'):
    raise DataSourceNotConfigured('output.real.get_brand_progress')


def get_machine_ranking(rank_by='model'):
    raise DataSourceNotConfigured('output.real.get_machine_ranking')


def get_schedule_table():
    raise DataSourceNotConfigured('output.real.get_schedule_table')


def get_output_dashboard_data(filters=None):
    raise DataSourceNotConfigured('output.real.get_output_dashboard_data')


def get_home_summary(filters=None):
    raise DataSourceNotConfigured('output.real.get_home_summary')
