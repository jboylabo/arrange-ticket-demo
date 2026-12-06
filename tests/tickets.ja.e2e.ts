import { expect, unique } from "e2e";
import { test } from "./fixtures";

test.describe("チケットデスク", () => {
  test("起票したチケットが詳細画面に表示される", async ({
    agent,
    app,
    browser,
    screen,
  }) => {
    const name = `山田太郎 ${Date.now()}`;
    const summary = "ログイン画面でエラーが発生する";
    await app.open("/");
    await agent.arrange(
      "起票者名 {name}、問い合わせ内容 {summary} でチケットを起票する",
      {
        params: { name: unique(name), summary },
      },
    );

    await expect(browser).toHaveURL(/\/tickets\/[\w-]+/);
    await expect(screen.getByText(/^TKT-\d+$/)).toBeVisible();
    await expect(screen.getByText(name)).toBeVisible();
    await expect(screen.getByText(summary)).toBeVisible();
  });

  test("詳細画面から起票フォームへ戻れる", async ({ agent, app, screen }) => {
    await app.open("/");
    await agent.arrange(
      "起票者名 {name}、問い合わせ内容 {summary} でチケットを起票する",
      {
        params: {
          name: unique(`佐藤花子 ${Date.now()}`),
          summary: "パスワード再発行メールが届かない",
        },
      },
    );

    await agent.act("起票フォームへ戻るリンクをクリックする");

    await expect(screen.getByLabel("起票者名")).toBeVisible();
    await expect(screen.getByLabel("問い合わせ内容")).toBeVisible();
    await expect(screen.getByRole("button", "起票する")).toBeVisible();
  });
});
