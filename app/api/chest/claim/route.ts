import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check email verification
    if (!user.email_confirmed_at) {
      return NextResponse.json(
        { error: "Email not verified" },
        { status: 403 }
      );
    }

    const { turnstileToken } = await request.json();

    if (!turnstileToken) {
      return NextResponse.json(
        { error: "Turnstile token required" },
        { status: 400 }
      );
    }

    // Verify Turnstile
    const turnstileResponse = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret: process.env.TURNSTILE_SECRET_KEY,
          response: turnstileToken,
        }),
      }
    );

    const turnstileData = await turnstileResponse.json();
    if (!turnstileData.success) {
      return NextResponse.json(
        { error: "Turnstile verification failed" },
        { status: 400 }
      );
    }

    const adminClient = createAdminClient();

    // Check 24h rule
    const { data: canClaim } = await adminClient.rpc("can_claim_daily_chest", {
      p_user_id: user.id,
    });

    if (!canClaim) {
      return NextResponse.json(
        { error: "Already claimed in last 24 hours" },
        { status: 400 }
      );
    }

    // Get all characters grouped by rarity
    const { data: characters } = await adminClient
      .from("characters")
      .select("id, rarity_id, rarities:rarity_id (weight)")
      .order("rarity_id", { ascending: false });

    if (!characters || characters.length === 0) {
      return NextResponse.json(
        { error: "No characters available" },
        { status: 500 }
      );
    }

    // RNG: 1-2 characters, weighted by rarity
    const numChars = Math.random() < 0.5 ? 1 : 2;
    const awardedChars: string[] = [];

    for (let i = 0; i < numChars; i++) {
      // Weighted random selection
      const totalWeight = characters.reduce(
        (sum, c) => sum + (c.rarities as any).weight,
        0
      );
      let random = Math.random() * totalWeight;
      let selectedChar = characters[0];

      for (const char of characters) {
        random -= (char.rarities as any).weight;
        if (random <= 0) {
          selectedChar = char;
          break;
        }
      }

      awardedChars.push(selectedChar.id);
    }

    // Insert user characters
    const userChars = awardedChars.map((charId) => ({
      user_id: user.id,
      character_id: charId,
    }));

    const { error: insertError } = await adminClient
      .from("user_characters")
      .insert(userChars);

    if (insertError) {
      return NextResponse.json(
        { error: "Failed to award characters" },
        { status: 500 }
      );
    }

    // Record claim
    const { error: claimError } = await adminClient
      .from("daily_chest_claims")
      .insert({
        user_id: user.id,
      });

    if (claimError) {
      return NextResponse.json(
        { error: "Failed to record claim" },
        { status: 500 }
      );
    }

    // Audit log
    await adminClient.from("audit_logs").insert({
      user_id: user.id,
      action: "daily_chest_claim",
      meta: {
        character_ids: awardedChars,
        num_chars: numChars,
      },
    });

    return NextResponse.json({
      success: true,
      characters: awardedChars,
      count: numChars,
    });
  } catch (error: any) {
    console.error("Error claiming chest:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
