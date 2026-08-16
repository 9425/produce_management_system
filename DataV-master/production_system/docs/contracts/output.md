# 契约：output / `GET /api/output-dashboard`

## `data`

| 字段 | 类型 |
|------|------|
| datetime | string |
| filters | object |
| period | string |
| rank_by | string |
| kpi | object | month_plan/month_current/week_plan/week_current |
| brand_progress | array | {brand, percent} |
| machine_ranking | array |
| schedule | object |

## `get_home_summary` → home.output

| 字段 | 类型 |
|------|------|
| month_plan | number |
| month_current | number |
| unit | string |
| bars | array | {id, percent, abnormal} |
