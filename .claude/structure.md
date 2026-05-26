# Cấu trúc Monorepo

## Tên Package

| Đường dẫn | Tên package |
|---|---|
| `apps/admin` | `@workspace/admin` |
| `apps/demo1` | `@workspace/demo1` |
| `apps/game` | `@workspace/game` |
| `apps/monitor` | `@workspace/monitor` |
| `packages/assets` | `@workspace/assets` |
| `packages/commons` | `@workspace/commons` |
| `packages/components` | `@workspace/components` |
| `packages/eslint-config` | `@workspace/eslint-config` |
| `packages/typescript-config` | `@workspace/typescript-config` |
| `services/api` | `@service/api` |
| `services/modules` | `@service/modules` |
| `services/stores` | `@service/stores` |
| `backend/core-api` | `@backend/core-api` |
| `backend/media` | `@backend/media` |
| `backend/monitor` | `@backend/monitor` |
| `backend/socket` | `@backend/socket` |
| `backend/stream` | `@backend/stream` |

## Đồ thị phụ thuộc

```
apps/*
  ├── @workspace/{components,commons,assets}
  ├── @service/{stores,api}

@service/stores → @workspace/commons
@service/api    → @workspace/commons
@workspace/components → @workspace/{assets,commons}
```
