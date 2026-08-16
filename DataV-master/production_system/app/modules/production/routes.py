from flask import Blueprint, jsonify, render_template, request

from app.modules.production.service import (
    get_dashboard_data,
    get_machines,
    get_notifications,
    get_warning_alerts,
)

production_bp = Blueprint(
    'production',
    __name__,
    template_folder='templates',
    static_folder='static',
    static_url_path='/static/modules/production',
)

production_api_bp = Blueprint('production_api', __name__)


@production_bp.route('/production-status')
def dashboard_page():
    return render_template(
        'production/dashboard.html',
        page_title='卷包车间生产状态',
        workshop_name='贵州中烟贵阳卷烟厂',
    )


@production_api_bp.route('/dashboard', methods=['GET'])
def dashboard_api():
    filters = {
        'area': request.args.get('area', '一区'),
        'machine': request.args.get('machine', '全部机台'),
        'brand': request.args.get('brand', '全部牌号'),
        'machine_status': request.args.get('machine_status', 'all'),
        'warning_status': request.args.get('warning_status', 'all'),
        'notification_category': request.args.get('notification_category', 'all'),
    }
    return jsonify({'code': 0, 'data': get_dashboard_data(filters)})


@production_api_bp.route('/warnings', methods=['GET'])
def warnings_api():
    status = request.args.get('status', 'all')
    return jsonify({'code': 0, 'data': get_warning_alerts(status)})


@production_api_bp.route('/notifications', methods=['GET'])
def notifications_api():
    category = request.args.get('category', 'all')
    return jsonify({'code': 0, 'data': get_notifications(category)})


@production_api_bp.route('/machines', methods=['GET'])
def machines_api():
    data = get_machines(
        area=request.args.get('area', '一区'),
        status=request.args.get('status', 'all'),
        machine=request.args.get('machine', '全部机台'),
        brand=request.args.get('brand', '全部牌号'),
    )
    return jsonify({'code': 0, 'data': data})
