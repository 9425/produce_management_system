"""Public service facade for `quality`.

Routes and other modules must import from here only.
Data comes from adapters/mock.py or adapters/real.py via DATA_SOURCE_* env.
"""
from app.modules.quality.adapters import backend as _backend

get_quality_warnings = _backend.get_quality_warnings
get_quality_coefficient = _backend.get_quality_coefficient
get_external_feedback = _backend.get_external_feedback
get_release_sampling = _backend.get_release_sampling
get_self_inspection = _backend.get_self_inspection
get_rework_situation = _backend.get_rework_situation
get_quality_dashboard_data = _backend.get_quality_dashboard_data
get_home_summary = _backend.get_home_summary
