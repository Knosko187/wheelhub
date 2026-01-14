import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function FairnessPage() {
  return (
    <main className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle>Provably Fair Gaming</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 prose prose-invert max-w-none">
            <section>
              <h2 className="text-xl font-semibold mb-4">Überblick</h2>
              <p>
                WheelHub verwendet ein "Commit-Reveal"-Schema, um sicherzustellen, dass alle Spiele
                fair und überprüfbar sind. Du kannst jedes Ergebnis nachträglich verifizieren.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4">Wie es funktioniert</h2>
              <ol className="list-decimal list-inside space-y-2">
                <li>
                  <strong>Commit-Phase:</strong> Der Server generiert einen zufälligen{" "}
                  <code>server_seed</code> und erstellt einen Hash-Commit:{" "}
                  <code>SHA256(server_seed:nonce)</code>
                </li>
                <li>
                  <strong>Spiel-Phase:</strong> Teilnehmer setzen ihre Charaktere. Der Hash-Commit
                  ist öffentlich sichtbar.
                </li>
                <li>
                  <strong>Ergebnis-Berechnung:</strong> Das Ergebnis wird mit{" "}
                  <code>HMAC_SHA256(server_seed, "wheel:"+nonce)</code> oder{" "}
                  <code>"headflip:"+nonce</code> berechnet.
                </li>
                <li>
                  <strong>Reveal-Phase:</strong> Nach dem Ergebnis wird der{" "}
                  <code>server_seed</code> offengelegt.
                </li>
                <li>
                  <strong>Verifikation:</strong> Du kannst den Hash-Commit und das Ergebnis mit dem
                  offengelegten <code>server_seed</code> überprüfen.
                </li>
              </ol>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4">Gewichtung</h2>
              <p>
                Die Gewinnchance jedes Teilnehmers ist proportional zu seinem Gesamtgewicht:
              </p>
              <ul className="list-disc list-inside space-y-1">
                <li>Common: Gewicht 1</li>
                <li>Rare: Gewicht 2</li>
                <li>Epic: Gewicht 4</li>
                <li>Legendary: Gewicht 8</li>
              </ul>
              <p className="mt-2">
                Wahrscheinlichkeit = Dein_Gewicht / Summe_aller_Gewichte
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4">Verifikation</h2>
              <p>
                Um ein Ergebnis zu verifizieren, benötigst du:
              </p>
              <ul className="list-disc list-inside space-y-1">
                <li>Den Hash-Commit (vor dem Spiel sichtbar)</li>
                <li>Den offengelegten server_seed (nach dem Spiel)</li>
                <li>Die Nonce (Zeitstempel)</li>
                <li>Das erwartete Ergebnis</li>
              </ul>
              <p className="mt-2">
                Du kannst die Verifikation mit den Daten aus der Datenbank durchführen oder unsere
                API verwenden.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4">Transparenz</h2>
              <p>
                Alle Runden und Matches werden in der Datenbank gespeichert. Du kannst deine
                eigenen Spiele in deinem Profil einsehen und die Fairness überprüfen.
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
