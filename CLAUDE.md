# FE AI Workspace

> **BẮT BUỘC: Mọi tác vụ lập trình đều phải tuân theo PLAN → EXECUTE → EVALUATE trước khi viết bất kỳ dòng code nào. Xem `.claude/workflow.md`.**

pnpm + Turborepo monorepo. Dùng `pnpm`/`turbo` — không dùng npm/yarn.

## Cấu trúc

Bảng ánh xạ tên package → đường dẫn đầy đủ và đồ thị phụ thuộc: `.claude/structure.md`.

## Quy tắc

- **catalog**: Dùng `"pkg": "catalog:"` — không pin version thủ công. Bảng đầy đủ: `.claude/catalog.md`
- **State**: MobX (`mobx-react-lite` ưu tiên) — không Redux/Zustand
- **Forms**: `react-hook-form` + `@hookform/resolvers` + `yup`|`zod`
- **HTTP**: `axios` — không dùng `fetch` trực tiếp ở app layer
- **Realtime**: `socket.io-client` → `@backend/socket`
- **TS**: extend `@workspace/typescript-config/remix.json` (apps) hoặc `base.json` (packages)
- **Lint**: extend `@workspace/eslint-config/remix` (apps) hoặc `@workspace/eslint-config` (packages)
- **Cache**: không xóa `.turbo` thủ công — dùng `pnpm clean`

## Code Graph

`code-graph.json` tại thư mục gốc — đọc trước mọi tác vụ lập trình. Hướng dẫn tra cứu và bảo trì: `.claude/code-graph.md`.

## Slash Commands

Các lệnh tắt cho tác vụ phổ biến. Implement đầy đủ trong `.claude/commands/`.

| Lệnh | File | Mô tả |
|---|---|---|
| `/health-check` | `.claude/commands/health-check.md` | Chạy `check-types → lint → format:check → build` tuần tự, dừng nếu có lỗi |
| `/new-component <Name>` | `.claude/commands/new-component.md` | Tạo React component mới trong `packages/components` |
| `/new-store <name>` | `.claude/commands/new-store.md` | Tạo MobX store mới trong `services/stores` |
| `/add-package` | `.claude/commands/add-package.md` | Thêm dependency vào workspace (catalog hoặc package cụ thể) |

## Lệnh

```bash
# Dev / Build
pnpm dev                                              # tất cả apps
pnpm admin | demo1 | monitor | game                  # dev từng app
pnpm build
pnpm admin:build | demo1:build | monitor:build | game:build

# Kiểm tra chất lượng
pnpm lint && pnpm check-types
pnpm format | format:check

# Bảo trì
pnpm clean      # turbo clean + xóa node_modules + pnpm-lock.yaml
pnpm reinstall  # clean → pnpm install

# Filter
pnpm --filter @workspace/admin <script>
pnpm --filter @workspace/admin... <script>       # + dependencies
pnpm --filter ...@workspace/components <script>  # + dependents
pnpm --filter "./apps/*" <script>                # tất cả apps
```
