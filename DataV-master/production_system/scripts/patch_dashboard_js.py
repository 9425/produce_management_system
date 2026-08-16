import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MODULES = ['production', 'output', 'quality', 'consumption']


def patch_file(path: Path):
    text = path.read_text(encoding='utf-8')
    if 'mixins: [DashboardCommonMixin]' in text:
        return False

    text = re.sub(
        r"  data: function \(\) \{\n    return \{\n      currentTime: '',\n      filters: \{\n        area: '一区',\n        machine: '全部机台',\n        brand: '全部牌号',\n      \},\n      filterOptions: \{\n        areas: \[\],\n        machines: \[\],\n        brands: \[\],\n      \},\n",
        "  mixins: [DashboardCommonMixin],\n  data: function () {\n    return {\n",
        text,
        count=1,
    )

    text = re.sub(
        r"      timer: null,\n",
        "",
        text,
        count=1,
    )

    text = re.sub(
        r"    bottomNavItems: function \(\) \{\n      return \[\n        \{ key: 'production', label: '生产状态', icon: '▣' \},\n        \{ key: 'output', label: '产量看板', icon: '◎' \},\n        \{ key: 'quality', label: '质量看板', icon: '◈' \},\n        \{ key: 'consumption', label: '消耗看板', icon: '↻' \},\n      \]\n    \},\n",
        "",
        text,
        count=1,
    )

    text = re.sub(
        r"  mounted: function \(\) \{\n    var self = this\n    this\.updateClock\(\)\n    this\.timer = setInterval\(this\.updateClock, 1000\)\n",
        "  mounted: function () {\n    var self = this\n    this.initDashboardShell()\n",
        text,
        count=1,
    )

    text = re.sub(
        r"    this\.\$nextTick\(function \(\) \{\n      self\.fixScreenLayout\(\)\n      setTimeout\(function \(\) \{ self\.fixScreenLayout\(\) \}, 200\)\n      setTimeout\(function \(\) \{ self\.fixScreenLayout\(\) \}, 600\)\n    \}\)\n    this\._resizeHandler = function \(\) \{ self\.fixScreenLayout\(\) \}\n    window\.addEventListener\('resize', this\._resizeHandler\)\n",
        "",
        text,
        count=1,
    )

    text = re.sub(
        r"  beforeDestroy: function \(\) \{\n    if \(this\.timer\) clearInterval\(this\.timer\)\n    if \(this\._resizeHandler\) \{\n      window\.removeEventListener\('resize', this\._resizeHandler\)\n    \}\n  \},\n",
        "",
        text,
        count=1,
    )

    text = re.sub(
        r"    fixScreenLayout: function \(\) \{[\s\S]*?    \},\n    updateClock: function \(\) \{[\s\S]*?    \},\n",
        "",
        text,
        count=1,
    )

    text = re.sub(
        r"    onNavClick: function \(key\) \{[\s\S]*?    \},\n",
        "",
        text,
        count=1,
    )

    path.write_text(text, encoding='utf-8')
    return True


for name in MODULES:
    js_path = ROOT / f'app/modules/{name}/static/js/dashboard.js'
    if patch_file(js_path):
        print('patched js', name)
    else:
        print('skipped js', name)
