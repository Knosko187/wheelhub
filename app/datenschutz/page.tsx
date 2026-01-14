import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DatenschutzPage() {
  return (
    <main className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle>Datenschutzerklärung</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 prose prose-invert max-w-none">
            <section>
              <h2 className="text-xl font-semibold mb-4">1. Datenschutz auf einen Blick</h2>
              <h3 className="text-lg font-semibold mb-2">Allgemeine Hinweise</h3>
              <p>
                Die folgenden Hinweise geben einen einfachen Überblick darüber, was mit Ihren
                personenbezogenen Daten passiert, wenn Sie diese Website besuchen.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4">2. Verantwortliche Stelle</h2>
              <p>
                Die verantwortliche Stelle für die Datenverarbeitung auf dieser Website ist:
              </p>
              <p>
                WheelHub
                <br />
                [Ihre Adresse]
                <br />
                [PLZ Ort]
                <br />
                E-Mail: [Ihre E-Mail]
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4">3. Datenerfassung auf dieser Website</h2>
              <h3 className="text-lg font-semibold mb-2">Kontaktformular</h3>
              <p>
                Wenn Sie uns per Kontaktformular Anfragen zukommen lassen, werden Ihre Angaben aus
                dem Anfrageformular inklusive der von Ihnen dort angegebenen Kontaktdaten zwecks
                Bearbeitung der Anfrage und für den Fall von Anschlussfragen bei uns gespeichert.
              </p>

              <h3 className="text-lg font-semibold mb-2 mt-4">Registrierung</h3>
              <p>
                Bei der Registrierung werden folgende Daten gespeichert:
              </p>
              <ul className="list-disc list-inside space-y-1">
                <li>E-Mail-Adresse (für Authentifizierung)</li>
                <li>Anzeigename (optional)</li>
                <li>Spieldaten (Charaktere, Runden, Matches)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4">4. Ihre Rechte</h2>
              <p>Sie haben jederzeit das Recht:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>
                  Auskunft über Ihre bei uns gespeicherten personenbezogenen Daten zu erhalten
                </li>
                <li>Berichtigung unrichtiger Daten zu verlangen</li>
                <li>Löschung Ihrer bei uns gespeicherten Daten zu verlangen</li>
                <li>Einschränkung der Datenverarbeitung zu verlangen</li>
                <li>Widerspruch gegen die Verarbeitung Ihrer Daten einzulegen</li>
                <li>Datenübertragbarkeit zu verlangen</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4">5. Hosting</h2>
              <p>
                Diese Website wird auf Vercel gehostet. Die Datenverarbeitung erfolgt durch Vercel
                Inc., 340 S Lemon Ave #4133, Walnut, CA 91789, USA.
              </p>
            </section>

            <p className="text-sm text-muted-foreground">
              Hinweis: Dies ist eine vereinfachte Datenschutzerklärung. Für eine vollständige
              GDPR-konforme Erklärung sollten Sie einen Rechtsanwalt konsultieren.
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
