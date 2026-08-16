import os
from flask import Flask
from flask_cors import CORS
from jinja2 import ChoiceLoader, FileSystemLoader

from config import Config


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)
    CORS(app)

    common_templates = os.path.join(app.root_path, 'common', 'templates')
    template_dirs = [common_templates]
    for module_name in ('home', 'production', 'output', 'quality', 'consumption'):
        template_dirs.append(
            os.path.join(app.root_path, 'modules', module_name, 'templates')
        )
    app.jinja_loader = ChoiceLoader([
        FileSystemLoader(path) for path in template_dirs
    ])

    from app.common.routes import common_bp
    from app.modules.home import home_api_bp, home_bp
    from app.modules.production import production_api_bp, production_bp
    from app.modules.output import output_api_bp, output_bp
    from app.modules.quality import quality_api_bp, quality_bp
    from app.modules.consumption import consumption_api_bp, consumption_bp

    app.register_blueprint(common_bp)
    app.register_blueprint(home_bp)
    app.register_blueprint(home_api_bp, url_prefix='/api')
    app.register_blueprint(production_bp)
    app.register_blueprint(production_api_bp, url_prefix='/api')
    app.register_blueprint(output_bp)
    app.register_blueprint(output_api_bp, url_prefix='/api')
    app.register_blueprint(quality_bp)
    app.register_blueprint(quality_api_bp, url_prefix='/api')
    app.register_blueprint(consumption_bp)
    app.register_blueprint(consumption_api_bp, url_prefix='/api')

    return app
