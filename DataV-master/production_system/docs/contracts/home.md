# 契约：home / `GET /api/home-dashboard`

## 顶层 `data`

| 字段 | 类型 | 说明 |
|------|------|------|
| datetime | string | 展示用时间 |
| production | object | 见 production `get_home_summary` |
| output | object | 见 output `get_home_summary` |
| quality | object | 见 quality `get_home_summary` |
| consumption | object | 见 consumption `get_home_summary` |
| notifications | array | 通知列表 |

## notifications[]

| 字段 | 类型 |
|------|------|
| id | number |
| title | string |
| time | string |
| status | string |
| category | string | `quality` / `production` / `other` |
