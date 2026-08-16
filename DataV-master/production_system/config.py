import os

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
DATAV_DIR = os.path.abspath(os.path.join(BASE_DIR, '..', 'DataV-master'))


class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'production-management-dev-key')
    JSON_AS_ASCII = False
    DATAV_DIST_DIR = os.path.join(DATAV_DIR, 'dist')
