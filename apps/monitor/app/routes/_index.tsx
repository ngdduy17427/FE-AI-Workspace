import type { MetaFunction } from "@remix-run/node";

export const meta: MetaFunction = () => [{ title: "Monitor | FE AI Workspace" }];

export default function Index() {
  return (
    <main>
      <h1>Monitor</h1>
    </main>
  );
}
