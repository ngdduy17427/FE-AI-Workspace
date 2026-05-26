# Giai đoạn 1 — PLAN

Mục tiêu: hiểu toàn bộ phạm vi ảnh hưởng trước khi chỉnh sửa bất kỳ file nào.

## Checklist

- [ ] Đọc `code-graph.json` tại thư mục gốc workspace
- [ ] Xác định các node bị ảnh hưởng trực tiếp (tìm theo `file` path hoặc `name` trong `nodes`)
- [ ] Truy vết **ra ngoài** các `imports` edges — ai đang dùng những gì bạn sẽ thay đổi?
- [ ] Truy vết `uses` / `extends` / `implements` edges — có dependency nào ở cấp type không?
- [ ] Liệt kê từng file cần **tạo**, **sửa**, hoặc **xóa**
- [ ] Với mỗi cross-package import định thêm: xác nhận không có cycle trong `edges` hiện tại
- [ ] Với mỗi export định xóa: xác nhận không có `imports` hoặc `uses` edges đến nó
- [ ] Viết các bước thực hiện theo thứ tự trước khi viết bất kỳ dòng code nào

## Đọc graph

```jsonc
// Tìm một symbol
nodes["packages/commons/src/types.ts::UserRole"]
// → { type: "symbol", kind: "Type", exported: true, loc: { start: 4, end: 4 } }

// Ai import nó?
edges.filter(e => e.to === "packages/commons/src/types.ts::UserRole" && e.kind === "imports")

// File này phụ thuộc vào gì?
edges.filter(e => e.from === "services/api/src/index.ts" && e.kind === "imports")

// Chuỗi kế thừa
edges.filter(e => e.from === "services/stores/src/userStore.ts::UserStore" && e.kind === "extends")
```

## Điều kiện chặn — không được chuyển sang EXECUTE nếu

- Danh sách file bị ảnh hưởng chưa đầy đủ
- Một cross-package import định thêm chưa có kết quả kiểm tra cycle
- Đang xóa một export vẫn còn incoming edges
