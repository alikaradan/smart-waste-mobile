export const TUR_ETIKET = {
  genel: "Genel atık",
  geri_donusum: "Geri dönüşüm",
  organik: "Organik",
  cam_metal: "Cam / metal",
};

export const DURUM_ETIKET = {
  "toplanmalı": "Toplanmalı",
  normal: "Normal",
  "veri yok": "Veri yok",
};

export const TOPLAMA_ETIKET = {
  dogrulandi: "Doğrulandı",
  sensor: "Sensör",
  dogrulanmadi: "Doğrulanmadı",
};

export function durumRengi(durum) {
  if (durum === "toplanmalı") return "#DC2626";
  if (durum === "veri yok") return "#94A3B8";
  return "#16A34A";
}

export function dolulukRengi(doluluk, esik) {
  if (doluluk == null) return "#CBD5E1";
  if (doluluk >= esik) return "#DC2626";
  if (doluluk >= esik * 0.55) return "#D97706";
  return "#16A34A";
}

export function yuzdeYazi(deger, basamak = 1) {
  if (deger == null || Number.isNaN(Number(deger))) return "—";
  const sayi = Number(deger);
  const sabit = Number.isInteger(sayi) ? String(sayi) : sayi.toFixed(basamak);
  return sabit.replace(".", ",");
}

export function zamanYazi(iso) {
  if (!iso) return "Ölçüm yok";
  const [tarih, saat = ""] = String(iso).split("T");
  const parca = tarih.split("-");
  if (parca.length !== 3) return String(iso);
  return `${parca[2]}.${parca[1]}.${parca[0]} ${saat.slice(0, 5)}`.trim();
}

export function sureYazi(saniye) {
  if (saniye == null || Number.isNaN(Number(saniye))) return "—";
  const toplamDk = Math.round(Number(saniye) / 60);
  if (toplamDk < 60) return `${toplamDk} dk`;
  const saat = Math.floor(toplamDk / 60);
  const dk = toplamDk % 60;
  return dk ? `${saat} sa ${dk} dk` : `${saat} sa`;
}

export function mesafeYazi(metre) {
  if (metre == null || Number.isNaN(Number(metre))) return "—";
  const m = Number(metre);
  if (m < 1000) return `${Math.round(m)} m`;
  return `${(m / 1000).toFixed(1).replace(".", ",")} km`;
}

export function kutuSirala(a, b) {
  const puan = (kutu) =>
    kutu.durum === "toplanmalı" ? 0 : kutu.durum === "normal" ? 1 : 2;
  const fark = puan(a) - puan(b);
  if (fark) return fark;
  return (b.doluluk ?? -1) - (a.doluluk ?? -1);
}
