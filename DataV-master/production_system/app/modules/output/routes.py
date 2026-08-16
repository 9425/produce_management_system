from flask import Blueprint, jsonify, render_template, request

from app.modules.output.service import get_output_dashboard_data

output_bp = Blueprint(
    'output',
    __name__,
    template_folder='templates',
    static_folder='static',
    static_url_path='/static/modules/output',
)

output_api_bp = Blueprint('output_api', __name__)


@output_bp.route('/output-dashboard')
def dashboard_page():
    return render_template(
        'output/dashboard.html',
        page_title='卷包车间产量看板',
        workshop_name='贵州中烟贵阳卷烟厂',
    )


@output_api_bp.route('/output-dashboard', methods=['GET'])
def dashboard_api():
    filters = {
        'area': request.args.get('area', '一区'),
        'machine': request.args.get('machine', '全部机台'),
        'brand': request.args.get('brand', '全部牌号'),
        'progress_period': request.args.get('progress_period', 'month'),
        'rank_by': request.args.get('rank_by', 'model'),
    }
    return jsonify({'code': 0, 'data': get_output_dashboard_data(filters)})
