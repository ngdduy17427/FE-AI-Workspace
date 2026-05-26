# pnpm Catalog

Chỉ sửa version tại root `package.json > pnpm.catalog`.

## Danh sách Dependencies

| Package | Version | Ghi chú |
|---|---|---|
| `react` / `react-dom` | `19.1.0` | Cố định |
| `@types/react` / `@types/react-dom` | `^19.1.5` | |
| `mobx` | `^6.13.7` | State cốt lõi |
| `mobx-react` | `^9.2.0` | Dành cho class component |
| `mobx-react-lite` | `^4.1.0` | Dành cho functional — dùng ưu tiên |
| `mobx-persist-store` | `^1.1.4` | Persist → localStorage/sessionStorage |
| `react-hook-form` | `^7.55.0` | Quản lý form |
| `@hookform/resolvers` | `^5.0.1` | Adapter RHF ↔ yup/zod |
| `yup` | `^1.6.1` | Schema validation cho forms |
| `zod` | `^3.24.2` | Schema validation + type inference cho API |
| `axios` | `^1.9.0` | HTTP client |
| `socket.io-client` | `^4.8.1` | WebSocket → `@backend/socket` |
| `lodash` | `^4.17.21` | Tiện ích |
| `@types/lodash` | `^4.17.17` | |
| `moment` | `^2.30.1` | Ngày/giờ |
| `@remix-run/react` | `^2.17.1` | Remix runtime |
| `@remix-run/node` | `^2.17.1` | Remix Node adapter |
| `@remix-run/serve` | `^2.17.1` | Server production |
| `@remix-run/dev` | `^2.17.1` | Công cụ dev + Vite plugin |
| `isbot` | `^5.1.28` | Phát hiện bot cho SSR |
| `vite` | `^6.3.5` | Bundler |
| `@vitejs/plugin-react` | `^4.4.1` | |
| `typescript` | `^5.8.3` | |
| `eslint` | `^9.25.0` | |
| `typescript-eslint` | `^8.30.1` | |
| `globals` | `^16.0.0` | |
| `eslint-plugin-react-hooks` | `^5.2.0` | |
| `eslint-plugin-react-refresh` | `^0.4.19` | |
| `prettier` | `^3.5.3` | |
| `turbo` | `^2.5.3` | |
| `rimraf` | `^6.0.1` | |

## Thêm dependency

```bash
# Package dùng chung: thêm vào pnpm.catalog trong root package.json, dùng "catalog:" trong package con
# Package riêng:
pnpm --filter @workspace/admin add <pkg>
pnpm --filter @workspace/components add -D <pkg>
pnpm add -w -D <pkg>   # root devDep
```
