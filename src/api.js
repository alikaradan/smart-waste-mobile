const VARSAYILAN =
  "https://api-production-c832bc00.up.railway.app";

export const API_ADRESI =
  process.env.EXPO_PUBLIC_ATIK_API_ADRESI || VARSAYILAN;

export async function getir(yol) {
  let cevap;
  try {
    cevap = await fetch(`${API_ADRESI}${yol}`);
  } catch {
    const hata = new Error("Sunucuya ulaşılamadı. Bağlantını kontrol et.");
    hata.ag = true;
    throw hata;
  }

  const metin = await cevap.text();
  let veri = null;
  if (metin) {
    try {
      veri = JSON.parse(metin);
    } catch {
      veri = null;
    }
  }

  if (!cevap.ok) {
    const hata = new Error(hataMetni(veri, cevap.status));
    hata.status = cevap.status;
    throw hata;
  }

  return veri;
}

function hataMetni(veri, status) {
  const detail = veri && veri.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    const ilk = detail[0];
    if (ilk && typeof ilk.msg === "string") return ilk.msg;
  }
  return `İstek başarısız (${status})`;
}
