import type { MetaFunction } from "@remix-run/node";

export const meta: MetaFunction = () => [{ title: "Game | FE AI Workspace" }];

export default function Index() {
  return (
    <main>
      <h1>Game</h1>
    </main>
  );
}
