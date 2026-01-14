import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { rollWheel, commitServerSeed } from "@/lib/rng";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { roundId, totalWeight } = await request.json();

    if (!roundId || !totalWeight) {
      return NextResponse.json(
        { error: "Missing roundId or totalWeight" },
        { status: 400 }
      );
    }

    const adminClient = createAdminClient();

    // Get round
    const { data: round, error: roundError } = await adminClient
      .from("wheel_rounds")
      .select("*")
      .eq("id", roundId)
      .single();

    if (roundError || !round) {
      return NextResponse.json(
        { error: "Round not found" },
        { status: 404 }
      );
    }

    if (round.status !== "open" && round.status !== "spinning") {
      return NextResponse.json(
        { error: "Round is not open" },
        { status: 400 }
      );
    }

    // Get entries
    const { data: entries, error: entriesError } = await adminClient
      .from("wheel_entries")
      .select("*")
      .eq("round_id", roundId)
      .order("created_at", { ascending: true });

    if (entriesError || !entries || entries.length === 0) {
      return NextResponse.json(
        { error: "No entries found" },
        { status: 400 }
      );
    }

    // Roll the wheel
    const rolledValue = rollWheel(round.server_seed, round.nonce, totalWeight);

    // Find winner based on weight ranges
    let currentWeight = 0;
    let winnerEntry = entries[0];
    for (const entry of entries) {
      const rangeStart = currentWeight;
      const rangeEnd = currentWeight + entry.total_weight;
      if (rolledValue >= rangeStart && rolledValue < rangeEnd) {
        winnerEntry = entry;
        break;
      }
      currentWeight = rangeEnd;
    }

    // Create hash commit
    const hashCommit = commitServerSeed(round.server_seed, round.nonce);

    // Save result
    const { error: resultError } = await adminClient
      .from("wheel_results")
      .insert({
        round_id: roundId,
        winner_user_id: winnerEntry.user_id,
        reveal_server_seed: round.server_seed,
        hash_commit: hashCommit,
      });

    if (resultError) {
      return NextResponse.json(
        { error: "Failed to save result" },
        { status: 500 }
      );
    }

    // Update round status
    await adminClient
      .from("wheel_rounds")
      .update({ status: "finished" })
      .eq("id", roundId);

    // Audit log
    await adminClient.from("audit_logs").insert({
      user_id: user.id,
      action: "wheel_spin",
      meta: {
        round_id: roundId,
        winner_user_id: winnerEntry.user_id,
        rolled_value: rolledValue,
        total_weight: totalWeight,
      },
    });

    return NextResponse.json({
      winnerUserId: winnerEntry.user_id,
      rolledValue,
      hashCommit,
      revealServerSeed: round.server_seed,
    });
  } catch (error: any) {
    console.error("Error spinning wheel:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
