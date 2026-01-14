import { Header } from "@/components/header";
import { HeadflipView } from "@/components/headflip-view";

export default function HeadflipPage() {
  return (
    <main className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 container mx-auto px-4 py-8">
        <HeadflipView />
      </div>
    </main>
  );
}
