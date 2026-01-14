"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { Gift } from "lucide-react";
import Script from "next/script";

declare global {
  interface Window {
    turnstile: {
      render: (element: string, options: any) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

export function InventoryView() {
  const [characters, setCharacters] = useState<any[]>([]);
  const [rarities, setRarities] = useState<any[]>([]);
  const [selectedRarity, setSelectedRarity] = useState<string | null>(null);
  const [canClaim, setCanClaim] = useState(false);
  const [loading, setLoading] = useState(false);
  const [turnstileWidgetId, setTurnstileWidgetId] = useState<string | null>(null);
  const { toast } = useToast();
  const supabase = createClient();

  useEffect(() => {
    loadData();
    checkCanClaim();
  }, []);

  const loadData = async () => {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) return;

    // Load rarities
    const { data: raritiesData } = await supabase
      .from("rarities")
      .select("*")
      .order("weight", { ascending: true });

    if (raritiesData) {
      setRarities(raritiesData);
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
            id,
            name,
            weight,
            color
          )
        )
      `
      )
      .eq("user_id", user.user.id)
      .order("acquired_at", { ascending: false });

    if (charsData) {
      setCharacters(charsData);
    }
  };

  const checkCanClaim = async () => {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) return;

    const { data } = await supabase.rpc("can_claim_daily_chest", {
      p_user_id: user.user.id,
    });

    setCanClaim(data === true);
  };

  const handleClaim = async () => {
    if (!canClaim) {
      toast({
        title: "Fehler",
        description: "Du hast bereits in den letzten 24 Stunden geclaimt.",
        variant: "destructive",
      });
      return;
    }

    const turnstileToken = turnstileWidgetId
      ? document.querySelector<HTMLInputElement>('input[name="cf-turnstile-response"]')?.value
      : null;

    if (!turnstileToken) {
      toast({
        title: "Fehler",
        description: "Bitte löse das Captcha",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    const response = await fetch("/api/chest/claim", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ turnstileToken }),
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
        title: "Erfolg",
        description: `Du hast ${result.count} Charakter${result.count > 1 ? "e" : ""} erhalten!`,
      });
      loadData();
      checkCanClaim();
      if (window.turnstile && turnstileWidgetId) {
        window.turnstile.reset(turnstileWidgetId);
      }
    }

    setLoading(false);
  };

  const filteredChars = selectedRarity
    ? characters.filter(
        (c) => c.characters?.rarities?.id === selectedRarity
      )
    : characters;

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
          <CardTitle className="flex items-center justify-between">
            <span>Tägliche Truhe</span>
            <Button
              onClick={handleClaim}
              disabled={!canClaim || loading}
              className="flex items-center gap-2"
            >
              <Gift className="h-4 w-4" />
              {loading ? "Lädt..." : canClaim ? "Truhe öffnen" : "Bereits geclaimt"}
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {canClaim && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Öffne täglich eine kostenlose Truhe und erhalte 1-2 Starter-Charaktere!
              </p>
              <div id="turnstile-widget" className="flex justify-center" />
              {typeof window !== "undefined" && (
                <Script
                  src="https://challenges.cloudflare.com/turnstile/v0/api.js"
                  async
                  defer
                  onLoad={() => {
                    if (window.turnstile && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) {
                      const widgetId = window.turnstile.render("#turnstile-widget", {
                        sitekey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
                      });
                      setTurnstileWidgetId(widgetId);
                    }
                  }}
                />
              )}
            </div>
          )}
          {!canClaim && (
            <p className="text-sm text-muted-foreground">
              Du hast bereits in den letzten 24 Stunden eine Truhe geöffnet. Komme später wieder!
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Inventar ({characters.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            <Button
              variant={selectedRarity === null ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedRarity(null)}
            >
              Alle
            </Button>
            {rarities.map((rarity) => (
              <Button
                key={rarity.id}
                variant={selectedRarity === rarity.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedRarity(rarity.id)}
              >
                {rarity.name}
              </Button>
            ))}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {filteredChars.map((char) => (
              <div
                key={char.id}
                className="p-4 border rounded-lg text-center space-y-2"
              >
                <div className="w-16 h-16 mx-auto bg-primary/10 rounded-lg flex items-center justify-center text-2xl">
                  {char.characters?.name?.[0] || "?"}
                </div>
                <p className="text-sm font-medium">{char.characters?.name}</p>
                <Badge
                  variant={getRarityVariant(char.characters?.rarities?.name || "common")}
                  className="text-xs"
                >
                  {char.characters?.rarities?.name}
                </Badge>
              </div>
            ))}
          </div>
          {filteredChars.length === 0 && (
            <p className="text-center text-muted-foreground py-8">
              Keine Charaktere gefunden. Öffne eine tägliche Truhe!
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
