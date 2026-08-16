"""Public service facade for `production`.

Routes and other modules must import from here only.
Data comes from adapters/mock.py or adapters/real.py via DATA_SOURCE_* env.
"""
from app.modules.production.adapters import backend as _backend

get_warning_alerts = _backend.get_warning_alerts
get_notifications = _backend.get_notifications
get_machines = _backend.get_machines
get_dashboard_data = _backend.get_dashboard_data
get_home_summary = _backend.get_home_summary
