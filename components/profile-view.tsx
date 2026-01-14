"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { useRouter } from "next/navigation";
import { useSound } from "@/components/providers";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function ProfileView() {
  const [profile, setProfile] = useState<any>(null);
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const { muted, toggleMute } = useSound();
  const supabase = createClient();

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      router.push("/auth/login");
      return;
    }

    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.user.id)
      .single();

    if (data) {
      setProfile(data);
      setDisplayName(data.display_name || "");
    }
  };

  const handleUpdate = async () => {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) return;

    setLoading(true);

    const { error } = await supabase
      .from("profiles")
      .update({ display_name: displayName })
      .eq("user_id", user.user.id);

    if (error) {
      toast({
        title: "Fehler",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Erfolg",
        description: "Profil aktualisiert",
      });
      loadProfile();
    }

    setLoading(false);
  };

  const handleDeleteAccount = async () => {
    setLoading(true);

    try {
      const response = await fetch("/api/profile/delete", {
        method: "POST",
      });

      if (!response.ok) {
        const error = await response.json();
        toast({
          title: "Fehler",
          description: error.error || "Fehler beim Löschen",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Erfolg",
          description: "Konto gelöscht",
        });
        router.push("/");
      }
    } catch (error: any) {
      toast({
        title: "Fehler",
        description: error.message || "Unbekannter Fehler",
        variant: "destructive",
      });
    }

    setLoading(false);
  };

  if (!profile) {
    return <div>Lädt...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Toaster />
      <Card>
        <CardHeader>
          <CardTitle>Profil</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20">
              <AvatarImage src={profile.avatar_url} />
              <AvatarFallback className="text-2xl">
                {profile.display_name?.[0]?.toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-xl font-semibold">{profile.display_name || "Unbekannt"}</h2>
              <p className="text-sm text-muted-foreground">Benutzerprofil</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="displayName" className="block text-sm font-medium mb-1">
                Anzeigename
              </label>
              <input
                id="displayName"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3 py-2 border rounded-md bg-background"
              />
            </div>

            <Button onClick={handleUpdate} disabled={loading}>
              {loading ? "Lädt..." : "Aktualisieren"}
            </Button>
          </div>

          <div className="border-t pt-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Ton</p>
                <p className="text-sm text-muted-foreground">
                  {muted ? "Stumm" : "Aktiv"}
                </p>
              </div>
              <Button variant="outline" onClick={toggleMute}>
                {muted ? "Aktivieren" : "Deaktivieren"}
              </Button>
            </div>
          </div>

          <div className="border-t pt-4">
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="destructive">Konto löschen</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Konto wirklich löschen?</DialogTitle>
                  <DialogDescription>
                    Diese Aktion kann nicht rückgängig gemacht werden. Alle deine Daten werden permanent gelöscht.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setDeleteDialogOpen(false)}
                  >
                    Abbrechen
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleDeleteAccount}
                    disabled={loading}
                  >
                    {loading ? "Lädt..." : "Löschen"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
