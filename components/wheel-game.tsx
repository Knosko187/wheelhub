"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useSound } from "@/components/providers";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Toaster } from "@/components/ui/toaster";

interface WheelEntry {
  id: string;
  user_id: string;
  total_weight: number;
  user_char_ids: string[];
  profile?: {
    display_name: string;
    avatar_url: string;
  };
}

interface WheelRound {
  id: string;
  status: "open" | "spinning" | "finished";
  server_seed: string;
  client_seed_salt: string;
  nonce: number;
  created_at: string;
}

export function WheelGame() {
  const [round, setRound] = useState<WheelRound | null>(null);
  const [entries, setEntries] = useState<WheelEntry[]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedChars, setSelectedChars] = useState<string[]>([]);
  const [availableChars, setAvailableChars] = useState<any[]>([]);
  const [winner, setWinner] = useState<string | null>(null);
  const { playSound } = useSound();
  const { toast } = useToast();
  const supabase = createClient();

  useEffect(() => {
    loadCurrentRound();
    loadUserCharacters();
    const interval = setInterval(loadCurrentRound, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadCurrentRound = async () => {
    const { data } = await supabase
      .from("wheel_rounds")
      .select("*")
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (data) {
      setRound(data);
      loadEntries(data.id);
    } else {
      // Create new round
      const newRound = await createNewRound();
      if (newRound) {
        setRound(newRound);
      }
    }
  };

  const createNewRound = async () => {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) return null;

    const serverSeed = crypto.randomUUID().replace(/-/g, "");
    const clientSeedSalt = crypto.randomUUID().replace(/-/g, "");
    const nonce = Date.now();

    const { data, error } = await supabase
      .from("wheel_rounds")
      .insert({
        server_seed,
        client_seed_salt: clientSeedSalt,
        nonce,
        status: "open",
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating round:", error);
      return null;
    }

    return data;
  };

  const loadEntries = async (roundId: string) => {
    const { data } = await supabase
      .from("wheel_entries")
      .select(
        `
        *,
        profiles:user_id (display_name, avatar_url)
      `
      )
      .eq("round_id", roundId)
      .order("created_at", { ascending: true });

    if (data) {
      setEntries(
        data.map((entry: any) => ({
          ...entry,
          profile: entry.profiles,
        }))
      );
    }
  };

  const loadUserCharacters = async () => {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) return;

    const { data } = await supabase
      .from("user_characters")
      .select(
        `
        id,
        character_id,
        characters:character_id (
          id,
          name,
          rarities:rarity_id (
            name,
            weight,
            color
          )
        )
      `
      )
      .eq("user_id", user.user.id);

    if (data) {
      setAvailableChars(data);
    }
  };

  const handleEntry = async () => {
    if (selectedChars.length === 0) {
      toast({
        title: "Fehler",
        description: "Bitte wähle mindestens einen Charakter aus.",
      });
      return;
    }

    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      toast({
        title: "Fehler",
        description: "Bitte melde dich an.",
      });
      return;
    }

    if (!round) {
      toast({
        title: "Fehler",
        description: "Keine aktive Runde gefunden.",
      });
      return;
    }

    // Calculate total weight
    const totalWeight = selectedChars.reduce((sum, charId) => {
      const char = availableChars.find((c) => c.id === charId);
      if (char?.characters?.rarities) {
        return sum + char.characters.rarities.weight;
      }
      return sum;
    }, 0);

    const { error } = await supabase.from("wheel_entries").insert({
      round_id: round.id,
      user_id: user.user.id,
      user_char_ids: selectedChars,
      total_weight: totalWeight,
    });

    if (error) {
      toast({
        title: "Fehler",
        description: error.message,
      });
      return;
    }

    toast({
      title: "Erfolg",
      description: "Dein Eintrag wurde hinzugefügt!",
    });

    setSelectedChars([]);
    loadEntries(round.id);
  };

  const handleSpin = async () => {
    if (!round || entries.length === 0) {
      toast({
        title: "Fehler",
        description: "Keine Einträge vorhanden.",
      });
      return;
    }

    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      toast({
        title: "Fehler",
        description: "Bitte melde dich an.",
      });
      return;
    }

    setIsSpinning(true);
    playSound("tick");

    // Update round status
    await supabase
      .from("wheel_rounds")
      .update({ status: "spinning" })
      .eq("id", round.id);

    // Calculate result server-side
    const totalWeight = entries.reduce((sum, e) => sum + e.total_weight, 0);
    const response = await fetch("/api/wheel/spin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roundId: round.id, totalWeight }),
    });

    const result = await response.json();

    if (result.error) {
      toast({
        title: "Fehler",
        description: result.error,
      });
      setIsSpinning(false);
      return;
    }

    // Animation delay
    setTimeout(() => {
      setWinner(result.winnerUserId);
      playSound("win");
      setIsSpinning(false);
      loadCurrentRound();
    }, 4000);
  };

  const getRarityVariant = (rarityName: string): "common" | "rare" | "epic" | "legendary" => {
    const lower = rarityName.toLowerCase();
    if (lower === "common") return "common";
    if (lower === "rare") return "rare";
    if (lower === "epic") return "epic";
    if (lower === "legendary") return "legendary";
    return "common";
  };

  return (
    <div className="max-w-6xl mx-auto">
      <Toaster />
      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Glücksrad</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative w-full aspect-square max-w-md mx-auto">
              <div
                className={`w-full h-full rounded-full border-4 border-primary relative overflow-hidden ${
                  isSpinning ? "animate-spin-wheel" : ""
                }`}
                style={{
                  background: `conic-gradient(
                    ${entries.map((_, i) => {
                      const colors = [
                        "hsl(var(--primary))",
                        "hsl(var(--secondary))",
                        "hsl(var(--accent))",
                        "hsl(var(--muted))",
                      ];
                      return colors[i % colors.length];
                    }).join(", ")}
                  )`,
                }}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 bg-background rounded-full border-4 border-primary flex items-center justify-center">
                    <div className="w-0 h-0 border-l-[20px] border-l-transparent border-r-[20px] border-r-transparent border-t-[30px] border-t-primary absolute -top-8" />
                  </div>
                </div>
              </div>
            </div>
            {round && (
              <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground">
                  Runde: {round.id.slice(0, 8)}
                </p>
                <p className="text-sm text-muted-foreground">
                  Hash Commit: {round.server_seed.slice(0, 16)}...
                </p>
                {winner && (
                  <p className="text-lg font-semibold text-primary">
                    Gewinner: {entries.find((e) => e.user_id === winner)?.profile?.display_name || "Unbekannt"}
                  </p>
                )}
              </div>
            )}
            <div className="flex gap-2">
              <Button
                onClick={handleSpin}
                disabled={isSpinning || entries.length === 0 || round?.status !== "open"}
                className="flex-1"
              >
                {isSpinning ? "Dreht..." : "Drehen"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Einträge ({entries.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className="p-3 border rounded-lg flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs">
                      {entry.profile?.display_name?.[0]?.toUpperCase() || "?"}
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        {entry.profile?.display_name || "Anonym"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Gewicht: {entry.total_weight}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline">{entry.total_weight}</Badge>
                </div>
              ))}
            </div>
            <div className="border-t pt-4 space-y-2">
              <p className="text-sm font-medium">Deine Charaktere auswählen:</p>
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                {availableChars.map((char) => (
                  <button
                    key={char.id}
                    onClick={() => {
                      if (selectedChars.includes(char.id)) {
                        setSelectedChars(selectedChars.filter((id) => id !== char.id));
                      } else {
                        setSelectedChars([...selectedChars, char.id]);
                      }
                    }}
                    className={`p-2 border rounded-lg text-left transition-colors ${
                      selectedChars.includes(char.id)
                        ? "border-primary bg-primary/10"
                        : "hover:bg-accent"
                    }`}
                  >
                    <p className="text-sm font-medium">{char.characters?.name}</p>
                    <Badge
                      variant={getRarityVariant(char.characters?.rarities?.name || "common")}
                      className="text-xs mt-1"
                    >
                      {char.characters?.rarities?.name}
                    </Badge>
                  </button>
                ))}
              </div>
              <Button
                onClick={handleEntry}
                disabled={selectedChars.length === 0 || round?.status !== "open"}
                className="w-full"
              >
                Teilnehmen ({selectedChars.length} ausgewählt)
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
