import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/admin-login")({
  head: () => ({ meta: [{ title: "Admin Login — Career Advisor AI" }] }),
  component: AdminLoginPage,
});

// Demo admin gate — accepts literal admin/admin123, signs in to a real
// Supabase admin user under the hood.
const DEMO_USERNAME = "admin";
const DEMO_PASSWORD = "admin123";
const ADMIN_EMAIL = "admin@careeradvisor.app";
const ADMIN_REAL_PASSWORD = "Admin@123!secure";

function AdminLoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (username !== DEMO_USERNAME || password !== DEMO_PASSWORD) {
      toast.error("Invalid admin credentials");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: ADMIN_EMAIL,
      password: ADMIN_REAL_PASSWORD,
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Welcome, Administrator");
    navigate({ to: "/admin" });
  };

  return (
    <div className="min-h-screen grid place-items-center px-4 bg-background">
      <Card className="glass-strong w-full max-w-md p-8 shadow-card animate-fade-up">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-lg bg-gradient-primary grid place-items-center shadow-glow">
            <ShieldCheck className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-semibold">Admin access</h1>
            <p className="text-xs text-muted-foreground">Restricted area</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="u">Username</Label>
            <Input
              id="u"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              autoComplete="username"
            />
          </div>
          <div>
            <Label htmlFor="p">Password</Label>
            <Input
              id="p"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />} Sign in
          </Button>
          <p className="text-xs text-muted-foreground text-center">
            Demo credentials: <code>admin</code> / <code>admin123</code>
          </p>
        </form>
      </Card>
    </div>
  );
}
