# 契约：consumption / `GET /api/consumption-dashboard`

## overview `data`

| 字段 | 类型 |
|------|------|
| view_mode | string | `overview` |
| slim_type | string |
| panels | array |
| center_targets | array |
| center_bubbles | array |

## `get_home_summary` → home.consumption

| 字段 | 类型 |
|------|------|
| slim_type | string |
| metrics | array | {key, label, value, deviation, unit} |
