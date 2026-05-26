# Code Graph

`code-graph.json` tại thư mục gốc là bản đồ phụ thuộc ở cấp symbol. **Đọc trước khi bắt đầu bất kỳ tác vụ lập trình nào.**

## Tra cứu

| Tác vụ | Tra cứu |
|---|---|
| Tìm định nghĩa symbol | `nodes["filePath::symbolName"]` — kiểm tra `kind` + `loc` |
| Xem toàn bộ export của file | filter `nodes` where `node.file === "…"` and `node.exported === true` |
| Truy vết ai import một symbol | filter `edges` where `edge.to === "filePath::symbolName"` and `edge.kind === "imports"` |
| Truy vết kế thừa / thành phần | follow `edges` with `kind: "extends"`, `"implements"`, or `"uses"` |
| Kiểm tra dependency của file | filter `edges` where `edge.from === "filePath"` and `edge.kind === "imports"` |

## Bảo trì

Tái tạo bằng `pnpm graph:index` sau khi thêm/xóa file, export mới, hoặc di chuyển code.
