# 契约：production

## `GET /api/dashboard` → `data`

| 字段 | 类型 |
|------|------|
| datetime | string |
| filters | object | areas/machines/brands |
| warnings | object | today_pending_count, items[] |
| notifications | array |
| machines | array |

## `get_home_summary` → home.production

| 字段 | 类型 |
|------|------|
| today_pending_count | number |
| equipment_total | number |
| status_counts | object | normal/warning/maintenance/offline |
| area_progress | array | {area, done, total} |
