"""Public service facade for `output`.

Routes and other modules must import from here only.
Data comes from adapters/mock.py or adapters/real.py via DATA_SOURCE_* env.
"""
from app.modules.output.adapters import backend as _backend

get_brand_progress = _backend.get_brand_progress
get_machine_ranking = _backend.get_machine_ranking
get_schedule_table = _backend.get_schedule_table
get_output_dashboard_data = _backend.get_output_dashboard_data
get_home_summary = _backend.get_home_summary
