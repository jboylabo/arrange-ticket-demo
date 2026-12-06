"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

export default function Home() {
  const router = useRouter();
  const [requesterName, setRequesterName] = useState("");
  const [summary, setSummary] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requesterName, summary }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error ?? `Request failed (${response.status})`);
      }
      const ticket = (await response.json()) as { id: string };
      setRequesterName("");
      setSummary("");
      setSubmitting(false);
      router.push(`/tickets/${ticket.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
      setSubmitting(false);
    }
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center p-8">
      <div className="w-full max-w-md">
        <h1 className="mb-6 text-2xl font-semibold">Ticket Desk</h1>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm font-medium">
            起票者名
            <input
              name="requesterName"
              type="text"
              required
              value={requesterName}
              onChange={(event) => setRequesterName(event.target.value)}
              className="rounded border border-zinc-300 px-3 py-2 dark:border-zinc-700"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            問い合わせ内容
            <textarea
              name="summary"
              required
              rows={4}
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              className="rounded border border-zinc-300 px-3 py-2 dark:border-zinc-700"
            />
          </label>
          {error ? (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={submitting}
            className="rounded bg-zinc-900 px-4 py-2 text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
          >
            {submitting ? "起票中..." : "起票する"}
          </button>
        </form>
      </div>
    </main>
  );
}
