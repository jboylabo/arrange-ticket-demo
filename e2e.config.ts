import { claudeCode } from "@e2e-dev/acp";
import { web } from "@e2e-dev/web";
import type { E2EConfig } from "e2e";

// e2e reads CI the same way: unset, '', '0', and 'false' mean a local run.
const ci = !["", "0", "false"].includes(
  process.env.CI?.trim().toLowerCase() ?? "",
);

export default {
  targets: [
    {
      engine: web(),
      app: {
        url: "http://localhost:3000",
        // Next.js: the dev server here, or one you already started on that port.
        // CI serves the production build: run `pnpm run build` before `e2e run`.
        command: ci
          ? { executable: "pnpm", args: ["run", "start"] }
          : { executable: "pnpm", args: ["run", "dev"], reuseExisting: true },
      },
    },
  ],
  agents: {
    default: {
      executor: claudeCode(),
      context:
        "The app is a small ticket filing desk (Ticket Desk). The form at / has fields 起票者名 (requester name) and 問い合わせ内容 (inquiry summary) and a 起票する submit button. Submitting navigates to /tickets/<id>, a detail page that shows チケット番号 (ticket code like TKT-101), 起票者名, and 問い合わせ内容.",
    },
  },
} satisfies E2EConfig;
