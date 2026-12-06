import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type Ticket = {
  id: string;
  ticketCode: string;
  requesterName: string;
  summary: string;
};

type Store = {
  nextNumber: number;
  tickets: Ticket[];
};

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "tickets.json");
const FIRST_TICKET_NUMBER = 101;

let queue: Promise<void> = Promise.resolve();

async function readStore(): Promise<Store> {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    return JSON.parse(raw) as Store;
  } catch {
    return { nextNumber: FIRST_TICKET_NUMBER, tickets: [] };
  }
}

async function writeStore(store: Store): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, `${JSON.stringify(store, null, 2)}\n`, "utf8");
}

export async function createTicket(input: {
  requesterName: string;
  summary: string;
}): Promise<Ticket> {
  let created: Ticket | undefined;
  const run = queue.then(async () => {
    const store = await readStore();
    created = {
      id: randomUUID(),
      ticketCode: `TKT-${store.nextNumber}`,
      requesterName: input.requesterName,
      summary: input.summary,
    };
    store.nextNumber += 1;
    store.tickets.push(created);
    await writeStore(store);
  });
  queue = run.catch(() => {});
  await run;
  if (!created) throw new Error("failed to create ticket");
  return created;
}

export async function getTicket(id: string): Promise<Ticket | undefined> {
  const store = await readStore();
  return store.tickets.find((ticket) => ticket.id === id);
}
