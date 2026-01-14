import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { flipCoin, commitServerSeed } from "@/lib/rng";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { matchId } = await request.json();

    if (!matchId) {
      return NextResponse.json({ error: "Missing matchId" }, { status: 400 });
    }

    const adminClient = createAdminClient();

    // Get match
    const { data: match, error: matchError } = await adminClient
      .from("headflip_matches")
      .select("*")
      .eq("id", matchId)
      .single();

    if (matchError || !match) {
      return NextResponse.json({ error: "Match not found" }, { status: 404 });
    }

    if (match.status !== "matched") {
      return NextResponse.json(
        { error: "Match is not ready" },
        { status: 400 }
      );
    }

    if (match.creator_user_id !== user.id && match.joiner_user_id !== user.id) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    // Generate server seed if not exists
    let serverSeed = match.server_seed;
    let nonce = match.nonce || Date.now();

    if (!serverSeed) {
      serverSeed = crypto.randomUUID().replace(/-/g, "");
      nonce = Date.now();
      await adminClient
        .from("headflip_matches")
        .update({ server_seed: serverSeed, nonce })
        .eq("id", matchId);
    }

    // Calculate probabilities
    const totalWeight = match.creator_weight + (match.joiner_weight || 0);
    const creatorProb = match.creator_weight / totalWeight;
    const joinerProb = (match.joiner_weight || 0) / totalWeight;

    // Flip coin (weighted)
    const flipped = flipCoin(serverSeed, nonce);
    // Map to winner based on probability
    const randomValue = Math.random();
    const winner =
      randomValue < creatorProb
        ? match.creator_user_id
        : match.joiner_user_id || match.creator_user_id;

    // Create hash commit
    const hashCommit = commitServerSeed(serverSeed, nonce);

    // Update match
    await adminClient
      .from("headflip_matches")
      .update({
        status: "finished",
        finished_at: new Date().toISOString(),
      })
      .eq("id", matchId);

    // Audit log
    await adminClient.from("audit_logs").insert({
      user_id: user.id,
      action: "headflip_flip",
      meta: {
        match_id: matchId,
        winner_user_id: winner,
        creator_weight: match.creator_weight,
        joiner_weight: match.joiner_weight,
        flipped,
      },
    });

    return NextResponse.json({
      winner,
      flipped,
      hashCommit,
      revealServerSeed: serverSeed,
    });
  } catch (error: any) {
    console.error("Error flipping coin:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
