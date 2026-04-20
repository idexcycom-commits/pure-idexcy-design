import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const ProfilePage = () => {
  const { user, loading, signOut } = useAuth();
  const [displayName, setDisplayName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("display_name, avatar_url")
        .eq("user_id", user.id)
        .maybeSingle();
      if (data) {
        setDisplayName(data.display_name ?? "");
        setAvatarUrl(data.avatar_url ?? "");
      }
      setFetching(false);
    })();
  }, [user]);

  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;

  const save = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: displayName, avatar_url: avatarUrl })
      .eq("user_id", user.id);
    setSaving(false);
    if (error) toast.error(error.message);
    else toast.success("Profile updated");
  };

  return (
    <main className="pt-20 min-h-screen">
      <section className="py-24 lg:py-32 px-6">
        <div className="max-w-2xl mx-auto">
          <div className="divider-gold mb-8" />
          <h1 className="text-4xl md:text-5xl font-serif mb-4">Your Profile</h1>
          <p className="text-muted-foreground mb-12">{user.email}</p>

          {fetching ? (
            <p className="text-muted-foreground text-sm">Loading…</p>
          ) : (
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

              <div>
                <label className="block text-xs tracking-[0.2em] uppercase text-muted-foreground mb-3">
                  Avatar URL
                </label>
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  className="w-full bg-transparent border border-border focus:border-primary outline-none px-4 py-3 text-foreground transition-colors"
                  placeholder="https://…"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button
                  onClick={save}
                  disabled={saving}
                  className="bg-gold-gradient text-primary-foreground px-10 py-4 text-sm tracking-[0.2em] uppercase hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {saving ? "Saving…" : "Save Changes"}
                </button>
                <button
                  onClick={() => signOut()}
                  className="flex items-center justify-center gap-2 border border-border hover:border-primary text-muted-foreground hover:text-primary px-10 py-4 text-sm tracking-[0.2em] uppercase transition-colors"
                >
                  <LogOut size={14} /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default ProfilePage;
