import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ImpressumPage() {
  return (
    <main className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle>Impressum</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 prose prose-invert max-w-none">
            <p>
              <strong>Angaben gemäß § 5 TMG</strong>
            </p>
            <p>
              WheelHub
              <br />
              [Ihre Adresse]
              <br />
              [PLZ Ort]
            </p>
            <p>
              <strong>Kontakt:</strong>
              <br />
              E-Mail: [Ihre E-Mail]
            </p>
            <p>
              <strong>Verantwortlich für den Inhalt nach § 55 Abs. 2 RStV:</strong>
              <br />
              [Ihr Name]
              <br />
              [Ihre Adresse]
              <br />
              [PLZ Ort]
            </p>
            <p className="text-sm text-muted-foreground">
              Hinweis: Dies ist ein Platzhalter-Impressum. Bitte ersetzen Sie die Angaben mit Ihren
              tatsächlichen Daten gemäß den deutschen Gesetzen.
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
