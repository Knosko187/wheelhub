import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function TermsPage() {
  return (
    <main className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle>Nutzungsbedingungen</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 prose prose-invert max-w-none">
            <section>
              <h2 className="text-xl font-semibold mb-4">1. Geltungsbereich</h2>
              <p>
                Diese Nutzungsbedingungen regeln die Nutzung der Website WheelHub. Mit der
                Nutzung der Website erklären Sie sich mit diesen Bedingungen einverstanden.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4">2. Kein echtes Geld</h2>
              <p>
                WheelHub ist ein kostenloses Spiel ohne echte Geldtransaktionen. Alle Charaktere
                und Spielelemente haben keinen realen Geldwert und können nicht gegen echtes Geld
                eingetauscht werden.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4">3. Account-Regeln</h2>
              <ul className="list-disc list-inside space-y-1">
                <li>Ein Account pro Person</li>
                <li>E-Mail-Verifizierung ist erforderlich</li>
                <li>Sie sind für die Sicherheit Ihres Accounts verantwortlich</li>
                <li>Betrug oder Manipulation führt zur sofortigen Sperrung</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4">4. Fair Play</h2>
              <p>
                Alle Spiele verwenden provably fair RNG. Ergebnisse können jederzeit verifiziert
                werden. Jegliche Versuche, das System zu manipulieren, sind verboten.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4">5. Haftungsausschluss</h2>
              <p>
                WheelHub übernimmt keine Haftung für Verluste oder Schäden, die durch die
                Nutzung der Website entstehen. Die Nutzung erfolgt auf eigene Gefahr.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4">6. Änderungen</h2>
              <p>
                Wir behalten uns vor, diese Nutzungsbedingungen jederzeit zu ändern. Änderungen
                werden auf dieser Seite veröffentlicht.
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
