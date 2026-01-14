import { WheelGame } from "@/components/wheel-game";
import { Header } from "@/components/header";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 container mx-auto px-4 py-8">
        <WheelGame />
      </div>
    </main>
  );
}
