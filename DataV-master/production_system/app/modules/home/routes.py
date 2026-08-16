from flask import Blueprint, jsonify, render_template, request

from app.modules.home.service import get_home_dashboard

home_bp = Blueprint(
    'home',
    __name__,
    template_folder='templates',
    static_folder='static',
    static_url_path='/static/modules/home',
)

home_api_bp = Blueprint('home_api', __name__)


@home_bp.route('/')
def dashboard_page():
    return render_template(
        'home/dashboard.html',
        page_title='卷包车间生产管理驾驶舱',
        workshop_name='贵州中烟贵阳卷烟厂',
    )


@home_api_bp.route('/home-dashboard', methods=['GET'])
def home_dashboard_api():
    filters = {
        'slim_type': request.args.get('slim_type', 'normal'),
        'notification_category': request.args.get('notification_category', 'all'),
    }
    return jsonify({'code': 0, 'data': get_home_dashboard(filters)})
