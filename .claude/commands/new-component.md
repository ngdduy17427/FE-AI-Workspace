# Tạo React component mới trong `packages/components`. Input: $ARGUMENTS (tên PascalCase).

1. Tạo `packages/components/src/<Name>/<Name>.tsx` và `index.ts`.
2. Export từ `packages/components/src/index.ts`.
3. Chạy `pnpm --filter @workspace/components check-types`.
4. Chạy `pnpm graph:index` để cập nhật code-graph.json với symbol mới.
