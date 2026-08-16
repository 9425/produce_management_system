import os

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
DATAV_DIR = os.path.abspath(os.path.join(BASE_DIR, '..', 'DataV-master'))


class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'production-management-dev-key')
    JSON_AS_ASCII = False
    DATAV_DIST_DIR = os.path.join(DATAV_DIR, 'dist')

    # Per-module data source: mock | real
    # Override with env, e.g. DATA_SOURCE_QUALITY=real
    # Fallback: DATA_SOURCE_DEFAULT (default mock)
    DATA_SOURCE_DEFAULT = os.environ.get('DATA_SOURCE_DEFAULT', 'mock')
    DATA_SOURCE_HOME = os.environ.get('DATA_SOURCE_HOME', '')
    DATA_SOURCE_PRODUCTION = os.environ.get('DATA_SOURCE_PRODUCTION', '')
    DATA_SOURCE_OUTPUT = os.environ.get('DATA_SOURCE_OUTPUT', '')
    DATA_SOURCE_QUALITY = os.environ.get('DATA_SOURCE_QUALITY', '')
    DATA_SOURCE_CONSUMPTION = os.environ.get('DATA_SOURCE_CONSUMPTION', '')
