from flask import Blueprint, jsonify, render_template, request

from app.modules.consumption.service import get_consumption_dashboard_data

consumption_bp = Blueprint(
    'consumption',
    __name__,
    template_folder='templates',
    static_folder='static',
    static_url_path='/static/modules/consumption',
)

consumption_api_bp = Blueprint('consumption_api', __name__)


@consumption_bp.route('/consumption-dashboard')
def dashboard_page():
    return render_template(
        'consumption/dashboard.html',
        page_title='卷包车间消耗看板',
        workshop_name='贵州中烟贵阳卷烟厂',
    )


@consumption_api_bp.route('/consumption-dashboard', methods=['GET'])
def dashboard_api():
    filters = {
        'area': request.args.get('area', '一区'),
        'machine': request.args.get('machine', '全部机台'),
        'brand': request.args.get('brand', '全部牌号'),
        'material_tab': request.args.get('material_tab', 'overview'),
        'slim_type': request.args.get('slim_type', 'normal'),
        'sort_by': request.args.get('sort_by', 'machine'),
        'product_type': request.args.get('product_type', 'all'),
        'month': request.args.get('month', '2026-07'),
        'daily_machine': request.args.get('daily_machine', '1#'),
    }
    return jsonify({'code': 0, 'data': get_consumption_dashboard_data(filters)})
