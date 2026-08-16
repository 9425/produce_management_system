"""Load mock or real backend for `consumption` based on DATA_SOURCE_CONSUMPTION.
"""
from app.common.data_source import load_module_backend, module_data_source

backend = load_module_backend('consumption', 'app.modules.consumption.adapters')
DATA_SOURCE = module_data_source('consumption')
