from flask import Blueprint, jsonify, render_template, request

from app.modules.quality.service import get_quality_dashboard_data

quality_bp = Blueprint(
    'quality',
    __name__,
    template_folder='templates',
    static_folder='static',
    static_url_path='/static/modules/quality',
)

quality_api_bp = Blueprint('quality_api', __name__)


@quality_bp.route('/quality-dashboard')
def dashboard_page():
    return render_template(
        'quality/dashboard.html',
        page_title='卷包车间质量看板',
        workshop_name='贵州中烟贵阳卷烟厂',
    )


@quality_api_bp.route('/quality-dashboard', methods=['GET'])
def dashboard_api():
    filters = {
        'area': request.args.get('area', '一区'),
        'machine': request.args.get('machine', '全部机台'),
        'brand': request.args.get('brand', '全部牌号'),
        'warning_status': request.args.get('warning_status', 'all'),
        'coefficient_view': request.args.get('coefficient_view', 'overview'),
        'feedback_period': request.args.get('feedback_period', 'month'),
        'sample_type': request.args.get('sample_type', 'daily'),
        'sample_period': request.args.get('sample_period', 'today'),
        'inspect_type': request.args.get('inspect_type', 'rolling'),
        'inspect_period': request.args.get('inspect_period', 'today'),
        'rework_period': request.args.get('rework_period', 'today'),
    }
    return jsonify({'code': 0, 'data': get_quality_dashboard_data(filters)})
