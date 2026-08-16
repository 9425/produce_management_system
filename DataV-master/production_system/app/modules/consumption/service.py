"""Public service facade for `consumption`.

Routes and other modules must import from here only.
Data comes from adapters/mock.py or adapters/real.py via DATA_SOURCE_* env.
"""
from app.modules.consumption.adapters import backend as _backend

get_consumption_dashboard_data = _backend.get_consumption_dashboard_data
get_home_summary = _backend.get_home_summary
