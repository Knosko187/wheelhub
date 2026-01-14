import { Header } from "@/components/header";
import { InventoryView } from "@/components/inventory-view";

export default function InventoryPage() {
  return (
    <main className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 container mx-auto px-4 py-8">
        <InventoryView />
      </div>
    </main>
  );
}
