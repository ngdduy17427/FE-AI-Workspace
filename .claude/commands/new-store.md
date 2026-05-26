# Tạo MobX store mới trong `services/stores`. Input: $ARGUMENTS (tên, ví dụ "user" → UserStore)

1. Tạo `services/stores/src/<name>Store.ts`:

    ```typescript
    import { makeAutoObservable } from "mobx";

    class <Name>Store {
      constructor() {
        makeAutoObservable(this);
      }
    }

    export const <name>Store = new <Name>Store();
    ```

2. Export từ `services/stores/src/index.ts`.
3. Chạy `pnpm --filter @service/stores check-types`.
4. Chạy `pnpm graph:index` để cập nhật code-graph.json với store mới.
