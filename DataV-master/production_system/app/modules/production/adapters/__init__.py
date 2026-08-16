"""Load mock or real backend for `production` based on DATA_SOURCE_PRODUCTION.
"""
from app.common.data_source import load_module_backend, module_data_source

backend = load_module_backend('production', 'app.modules.production.adapters')
DATA_SOURCE = module_data_source('production')
