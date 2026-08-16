"""Load mock or real backend for `quality` based on DATA_SOURCE_QUALITY.
"""
from app.common.data_source import load_module_backend, module_data_source

backend = load_module_backend('quality', 'app.modules.quality.adapters')
DATA_SOURCE = module_data_source('quality')
