# 模块数据接入协作说明

> 目标：多人并行接各自库 / HTTP 中间服务时，改 A 模块不影响 B 模块。

## 目录边界

| 路径 | 谁可改 | 说明 |
|------|--------|------|
| `app/modules/<模块>/adapters/real.py` | 该模块负责人 | 接真数主战场 |
| `app/modules/<模块>/adapters/mock.py` | 该模块负责人 | 本地假数据 |
| `app/modules/<模块>/service.py` | 一般不改 | 对外门面，只做转发 |
| `app/modules/<模块>/routes.py` / `static` / `templates` | 该模块负责人 | UI/路由 |
| `app/common/**` | 平台负责人 | 壳层、维表、动效 |
| `docs/contracts/**` | 模块 + 平台 | 字段契约，改前先同步 |

## 按模块灰度开关

环境变量（优先级：模块专用 > 默认）：

```bash
export DATA_SOURCE_DEFAULT=mock

# 仅质量切真数，其余仍 mock
export DATA_SOURCE_QUALITY=real

# 可选
export DATA_SOURCE_HOME=mock
export DATA_SOURCE_PRODUCTION=mock
export DATA_SOURCE_OUTPUT=mock
export DATA_SOURCE_CONSUMPTION=mock
```

加载逻辑见 `app/common/data_source.py`。

## 接入步骤（单模块）

1. 阅读 `docs/contracts/<模块>.md`，保持返回字段名与类型不变。
2. 在 `adapters/real.py` 实现与 mock **同名**函数。
3. 本地设 `DATA_SOURCE_<MODULE>=real` 验证本模块页面。
4. 首页会通过各域 `get_home_summary()` 聚合；实现 real 时务必实现该方法，保证首页数字一致。
5. 不要在本模块内复制 `AREAS` / `MACHINES` / `BRANDS`，统一从 `app.common.filters` 导入。

## 首页一致性

`home` 的 `get_home_dashboard` **不再自维护四域业务数**，改为调用：

- `production.service.get_home_summary`
- `output.service.get_home_summary`
- `quality.service.get_home_summary`
- `consumption.service.get_home_summary`

因此某域切到 real 后，首页对应卡片会跟着走该域数据源。

## 禁止事项

- 禁止跨模块 `import` 对方 `adapters` / 内部私有函数（可经对方 `service` 门面）。
- 禁止改契约字段名而不更新 `docs/contracts`。
- 禁止在业务模块内另起一套区域/机台/牌号维表。
