"""Public service facade for `home`.

Routes and other modules must import from here only.
Data comes from adapters/mock.py or adapters/real.py via DATA_SOURCE_* env.
"""
from app.modules.home.adapters import backend as _backend

get_notifications = _backend.get_notifications
get_home_dashboard = _backend.get_home_dashboard
