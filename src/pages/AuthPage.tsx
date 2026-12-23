import { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const AuthPage = () => {
  const [mode, setMode] = useState<"signin" | "signup" | "verify">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { redirectTo?: string } | null)?.redirectTo ?? "/";
  const { user, signIn, signUp, verifyEmail } = useAuth();

  useEffect(() => {
    if (user) navigate(redirectTo, { replace: true });
  }, [user, navigate, redirectTo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const { needsVerification } = await signUp(name, email, password);
        if (needsVerification) {
          setMode("verify");
          toast.success("Verification code sent to your email.");
          return;
        }
        toast.success("Account created.");
      } else {
        await signIn(email, password);
        toast.success("Welcome back.");
      }
      navigate(redirectTo);
    } catch (err: any) {
      const msg = err?.message ?? "Authentication failed";
      if (/verif/i.test(msg)) {
        setMode("verify");
        toast.info("Please verify your email with the code we sent.");
      } else {
        toast.error(msg);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await verifyEmail(email, code.trim());
      toast.success("Email verified.");
      try {
        if (password) await signIn(email, password);
      } catch {
        /* verification already persisted the session */
      }
      navigate(redirectTo);
    } catch (err: any) {
      toast.error(err?.message ?? "Invalid verification code");
    } finally {
      setBusy(false);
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
            {mode === "signin" ? "Welcome back" : mode === "signup" ? "Create your account" : "Verify your email"}
          </h1>
          <p className="text-sm text-muted-foreground mt-2 tracking-wider uppercase">
            {mode === "signin"
              ? "Sign in to continue"
              : mode === "signup"
                ? "Join the IDEXCY circle"
                : `Code sent to ${email}`}
          </p>
        </div>

        {mode === "verify" ? (
          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <Label htmlFor="code" className="text-xs uppercase tracking-widest text-muted-foreground">
                Verification Code
              </Label>
              <Input
                id="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\\D/g, "").slice(0, 6))}
                className="mt-2 h-11 tracking-[0.4em] text-center"
                placeholder="------"
              />
            </div>
            <Button type="submit" disabled={busy} className="w-full h-11 tracking-[0.15em] uppercase text-xs">
              {busy ? "Verifying..." : "Verify Email"}
            </Button>
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setCode("");
              }}
              className="w-full text-center text-sm text-muted-foreground hover:text-primary"
            >
              Back to sign in
            </button>
          </form>
        ) : (
          <>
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
            <p className="text-center text-sm text-muted-foreground mt-2">
              Have a verification code?{" "}
              <button type="button" onClick={() => setMode("verify")} className="text-primary hover:underline">
                Verify email
              </button>
            </p>
          </>
        )}
      </div>
    </main>
  );
};

export default AuthPage;
