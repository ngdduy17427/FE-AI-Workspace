# Giai đoạn 2 — EXECUTE

Mục tiêu: thực hiện đúng kế hoạch, giữ build luôn xanh ở mọi bước.

## Checklist

- [ ] Thực hiện các bước theo thứ tự — không bỏ qua, không đổi thứ tự
- [ ] Sau **mỗi lần sửa file**: `pnpm --filter <package> check-types`
- [ ] Sau **khi thêm hoặc xóa file**, hoặc **export symbol mới**: `pnpm graph:index`
- [ ] Nếu xuất hiện lỗi type: sửa **ngay** trước bước tiếp theo
- [ ] Bám sát phạm vi kế hoạch — không refactor, đổi tên, hoặc "tiện tay làm thêm" ngoài kế hoạch

## Bảng filter theo package

| Đường dẫn thay đổi | Filter |
|---|---|
| `apps/admin/src/**` | `pnpm --filter @workspace/admin check-types` |
| `packages/components/src/**` | `pnpm --filter @workspace/components check-types` |
| `packages/commons/src/**` | `pnpm --filter @workspace/commons check-types` |
| `services/stores/src/**` | `pnpm --filter @service/stores check-types` |
| `services/api/src/**` | `pnpm --filter @service/api check-types` |
| Nhiều package | `pnpm check-types` (toàn workspace) |

## Khi nào cần refresh graph

Chạy `pnpm graph:index` khi một trong các tình huống sau xảy ra giữa chừng:

- Tạo một file `.ts` / `.tsx` mới
- Thêm một `export` mới vào bất kỳ `index.ts` nào
- Xóa hoặc đổi tên một file
