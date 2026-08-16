from app import create_app

app = create_app()
client = app.test_client()

checks = [
    ('/production-status', 'main-content'),
    ('/output-dashboard', 'output-main'),
    ('/quality-dashboard', 'quality-main'),
    ('/consumption-dashboard', 'consumption-main'),
]

for path, marker in checks:
    resp = client.get(path)
    body = resp.get_data(as_text=True)
    ok = marker in body and 'onNavClick' in body and 'bottom-nav' in body
    print(f'{path}: {resp.status_code} marker={marker!r} ok={ok}')
