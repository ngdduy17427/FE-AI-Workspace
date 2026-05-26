import type { MetaFunction } from "@remix-run/node";

export const meta: MetaFunction = () => [{ title: "Demo1 | FE AI Workspace" }];

export default function Index() {
  return (
    <main>
      <h1>Demo1</h1>
    </main>
  );
}
