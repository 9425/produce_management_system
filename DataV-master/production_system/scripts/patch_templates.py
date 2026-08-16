import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

modules = {
    'production': 'production',
    'output': 'output',
    'quality': 'quality',
    'consumption': 'consumption',
}

header_re = re.compile(r'<header class="page-header">.*?</header>', re.S)
bottom_re = re.compile(
    r'<!-- 底部导航 -->\s*<nav class="bottom-nav">.*?</nav>|\s*<nav class="bottom-nav">.*?</nav>',
    re.S,
)

for name, bp in modules.items():
    path = ROOT / f'app/modules/{name}/templates/dashboard.html'
    html = path.read_text(encoding='utf-8')

    html = re.sub(
        r"<link rel=\"stylesheet\" href=\"\{\{ url_for\('static', filename='css/production-status\.css'\) \}\}\">\n?",
        "<link rel=\"stylesheet\" href=\"{{ url_for('common.static', filename='css/common.css') }}\">\n",
        html,
    )
    html = re.sub(
        r"<link rel=\"stylesheet\" href=\"\{\{ url_for\('static', filename='css/[^']+'\) \}\}\">\n?",
        f"<link rel=\"stylesheet\" href=\"{{{{ url_for('{bp}.static', filename='css/dashboard.css') }}}}\">\n",
        html,
        count=1,
    )
    html = html.replace(
        "url_for('views.datav_assets', filename='datav.min.vue.js')",
        "url_for('common.datav_assets', filename='datav.min.vue.js')",
    )
    html = re.sub(
        r"url_for\('static', filename='images/logo-display\.png'\)",
        "url_for('common.static', filename='images/logo-display.png')",
        html,
    )
    html = re.sub(
        r"<script src=\"\{\{ url_for\('static', filename='js/[^']+'\) \}\}\"></script>\n?",
        f"<script src=\"{{{{ url_for('common.static', filename='js/common.js') }}}}\"></script>\n"
        f"  <script src=\"{{{{ url_for('{bp}.static', filename='js/dashboard.js') }}}}\"></script>\n",
        html,
    )

    html = header_re.sub("{% include 'partials/dashboard_header.html' %}", html, count=1)
    html = bottom_re.sub("{% include 'partials/bottom_nav.html' %}", html, count=1)

    path.write_text(html, encoding='utf-8')
    print('updated template', name)
