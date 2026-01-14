import { Header } from "@/components/header";
import { ProfileView } from "@/components/profile-view";

export default function ProfilePage() {
  return (
    <main className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 container mx-auto px-4 py-8">
        <ProfileView />
      </div>
    </main>
  );
}
