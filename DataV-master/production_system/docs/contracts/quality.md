# 契约：quality / `GET /api/quality-dashboard`

## `data`

| 字段 | 类型 |
|------|------|
| datetime | string |
| filters | object |
| warnings | object | today_pending_count, items[] |
| coefficient | object | labels, values, reference |
| external_feedback | array/object |
| release_sampling | object |
| self_inspection | object |
| rework | object | total_sheets, ratios[] |

## `get_home_summary` → home.quality

| 字段 | 类型 |
|------|------|
| today_pending_count | number |
| top5 | array | {name, value} |
| bottom5 | array | {name, value} |
| entries | array | {key, label} |
