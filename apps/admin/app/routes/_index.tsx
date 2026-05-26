import type { MetaFunction } from "@remix-run/node";

export const meta: MetaFunction = () => [{ title: "Admin | FE AI Workspace" }];

export default function Index() {
  return (
    <main>
      <h1>Admin</h1>
    </main>
  );
}
