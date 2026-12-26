import { View, Text, StyleSheet } from "react-native";
import { dolulukRengi, durumRengi, DURUM_ETIKET, TUR_ETIKET, yuzdeYazi, zamanYazi } from "./metin";

export function OzetKart({ etiket, deger, renk, alt }) {
  return (
    <View style={[stiller.kart, { borderTopColor: renk }]}>
      <Text style={stiller.etiket}>{etiket}</Text>
      <Text style={[stiller.deger, { color: renk }]}>{deger}</Text>
      {alt ? <Text style={stiller.alt}>{alt}</Text> : null}
    </View>
  );
}

export function DolulukBar({ doluluk, esik }) {
  const genislik = doluluk == null ? 0 : Math.max(0, Math.min(100, Number(doluluk)));
  return (
    <View style={stiller.iz}>
      <View
        style={[
          stiller.dolu,
          { width: `${genislik}%`, backgroundColor: dolulukRengi(doluluk, esik) },
        ]}
      />
    </View>
  );
}

export function KutuSatiri({ kutu, esik }) {
  const kritik = kutu.durum === "toplanmalı";
  const renk = durumRengi(kutu.durum);
  return (
    <View style={stiller.satir}>
      <View style={stiller.satirUst}>
        <View style={{ flex: 1 }}>
          <Text style={stiller.ad}>{kutu.ad}</Text>
          <Text style={stiller.meta}>
            {TUR_ETIKET[kutu.tur] || kutu.tur}
            {" · "}
            {kutu.gercek === 1 ? "Gerçek" : "Sanal"}
          </Text>
        </View>
        {kritik ? (
          <View style={stiller.rozet}>
            <Text style={stiller.rozetYazi}>Kritik</Text>
          </View>
        ) : (
          <View style={[stiller.durum, { backgroundColor: `${renk}1A` }]}>
            <Text style={[stiller.durumYazi, { color: renk }]}>
              {DURUM_ETIKET[kutu.durum] || kutu.durum}
            </Text>
          </View>
        )}
      </View>
      <View style={stiller.yuzdeSatir}>
        <Text style={[stiller.yuzde, { color: dolulukRengi(kutu.doluluk, esik) }]}>
          {kutu.doluluk == null ? "—" : `%${yuzdeYazi(kutu.doluluk)}`}
        </Text>
        <Text style={stiller.zaman}>{zamanYazi(kutu.zaman)}</Text>
      </View>
      <DolulukBar doluluk={kutu.doluluk} esik={esik} />
    </View>
  );
}

const stiller = StyleSheet.create({
  kart: {
    width: 132,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    borderTopWidth: 4,
    marginRight: 10,
  },
  etiket: { color: "#64748B", fontSize: 12, fontWeight: "600" },
  deger: { fontSize: 28, fontWeight: "800", marginTop: 4 },
  alt: { color: "#94A3B8", fontSize: 11, marginTop: 2 },
  iz: {
    height: 8,
    borderRadius: 99,
    backgroundColor: "#E2E8F0",
    overflow: "hidden",
    marginTop: 8,
  },
  dolu: { height: "100%", borderRadius: 99 },
  satir: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
  satirUst: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  ad: { fontSize: 16, fontWeight: "700", color: "#0F172A" },
  meta: { color: "#64748B", marginTop: 2, fontSize: 13 },
  rozet: {
    backgroundColor: "#DC2626",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  rozetYazi: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  durum: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  durumYazi: { fontSize: 12, fontWeight: "700" },
  yuzdeSatir: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginTop: 12,
  },
  yuzde: { fontSize: 20, fontWeight: "800" },
  zaman: { color: "#64748B", fontSize: 12 },
});
