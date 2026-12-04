import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeftRight, LogOut, Megaphone, ShieldAlert } from "lucide-react";
import { requireAdmin, NotPlatformAdminError } from "@/core/admin-auth";
import { getSession, mustChangePassword } from "@/core/auth";
import { Button } from "@/components/ui/button";
import { VersionBadge } from "@/components/version-badge";
import { logout } from "@/app/(auth)/actions";
import { recordSessionEntry } from "@/core/login-history";
import { listPendingUserRequestsForAdmin } from "@/core/live-support/queries";
import { SupportNotificationBell } from "@/core/admin/components/support-notification-bell";
import { UnsavedChangesGuard } from "@/components/unsaved-changes-guard";
import { AdminPresenceBeacon } from "@/core/admin/components/admin-presence-beacon";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  await recordSessionEntry(user);
  if (user && mustChangePassword(user)) {
    redirect("/trocar-senha-obrigatoria");
  }

  try {
    await requireAdmin();
  } catch (err) {
    if (err instanceof NotPlatformAdminError) {
      return (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
          <h1 className="text-lg font-semibold">Área restrita</h1>
          <p className="text-muted-foreground max-w-sm text-sm">{err.message}</p>
          <div className="flex gap-2">
            <Button variant="outline" render={<Link href="/" />} nativeButton={false}>
              Voltar ao painel
            </Button>
            <form action={logout}>
              <Button variant="ghost" type="submit">
                Sair
              </Button>
            </form>
          </div>
        </div>
      );
    }
    throw err;
  }

  const pendingRequests = await listPendingUserRequestsForAdmin();

  return (
    <div className="flex min-h-screen flex-1 flex-col">
      {/* Presença: enquanto este painel está aberto e visível, o "Chamar
          suporte" dos usuários enxerga que há alguém online. */}
      <AdminPresenceBeacon />
      <UnsavedChangesGuard />
      <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b bg-zinc-950 px-3 py-3 text-zinc-50 sm:px-4">
        <Link href="/admin" className="flex min-w-0 items-center gap-2 hover:text-zinc-300">
          <ShieldAlert className="h-5 w-5 shrink-0" />
          <span className="truncate font-semibold">BaseERP — Administração da plataforma</span>
        </Link>
        <div className="flex flex-wrap items-center gap-1 sm:gap-3">
          <VersionBadge className="text-zinc-400 hover:bg-zinc-800 hover:text-zinc-50" />
          {/* Botões (não links soltos de texto) pra ficar claro que são
              ações/destinos — "Notificações" com borda por ser a área do
              dono; "Voltar ao app" mais discreto, só no hover. Megafone e
              não sino: o sino ao lado já é o de pedidos de suporte. */}
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/admin/notificacoes" />}
            className="border-zinc-700 bg-zinc-900 text-zinc-100 hover:border-zinc-500 hover:bg-zinc-800 hover:text-zinc-50"
          >
            <Megaphone className="h-4 w-4" />
            <span className="hidden sm:inline">Notificações</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href="/" />}
            className="text-zinc-300 hover:bg-zinc-800 hover:text-zinc-50"
          >
            <ArrowLeftRight className="h-4 w-4" />
            <span className="hidden sm:inline">Voltar ao app</span>
          </Button>
          <SupportNotificationBell initialRequests={pendingRequests} />
          <form action={logout}>
            <Button
              variant="ghost"
              size="icon"
              type="submit"
              aria-label="Sair"
              className="text-zinc-50"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </header>
      <main className="min-w-0 flex-1 bg-zinc-50 p-3 sm:p-4 md:p-6 dark:bg-zinc-900">
        {children}
      </main>
    </div>
  );
}
