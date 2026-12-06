import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getTicket } from "@/lib/tickets";

async function TicketDetail({
  params,
}: {
  params: PageProps<"/tickets/[id]">["params"];
}) {
  const { id } = await params;
  await connection();
  const ticket = await getTicket(id);

  if (!ticket) {
    return (
      <div className="w-full max-w-md">
        <h1 className="mb-6 text-2xl font-semibold">チケット詳細</h1>
        <p role="alert">チケットが見つかりません</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md">
      <h1 className="mb-6 text-2xl font-semibold">チケット詳細</h1>
      <dl className="flex flex-col gap-3">
        <div>
          <dt className="text-sm font-medium text-zinc-500">チケット番号</dt>
          <dd>{ticket.ticketCode}</dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-zinc-500">起票者名</dt>
          <dd>{ticket.requesterName}</dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-zinc-500">問い合わせ内容</dt>
          <dd className="whitespace-pre-wrap">{ticket.summary}</dd>
        </div>
      </dl>
    </div>
  );
}

export default function TicketPage({ params }: PageProps<"/tickets/[id]">) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center p-8">
      <Suspense fallback={<p>読み込み中...</p>}>
        <TicketDetail params={params} />
      </Suspense>
      <Link
        href="/"
        className="mt-6 text-sm text-zinc-600 underline dark:text-zinc-400"
      >
        起票フォームへ戻る
      </Link>
    </main>
  );
}
