"""Per-module mock/real data-source switching.

Env:
  DATA_SOURCE_<MODULE>=mock|real   e.g. DATA_SOURCE_QUALITY=real
  DATA_SOURCE_DEFAULT=mock         fallback when module-specific unset
"""
from __future__ import annotations

import importlib
import os
from types import ModuleType


class DataSourceNotConfigured(RuntimeError):
    """Raised by real adapters until HTTP/DB wiring is implemented."""


def module_data_source(module_key: str) -> str:
    key = (module_key or '').strip().upper().replace('-', '_')
    specific = os.environ.get('DATA_SOURCE_' + key, '').strip().lower()
    if specific in ('mock', 'real'):
        return specific
    default = os.environ.get('DATA_SOURCE_DEFAULT', 'mock').strip().lower()
    return default if default in ('mock', 'real') else 'mock'


def load_module_backend(module_key: str, package: str) -> ModuleType:
    """Load ``{package}.mock`` or ``{package}.real`` based on env."""
    mode = module_data_source(module_key)
    target = package + ('.real' if mode == 'real' else '.mock')
    return importlib.import_module(target)
