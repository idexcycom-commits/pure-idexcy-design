import { useState } from "react";
import { Navigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const ProfilePage = () => {
  const { user, loading, signOut } = useAuth();
  const [displayName, setDisplayName] = useState(user?.name ?? "");

  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;

  return (
    <main className="pt-20 min-h-screen">
      <section className="py-24 lg:py-32 px-6">
        <div className="max-w-2xl mx-auto">
          <div className="divider-gold mb-8" />
          <h1 className="text-4xl md:text-5xl font-serif mb-4">Your Profile</h1>
          <p className="text-muted-foreground mb-12">{user.email}</p>

          <div className="space-y-8">
            <div>
              <label className="block text-xs tracking-[0.2em] uppercase text-muted-foreground mb-3">
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-transparent border border-border focus:border-primary outline-none px-4 py-3 text-foreground transition-colors"
                placeholder="Your name"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button
                onClick={() => signOut()}
                className="flex items-center justify-center gap-2 border border-border hover:border-primary text-muted-foreground hover:text-primary px-10 py-4 text-sm tracking-[0.2em] uppercase transition-colors"
              >
                <LogOut size={14} /> Sign Out
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default ProfilePage;
