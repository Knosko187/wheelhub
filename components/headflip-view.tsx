"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { useRouter } from "next/navigation";

interface Match {
  id: string;
  status: "open" | "matched" | "finished" | "cancelled";
  creator_user_id: string;
  joiner_user_id: string | null;
  creator_weight: number;
  joiner_weight: number | null;
  creator_profile?: { display_name: string };
  joiner_profile?: { display_name: string };
}

export function HeadflipView() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [selectedChars, setSelectedChars] = useState<string[]>([]);
  const [availableChars, setAvailableChars] = useState<any[]>([]);
  const [myMatch, setMyMatch] = useState<Match | null>(null);
  const [isFlipping, setIsFlipping] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      router.push("/auth/login");
      return;
    }

    // Load open matches
    const { data: openMatches } = await supabase
      .from("headflip_matches")
      .select(
        `
        *,
        creator_profile:creator_user_id (display_name),
        joiner_profile:joiner_user_id (display_name)
      `
      )
      .eq("status", "open")
      .order("created_at", { ascending: false });

    if (openMatches) {
      setMatches(openMatches);
    }

    // Load my active match
    const { data: myActiveMatch } = await supabase
      .from("headflip_matches")
      .select(
        `
        *,
        creator_profile:creator_user_id (display_name),
        joiner_profile:joiner_user_id (display_name)
      `
      )
      .or(`creator_user_id.eq.${user.user.id},joiner_user_id.eq.${user.user.id}`)
      .in("status", ["open", "matched"])
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (myActiveMatch) {
      setMyMatch(myActiveMatch);
    }

    // Load user characters
    const { data: charsData } = await supabase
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

    if (charsData) {
      setAvailableChars(charsData);
    }
  };

  const handleCreateMatch = async () => {
    if (selectedChars.length === 0) {
      toast({
        title: "Fehler",
        description: "Bitte wähle mindestens einen Charakter aus.",
      });
      return;
    }

    const { data: user } = await supabase.auth.getUser();
    if (!user.user) return;

    const totalWeight = selectedChars.reduce((sum, charId) => {
      const char = availableChars.find((c) => c.id === charId);
      if (char?.characters?.rarities) {
        return sum + char.characters.rarities.weight;
      }
      return sum;
    }, 0);

    const { error } = await supabase.from("headflip_matches").insert({
      creator_user_id: user.user.id,
      creator_char_ids: selectedChars,
      creator_weight: totalWeight,
      status: "open",
    });

    if (error) {
      toast({
        title: "Fehler",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Erfolg",
        description: "Match erstellt!",
      });
      setSelectedChars([]);
      loadData();
    }
  };

  const handleJoinMatch = async (matchId: string) => {
    if (selectedChars.length === 0) {
      toast({
        title: "Fehler",
        description: "Bitte wähle mindestens einen Charakter aus.",
      });
      return;
    }

    const { data: user } = await supabase.auth.getUser();
    if (!user.user) return;

    const totalWeight = selectedChars.reduce((sum, charId) => {
      const char = availableChars.find((c) => c.id === charId);
      if (char?.characters?.rarities) {
        return sum + char.characters.rarities.weight;
      }
      return sum;
    }, 0);

    const { error } = await supabase
      .from("headflip_matches")
      .update({
        joiner_user_id: user.user.id,
        joiner_char_ids: selectedChars,
        joiner_weight: totalWeight,
        status: "matched",
      })
      .eq("id", matchId);

    if (error) {
      toast({
        title: "Fehler",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Erfolg",
        description: "Match beigetreten!",
      });
      setSelectedChars([]);
      loadData();
    }
  };

  const handleFlip = async (matchId: string) => {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) return;

    setIsFlipping(true);

    const response = await fetch("/api/headflip/flip", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ matchId }),
    });

    const result = await response.json();

    if (result.error) {
      toast({
        title: "Fehler",
        description: result.error,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Ergebnis",
        description: result.winner === user.user.id ? "Du hast gewonnen!" : "Du hast verloren.",
      });
      loadData();
    }

    setIsFlipping(false);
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
    <div className="max-w-6xl mx-auto space-y-6">
      <Toaster />
      <Card>
        <CardHeader>
          <CardTitle>Headflip (1v1 Coinflip)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {myMatch && (
            <div className="p-4 border rounded-lg space-y-4">
              <h3 className="font-semibold">Dein aktives Match</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Ersteller</p>
                  <p className="font-medium">
                    {myMatch.creator_profile?.display_name || "Unbekannt"}
                  </p>
                  <Badge variant="outline">Gewicht: {myMatch.creator_weight}</Badge>
                </div>
                {myMatch.joiner_user_id ? (
                  <div>
                    <p className="text-sm text-muted-foreground">Beigetreten</p>
                    <p className="font-medium">
                      {myMatch.joiner_profile?.display_name || "Unbekannt"}
                    </p>
                    <Badge variant="outline">Gewicht: {myMatch.joiner_weight || 0}</Badge>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm text-muted-foreground">Wartet auf Gegner...</p>
                  </div>
                )}
              </div>
              {myMatch.status === "matched" && (
                <Button
                  onClick={() => handleFlip(myMatch.id)}
                  disabled={isFlipping}
                  className="w-full"
                >
                  {isFlipping ? "Wirft..." : "Münze werfen"}
                </Button>
              )}
            </div>
          )}

          <div className="space-y-2">
            <p className="text-sm font-medium">Charaktere auswählen:</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 max-h-48 overflow-y-auto">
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
            <div className="flex gap-2">
              <Button
                onClick={handleCreateMatch}
                disabled={selectedChars.length === 0 || !!myMatch}
                className="flex-1"
              >
                Neues Match erstellen ({selectedChars.length} ausgewählt)
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Offene Matches ({matches.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {matches.map((match) => (
              <div
                key={match.id}
                className="p-4 border rounded-lg flex items-center justify-between"
              >
                <div>
                  <p className="font-medium">
                    {match.creator_profile?.display_name || "Unbekannt"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Gewicht: {match.creator_weight}
                  </p>
                </div>
                <Button
                  onClick={() => handleJoinMatch(match.id)}
                  disabled={!!myMatch || selectedChars.length === 0}
                  size="sm"
                >
                  Beitreten
                </Button>
              </div>
            ))}
            {matches.length === 0 && (
              <p className="text-center text-muted-foreground py-8">
                Keine offenen Matches
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
