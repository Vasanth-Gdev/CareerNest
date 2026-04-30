import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Search, ChevronLeft, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/admin/users")({
  component: AdminUsers,
});

interface ProfileRow {
  user_id: string;
  full_name: string | null;
  email: string | null;
  education_level: string | null;
  field_of_study: string | null;
  location: string | null;
  created_at: string;
}

const PAGE_SIZE = 25;

function AdminUsers() {
  const [rows, setRows] = useState<ProfileRow[]>([]);
  const [roles, setRoles] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    (async () => {
      const [{ data: profiles }, { data: roleRows }] = await Promise.all([
        supabase
        .from("profiles")
        .select("user_id,full_name,email,education_level,field_of_study,location,created_at")
        .order("created_at", { ascending: false })
        .limit(2000),
        supabase.from("user_roles").select("user_id, role"),
      ]);
      setRows((profiles ?? []) as ProfileRow[]);
      const roleMap: Record<string, string[]> = {};
      (roleRows ?? []).forEach((r) => {
        roleMap[r.user_id] = [...(roleMap[r.user_id] ?? []), r.role];
      });
      setRoles(roleMap);
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (term) {
        const hay = `${r.full_name ?? ""} ${r.email ?? ""} ${r.location ?? ""}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      if (roleFilter !== "all") {
        const userRoles = roles[r.user_id] ?? [];
        if (!userRoles.includes(roleFilter)) return false;
      }
      return true;
    });
  }, [rows, roles, q, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // Stats
  const totalUsers = rows.length;
  const newThisWeek = rows.filter(
    (r) => Date.now() - new Date(r.created_at).getTime() < 7 * 24 * 60 * 60 * 1000,
  ).length;
  const adminCount = Object.values(roles).filter((rs) => rs.includes("admin")).length;

  return (
    <div className="space-y-4 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold">Users</h1>
        <p className="text-sm text-muted-foreground">
          {filtered.length} of {totalUsers} users · read-only
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="glass p-4">
          <div className="text-xs text-muted-foreground">Total users</div>
          <div className="text-2xl font-bold">{totalUsers.toLocaleString()}</div>
        </Card>
        <Card className="glass p-4">
          <div className="text-xs text-muted-foreground">New (last 7 days)</div>
          <div className="text-2xl font-bold">{newThisWeek.toLocaleString()}</div>
        </Card>
        <Card className="glass p-4">
          <div className="text-xs text-muted-foreground">Admins</div>
          <div className="text-2xl font-bold">{adminCount.toLocaleString()}</div>
        </Card>
      </div>

      <Card className="glass p-3 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, email, location…"
            className="pl-9"
          />
        </div>
        <Select
          value={roleFilter}
          onValueChange={(v) => {
            setRoleFilter(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All roles" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
            <SelectItem value="counselor">Counselor</SelectItem>
            <SelectItem value="student">Student</SelectItem>
          </SelectContent>
        </Select>
      </Card>

      <Card className="glass-strong p-0 overflow-hidden">
        {loading ? (
          <div className="grid place-items-center py-12">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Roles</TableHead>
                <TableHead>Education</TableHead>
                <TableHead>Field</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageRows.map((r) => (
                <TableRow key={r.user_id}>
                  <TableCell className="font-medium">{r.full_name ?? "—"}</TableCell>
                  <TableCell className="text-xs">{r.email ?? "—"}</TableCell>
                  <TableCell>
                    <div className="flex gap-1 flex-wrap">
                      {(roles[r.user_id] ?? ["student"]).map((role) => (
                        <Badge
                          key={role}
                          variant={role === "admin" ? "default" : "secondary"}
                          className="text-[10px]"
                        >
                          {role}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs">{r.education_level ?? "—"}</TableCell>
                  <TableCell className="text-xs">{r.field_of_study ?? "—"}</TableCell>
                  <TableCell className="text-xs">{r.location ?? "—"}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(r.created_at).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))}
              {pageRows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-xs text-muted-foreground py-8">
                    No users match your filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          <div className="flex items-center justify-between p-3 border-t border-border/40">
            <span className="text-xs text-muted-foreground">
              Page {safePage} of {totalPages}
            </span>
            <div className="flex gap-1">
              <Button
                size="icon"
                variant="ghost"
                disabled={safePage <= 1}
                onClick={() => setPage(safePage - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                disabled={safePage >= totalPages}
                onClick={() => setPage(safePage + 1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
          </>
        )}
      </Card>
    </div>
  );
}
