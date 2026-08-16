from flask import Blueprint, current_app, send_from_directory

from app.common.filters import get_filters

common_bp = Blueprint(
    'common',
    __name__,
    template_folder='templates',
    static_folder='static',
    static_url_path='/static/common',
)


@common_bp.route('/datav/<path:filename>')
def datav_assets(filename):
    dist_dir = current_app.config['DATAV_DIST_DIR']
    return send_from_directory(dist_dir, filename)


@common_bp.route('/api/filters', methods=['GET'])
def filters_api():
    from flask import jsonify

    return jsonify({'code': 0, 'data': get_filters()})
