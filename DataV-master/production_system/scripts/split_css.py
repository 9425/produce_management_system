from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
css_path = ROOT / 'app/static/css/production-status.css'
css = css_path.read_text(encoding='utf-8').splitlines(keepends=True)

common = css[0:150] + css[172:234] + css[742:]
prod = css[150:172] + css[234:742]

(ROOT / 'app/common/static/css').mkdir(parents=True, exist_ok=True)
(ROOT / 'app/modules/production/static/css').mkdir(parents=True, exist_ok=True)

(ROOT / 'app/common/static/css/common.css').write_text(''.join(common), encoding='utf-8')
(ROOT / 'app/modules/production/static/css/dashboard.css').write_text(''.join(prod), encoding='utf-8')

print('common.css lines:', len(common))
print('production dashboard.css lines:', len(prod))
