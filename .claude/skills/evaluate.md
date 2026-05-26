# Giai đoạn 3 — EVALUATE

Mục tiêu: chứng minh thay đổi đúng và không để lại nợ kỹ thuật mới.

## Checklist

- [ ] `pnpm lint && pnpm check-types` — không lỗi, không cảnh báo
- [ ] `pnpm graph:dead` — output không chứa symbol nào được giới thiệu trong tác vụ này
- [ ] `pnpm graph:cycles` — output phải hiển thị "no cycles found" ở cả hai cấp
- [ ] Đọc lại tác vụ gốc — mục tiêu đã hoàn toàn đạt chưa?
- [ ] Nếu shared type bị thay đổi: xác nhận tất cả consumer vẫn compile được
- [ ] Nếu component được thêm vào `packages/components`: xác nhận đã export từ `index.ts`
- [ ] Nếu store được thêm: xác nhận đã export từ `services/stores/src/index.ts`

## Xử lý thất bại

| Thất bại | Hành động |
|---|---|
| Lỗi `check-types` | Sửa lỗi type, chạy lại `check-types`, tiếp tục EVALUATE |
| Lỗi `lint` | Sửa lint, chạy lại `lint`, tiếp tục EVALUATE |
| Export thừa mới trong `graph:dead` | Kết nối vào code hoặc xóa đi — không để export thừa |
| Cycle mới trong `graph:cycles` | Refactor để phá cycle trước khi đóng tác vụ |
| Mục tiêu chưa đạt | Quay lại EXECUTE với bước khắc phục |

## Ký duyệt — tất cả năm điều kiện phải đạt

1. `lint` sạch
2. `check-types` sạch
3. `graph:dead` — không có hồi quy
4. `graph:cycles` — không có hồi quy
5. Mục tiêu đã xác nhận đạt
