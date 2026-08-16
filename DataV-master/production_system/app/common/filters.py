"""Unified dimension tables for all dashboards.

Ownership: platform / common maintainers only.
Modules must import from here — do not redefine areas/machines/brands locally.
"""

BRANDS = [
    '黄果树（蓝佳品）',
    '黄果树（长征）',
    '遵义（软）',
    '贵烟（跨越）',
    '贵烟（硬黄精品）',
    '贵烟（硬高遵）',
    '贵烟（新贵）',
    '贵烟（红中支）',
    '贵烟（福）新版',
    '贵烟（硬小国酒香）',
]

MACHINE_COUNT = 36

AREAS = ['一区', '二区', '三区', '四区', '五区']
MACHINES = ['全部机台'] + [f'{i:02d}#' for i in range(1, MACHINE_COUNT + 1)]
BRAND_OPTIONS = ['全部牌号'] + BRANDS

# Alias kept for output-domain readability; same list as BRANDS.
OUTPUT_BRANDS = BRANDS


def get_filters():
    return {
        'areas': AREAS,
        'machines': MACHINES,
        'brands': BRAND_OPTIONS,
    }
