"""Real data adapter for quality — wire to own DB / HTTP middleware.

Env: DATA_SOURCE_QUALITY=real
"""
from app.common.data_source import DataSourceNotConfigured


def get_quality_warnings(status='all'):
    raise DataSourceNotConfigured('quality.real.get_quality_warnings')


def get_quality_coefficient(view='overview'):
    raise DataSourceNotConfigured('quality.real.get_quality_coefficient')


def get_external_feedback(period='month'):
    raise DataSourceNotConfigured('quality.real.get_external_feedback')


def get_release_sampling(sample_type='daily', period='today'):
    raise DataSourceNotConfigured('quality.real.get_release_sampling')


def get_self_inspection(inspect_type='rolling', period='today'):
    raise DataSourceNotConfigured('quality.real.get_self_inspection')


def get_rework_situation(period='today'):
    raise DataSourceNotConfigured('quality.real.get_rework_situation')


def get_quality_dashboard_data(filters=None):
    raise DataSourceNotConfigured('quality.real.get_quality_dashboard_data')


def get_home_summary(filters=None):
    raise DataSourceNotConfigured('quality.real.get_home_summary')
