import { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const AuthPage = () => {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { redirectTo?: string } | null)?.redirectTo ?? "/";
  const { user, signIn, signUp } = useAuth();

  useEffect(() => {
    if (user) navigate(redirectTo, { replace: true });
  }, [user, navigate, redirectTo]);

  const handleSubmit = async (e: React.FormEvent) => {
    console.log("button pressed 0");
    e.preventDefault();
    setBusy(true);
    console.log("button pressed");
    try {
      if (mode === "signup") {
        await signUp(name, email, password);
        toast.success("Account created.");
        console.log("button pressed account");
      } else {
        await signIn(email, password);
        toast.success("Welcome back.");
        console.log("button pressed signin");
      }
      navigate(redirectTo);
    } catch (err: any) {
      toast.error(err.message ?? "Authentication failed");
    } finally {
      setBusy(false);
      console.log("1234");
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-6 pt-24 pb-16 bg-background">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <Link to="/" className="text-3xl font-serif font-bold tracking-[0.2em] text-gold-gradient">
            IDEXCY
          </Link>
          <h1 className="mt-6 text-2xl font-serif">
            {mode === "signin" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="text-sm text-muted-foreground mt-2 tracking-wider uppercase">
            {mode === "signin" ? "Sign in to continue" : "Join the IDEXCY circle"}
          </p>
        </div>
       
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <Label htmlFor="name" className="text-xs uppercase tracking-widest text-muted-foreground">Name</Label>
              <Input id="name" type="text" required value={name} onChange={(e) => setName(e.target.value)} className="mt-2 h-11" />
            </div>
          )}
          <div>
            <Label htmlFor="email" className="text-xs uppercase tracking-widest text-muted-foreground">Email</Label>
            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 h-11" />
          </div>
          <div>
            <Label htmlFor="password" className="text-xs uppercase tracking-widest text-muted-foreground">Password</Label>
            <Input id="password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 h-11" />
          </div>
          <Button type="submit" disabled={busy} className="w-full h-11 tracking-[0.15em] uppercase text-xs">
            {busy ? "Please wait..." : mode === "signin" ? "Sign In" : "Create Account"}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-6">
          {mode === "signin" ? "New to IDEXCY?" : "Already have an account?"}{" "}
          <button
            type="button"
         onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
            className="text-primary hover:underline"
          >
            {mode === "signin" ? "Create one" : "Sign in"}
          </button>
        </p>
      </div>
    </main>
  );
};

export default AuthPage;
