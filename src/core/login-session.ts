/**
 * Marca de "esta sessão do navegador já foi registrada no histórico de acessos".
 *
 * O cookie não tem validade (some quando o navegador fecha) e guarda o id da
 * pessoa: entrar de novo no sistema depois de fechar o navegador, ou trocar de
 * conta, gera uma nova linha em `login_events`; navegar e renovar o token, não.
 * O `proxy.ts` é quem decide (só ele pode gravar cookie fora de uma action) e avisa
 * o servidor pelo cabeçalho `x-nova-sessao`, que `recordSessionEntry` consome.
 * Puro (sem `server-only`) para ser testado.
 */
export const LOGIN_SESSION_COOKIE = "acesso_registrado";
export const NEW_SESSION_HEADER = "x-nova-sessao";

/** A sessão atual ainda não foi registrada para esta pessoa? */
export function isNewSession(cookieValue: string | undefined, userId: string): boolean {
  return cookieValue !== userId;
}

export function loginSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };
}
