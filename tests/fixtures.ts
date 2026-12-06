import { spawn } from "node:child_process";
import { test as base } from "@e2e-dev/web";
import type { Designer } from "e2e-arrange";
import { withArrange } from "e2e-arrange";

// Designer backed by the signed-in Claude Code CLI: prompt in, text out.
const claudeDesigner: Designer = (prompt) =>
  new Promise((resolve, reject) => {
    const child = spawn("claude", ["-p", "--output-format", "text"], {
      stdio: ["pipe", "pipe", "inherit"],
    });
    let out = "";
    child.stdout.on("data", (chunk) => {
      out += chunk;
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve(out);
      else reject(new Error(`claude exited with code ${code}`));
    });
    child.stdin.end(prompt);
  });

export const test = withArrange(base, { designer: claudeDesigner });
