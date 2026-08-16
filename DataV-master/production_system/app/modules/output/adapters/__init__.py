"""Load mock or real backend for `output` based on DATA_SOURCE_OUTPUT.
"""
from app.common.data_source import load_module_backend, module_data_source

backend = load_module_backend('output', 'app.modules.output.adapters')
DATA_SOURCE = module_data_source('output')
