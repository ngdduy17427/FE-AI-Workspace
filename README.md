# FE AI Workspace

Monorepo frontend đa ứng dụng, xây dựng trên **pnpm** + **Turborepo**.

## Cấu trúc

```
fe-ai-workspace/
├── apps/
│   ├── admin/       # @workspace/admin   — Giao diện quản trị
│   ├── demo1/       # @workspace/demo1   — App demo
│   ├── game/        # @workspace/game    — App game
│   └── monitor/     # @workspace/monitor — Dashboard giám sát
├── packages/
│   ├── assets/           # @workspace/assets          — Tài nguyên tĩnh dùng chung
│   ├── commons/          # @workspace/commons         — Hàm tiện ích dùng chung
│   ├── components/       # @workspace/components      — React component dùng chung
│   ├── eslint-config/    # @workspace/eslint-config   — Cấu hình ESLint
│   └── typescript-config/# @workspace/typescript-config — Cấu hình TypeScript
├── services/
│   ├── api/     # @service/api     — HTTP client (axios)
│   ├── modules/ # @service/modules — Business logic modules
│   └── stores/  # @service/stores  — MobX stores
└── backend/
    ├── core-api/ # @backend/core-api — API chính
    ├── media/    # @backend/media   — Media server
    ├── monitor/  # @backend/monitor — Monitor service
    ├── socket/   # @backend/socket  — Socket.IO server
    └── stream/   # @backend/stream  — Stream service
```

## Yêu cầu

- Node.js >= 20
- pnpm >= 9

## Cài đặt

```bash
pnpm install
```

## Phát triển

```bash
# Chạy tất cả apps
pnpm dev

# Chạy từng app riêng lẻ
pnpm admin
pnpm demo1
pnpm monitor
pnpm game
```

## Build

```bash
# Build tất cả
pnpm build

# Build từng app
pnpm admin:build
pnpm demo1:build
pnpm monitor:build
pnpm game:build
```

## Kiểm tra chất lượng

```bash
pnpm check-types   # TypeScript type-check
pnpm lint          # ESLint
pnpm format        # Prettier (sửa tự động)
pnpm format:check  # Prettier (chỉ kiểm tra)
```

## Bảo trì

```bash
pnpm clean       # Xóa build cache, node_modules, pnpm-lock.yaml
pnpm reinstall   # clean → pnpm install
```

## Turbo filter

```bash
# Chạy script cho một package cụ thể
pnpm --filter @workspace/admin <script>

# Chạy kèm tất cả dependencies
pnpm --filter @workspace/admin... <script>

# Chạy kèm tất cả dependents
pnpm --filter ...@workspace/components <script>

# Chạy cho tất cả apps
pnpm --filter "./apps/*" <script>
```

## Tech stack

| Mục | Công nghệ |
|---|---|
| Framework | Remix (React) |
| State | MobX + mobx-react-lite |
| Forms | react-hook-form + yup / zod |
| HTTP | axios |
| Realtime | socket.io-client |
| Build | Vite + Turborepo |
| Language | TypeScript |
| Lint/Format | ESLint + Prettier |
| Package manager | pnpm (catalog) |

## Quy tắc quan trọng

- Dùng `"pkg": "catalog:"` — không pin version thủ công trong từng package.
- State management: **MobX** — không dùng Redux hoặc Zustand.
- HTTP calls: **axios** — không dùng `fetch` trực tiếp ở app layer.
- Cache: không xóa `.turbo` thủ công — dùng `pnpm clean`.
