/** Erros de sessão morta — limpar cookie e seguir sem travar a request. */
export function isSessaoInvalida(error: { message?: string; code?: string } | null) {
  if (!error) return false;
  const code = (error.code ?? "").toLowerCase();
  const msg = (error.message ?? "").toLowerCase();
  return (
    code.includes("refresh_token") ||
    msg.includes("refresh token") ||
    msg.includes("invalid refresh") ||
    msg.includes("session not found")
  );
}
