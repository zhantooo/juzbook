import type { PracticeFiles } from "@/lib/practice/types";

export type SharedCode = { lang: string; files: PracticeFiles; database?: string };

/** Код сілтеменің # бөлігінде жүреді: ол серверге жіберілмейді */
export function encodeShare(value: SharedCode): string {
  let binary = "";
  new TextEncoder().encode(JSON.stringify(value)).forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeShare(hash: string): SharedCode | null {
  try {
    const binary = atob(hash.replace(/-/g, "+").replace(/_/g, "/"));
    const value = JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)))) as SharedCode;
    const valid = typeof value?.lang === "string" && value.files && Object.values(value.files).every((code) => typeof code === "string");
    return valid ? value : null;
  } catch {
    return null;
  }
}
