import { createClient, createServiceClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import CustomerRoadmapClient from "./CustomerRoadmapClient";

export default async function CustomerRoadmapPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const service = createServiceClient();

  // Get all vote counts
  const { data: allVotes } = await service
    .from("roadmap_votes")
    .select("item_key");

  const voteCounts = new Map<string, number>();
  for (const v of allVotes ?? []) {
    const key = v.item_key as string;
    voteCounts.set(key, (voteCounts.get(key) ?? 0) + 1);
  }

  // Get this user's votes
  const { data: myVotes } = await service
    .from("roadmap_votes")
    .select("item_key")
    .eq("user_id", user.id);

  const myVoteSet = new Set((myVotes ?? []).map((v) => v.item_key as string));

  return (
    <CustomerRoadmapClient
      voteCounts={Object.fromEntries(voteCounts)}
      myVotes={Array.from(myVoteSet)}
    />
  );
}
