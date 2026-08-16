BRANDS = [
    '黄果树（蓝佳品）',
    '贵烟（跨越）',
    '遵义（软）',
    '黄果树（长征）',
]

MACHINE_COUNT = 36

AREAS = ['一区', '二区', '三区', '四区', '五区']
MACHINES = ['全部机台'] + [f'{i:02d}#' for i in range(1, MACHINE_COUNT + 1)]
BRAND_OPTIONS = ['全部牌号'] + BRANDS


def get_filters():
    return {
        'areas': AREAS,
        'machines': MACHINES,
        'brands': BRAND_OPTIONS,
    }
