import { listGuestbook } from "@/lib/queries";
import { GuestbookClient } from "@/components/GuestbookClient";

export const dynamic = "force-dynamic";

export default async function GuestbookPage() {
  const items = await listGuestbook();
  return <GuestbookClient initialItems={items} />;
}
