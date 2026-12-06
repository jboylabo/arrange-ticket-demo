import { expect, unique } from "e2e";
import { test } from "./fixtures";

test.describe("ticket desk", () => {
  test("shows the filed ticket on its detail page", async ({
    agent,
    app,
    browser,
    screen,
  }) => {
    const name = `Ada ${Date.now()}`;
    const summary = "The export button is missing";
    await app.open("/");
    await agent.arrange(
      "file a ticket as requester {name} with the summary {summary}",
      {
        params: { name: unique(name), summary },
      },
    );

    await expect(browser).toHaveURL(/\/tickets\/[\w-]+/);
    await expect(screen.getByText(/^TKT-\d+$/)).toBeVisible();
    await expect(screen.getByText(name)).toBeVisible();
    await expect(screen.getByText(summary)).toBeVisible();
  });

  test("returns to the filing form from the detail page", async ({
    agent,
    app,
    screen,
  }) => {
    await app.open("/");
    await agent.arrange(
      "file a ticket as requester {name} with the summary {summary}",
      {
        params: {
          name: unique(`Grace ${Date.now()}`),
          summary: "Password reset email never arrives",
        },
      },
    );

    await agent.act("follow the 起票フォームへ戻る link back to the form");

    await expect(screen.getByLabel("起票者名")).toBeVisible();
    await expect(screen.getByLabel("問い合わせ内容")).toBeVisible();
    await expect(screen.getByRole("button", "起票する")).toBeVisible();
  });
});
