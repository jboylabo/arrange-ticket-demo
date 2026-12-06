import { getTicket } from "@/lib/tickets";

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/tickets/[id]">,
) {
  const { id } = await ctx.params;
  const ticket = await getTicket(id);
  if (!ticket) {
    return Response.json({ error: "ticket not found" }, { status: 404 });
  }
  return Response.json(ticket);
}
