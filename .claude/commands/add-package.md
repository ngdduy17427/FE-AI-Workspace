# Thêm dependency vào workspace. Input: $ARGUMENTS.

Hỏi: tên package, target package, dep/devDep, dùng chung hay riêng?

- Dùng chung: thêm vào `pnpm.catalog` (root package.json) → dùng `"catalog:"` trong package con
- Riêng: `pnpm --filter <pkg> add <dep>`

Sau cùng chạy `pnpm install`.
