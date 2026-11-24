import { ImageResponse } from "next/og";
import { getPublicSharedDocument } from "@/core/share/public";
import { SHARE_KIND_LABELS } from "@/core/share/document";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-dynamic";

/** Baixa a logo do cliente como data URI (PNG/JPG); qualquer problema = sem logo. */
async function logoDataUri(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    const type = res.headers.get("content-type")?.split(";")[0] ?? "";
    if (!res.ok || !/^image\/(png|jpe?g)$/.test(type)) return null;
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.length > 2_000_000) return null;
    return `data:${type};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}

/**
 * Preview do link do orçamento/pedido (WhatsApp, etc.): logo e nome da
 * EMPRESA que enviou — nunca a marca da plataforma. Link inválido/expirado
 * cai num cartão neutro, sem expor nada.
 */
export default async function Image({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const found = await getPublicSharedDocument(token);
  const doc = found?.doc;
  const logo = doc?.issuerLogoUrl ? await logoDataUri(doc.issuerLogoUrl) : null;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 32,
        background: "white",
      }}
    >
      {logo && (
        <img
          src={logo}
          width={300}
          height={300}
          alt=""
          style={{ width: 300, height: 300, borderRadius: 150, objectFit: "cover" }}
        />
      )}
      {doc && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <div style={{ fontSize: 64, fontWeight: 700, color: "#111827", textAlign: "center" }}>
            {doc.issuerName}
          </div>
          <div style={{ fontSize: 36, color: "#6b7280" }}>
            {SHARE_KIND_LABELS[doc.kind]}
            {doc.number ? ` nº ${doc.number}` : ""}
          </div>
        </div>
      )}
    </div>,
    { ...size },
  );
}
