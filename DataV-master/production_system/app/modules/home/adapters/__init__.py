"""Load mock or real backend for `home` based on DATA_SOURCE_HOME.
"""
from app.common.data_source import load_module_backend, module_data_source

backend = load_module_backend('home', 'app.modules.home.adapters')
DATA_SOURCE = module_data_source('home')
