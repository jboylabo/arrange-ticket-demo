import { createTicket } from "@/lib/tickets";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid JSON body" }, { status: 400 });
  }

  const { requesterName, summary } = (body ?? {}) as {
    requesterName?: unknown;
    summary?: unknown;
  };

  if (
    typeof requesterName !== "string" ||
    requesterName.trim() === "" ||
    typeof summary !== "string" ||
    summary.trim() === ""
  ) {
    return Response.json(
      { error: "requesterName and summary are required" },
      { status: 400 },
    );
  }

  const ticket = await createTicket({
    requesterName: requesterName.trim(),
    summary: summary.trim(),
  });
  return Response.json(ticket, { status: 201 });
}
