"use server";

import { claimIdeas, getViewer } from "./viewer";

export async function keepVisitorIdeas() {
  await claimIdeas(await getViewer());
}
