import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getir } from "../../api";
import { KutuSatiri, OzetKart } from "../../bilesenler";
import { DURUM_ETIKET, TOPLAMA_ETIKET, kutuSirala, yuzdeYazi, zamanYazi } from "../../metin";
import { uyariSayisiniYaz } from "../../uyariSayaci";

export default function Panel() {
  const kenar = useSafeAreaInsets();
  const [kutular, setKutular] = useState([]);
  const [esik, setEsik] = useState(70);
  const [hata, setHata] = useState("");
  const [yukleniyor, setYukleniyor] = useState(true);
  const [yenileniyor, setYenileniyor] = useState(false);
  const [secili, setSecili] = useState(null);
  const [gecmis, setGecmis] = useState(null);
  const [gecmisHata, setGecmisHata] = useState("");
  const [gecmisYukleniyor, setGecmisYukleniyor] = useState(false);

  const yukle = useCallback(async (sessiz) => {
    if (!sessiz) setYenileniyor(true);
    try {
      const [kutuCevap, ayarCevap] = await Promise.all([
        getir("/kutular"),
        getir("/ayarlar"),
      ]);
      const liste = Array.isArray(kutuCevap) ? [...kutuCevap].sort(kutuSirala) : [];
      setKutular(liste);
      setEsik(Number(ayarCevap?.esik) || 70);
      uyariSayisiniYaz(liste.filter((kutu) => kutu.durum === "toplanmalı").length);
      setHata("");
    } catch (err) {
      setHata(err.message || "Veri alınamadı");
    } finally {
      setYukleniyor(false);
      setYenileniyor(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      yukle(true);
      const zamanlayici = setInterval(() => yukle(true), 30000);
      return () => clearInterval(zamanlayici);
    }, [yukle])
  );

  async function ac(kutu) {
    setSecili(kutu);
    setGecmis(null);
    setGecmisHata("");
    setGecmisYukleniyor(true);
    try {
      const cevap = await getir(`/kutular/${encodeURIComponent(kutu.kutu_id)}/gecmis`);
      setGecmis(cevap);
    } catch (err) {
      setGecmisHata(err.message || "Geçmiş alınamadı");
    } finally {
      setGecmisYukleniyor(false);
    }
  }

  const toplanmali = kutular.filter((kutu) => kutu.durum === "toplanmalı").length;
  const normal = kutular.filter((kutu) => kutu.durum === "normal").length;
  const veriYok = kutular.filter((kutu) => kutu.durum === "veri yok").length;

  return (
    <View style={stiller.ekran}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 28 }}
        refreshControl={
          <RefreshControl
            refreshing={yenileniyor}
            onRefresh={() => yukle(false)}
            tintColor="#FFFFFF"
            colors={["#0F7A45"]}
            progressViewOffset={kenar.top}
          />
        }
      >
        <View style={[stiller.ust, { paddingTop: kenar.top + 16 }]}>
          <Text style={stiller.kicker}>Akıllı kampüs atık toplama</Text>
          <Text style={stiller.baslik}>Canlı doluluk</Text>
          <Text style={stiller.alt}>Uyarı eşiği %{esik}. Aşağı çekerek yenile.</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={stiller.kartSerit}>
            <OzetKart etiket="Toplam kutu" deger={String(kutular.length)} renk="#0F172A" />
            <OzetKart
              etiket="Toplanmalı"
              deger={String(toplanmali)}
              renk="#DC2626"
              alt={toplanmali ? "Eşik aşıldı" : "Kritik yok"}
            />
            <OzetKart etiket="Normal" deger={String(normal)} renk="#16A34A" />
            <OzetKart etiket="Veri yok" deger={String(veriYok)} renk="#64748B" />
          </ScrollView>
        </View>

        <View style={stiller.govde}>
          {yukleniyor ? <ActivityIndicator color="#0F7A45" style={{ marginTop: 32 }} /> : null}
          {hata ? (
            <Pressable style={stiller.hataKutu} onPress={() => yukle(false)}>
              <Text style={stiller.hata}>{hata}</Text>
              <Text style={stiller.hataAlt}>Yeniden dene</Text>
            </Pressable>
          ) : null}
          {kutular.map((kutu) => (
            <Pressable key={kutu.kutu_id} onPress={() => ac(kutu)}>
              <KutuSatiri kutu={kutu} esik={esik} />
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <Modal visible={!!secili} animationType="slide" transparent onRequestClose={() => setSecili(null)}>
        <Pressable style={stiller.perde} onPress={() => setSecili(null)}>
          <Pressable style={stiller.sayfa} onPress={() => {}}>
            {secili ? (
              <>
                <Text style={stiller.sayfaBaslik}>{secili.ad}</Text>
                <Text style={stiller.sayfaMeta}>
                  {DURUM_ETIKET[secili.durum] || secili.durum}
                  {" · "}
                  {secili.doluluk == null ? "ölçüm yok" : `%${yuzdeYazi(secili.doluluk)}`}
                </Text>
                <Text style={stiller.sayfaMeta}>Son ölçüm: {zamanYazi(secili.zaman)}</Text>
                <Text style={stiller.sayfaMeta}>
                  Son toplama:{" "}
                  {secili.son_toplama
                    ? `${zamanYazi(secili.son_toplama.zaman)} · ${
                        TOPLAMA_ETIKET[secili.son_toplama.durum] || secili.son_toplama.durum
                      }`
                    : "son 24 saatte yok"}
                </Text>
                <Text style={stiller.grafikBaslik}>Son 24 saat</Text>
                {gecmisYukleniyor ? <ActivityIndicator color="#0F7A45" /> : null}
                {gecmisHata ? <Text style={stiller.hata}>{gecmisHata}</Text> : null}
                {gecmis && gecmis.olcum_sayisi === 0 ? (
                  <Text style={stiller.sayfaMeta}>Bu aralıkta ölçüm yok.</Text>
                ) : null}
                {gecmis?.olcumler?.length ? <MiniGrafik olcumler={gecmis.olcumler} esik={esik} /> : null}
                <Pressable style={stiller.kapat} onPress={() => setSecili(null)}>
                  <Text style={stiller.kapatYazi}>Kapat</Text>
                </Pressable>
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function MiniGrafik({ olcumler, esik }) {
  const son = olcumler.slice(-24);
  return (
    <View style={stiller.grafik}>
      {son.map((olcum) => {
        const yukseklik = Math.max(4, Math.round((Number(olcum.doluluk) / 100) * 72));
        const renk = Number(olcum.doluluk) >= esik ? "#DC2626" : "#16A34A";
        return (
          <View key={olcum.id} style={stiller.cubukAlani}>
            <View style={[stiller.cubuk, { height: yukseklik, backgroundColor: renk }]} />
          </View>
        );
      })}
    </View>
  );
}

const stiller = StyleSheet.create({
  ekran: { flex: 1, backgroundColor: "#F4F7F5" },
  ust: {
    backgroundColor: "#0F3D2E",
    paddingHorizontal: 20,
    paddingBottom: 22,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  kicker: { color: "#A7F3D0", fontSize: 13, fontWeight: "600" },
  baslik: { color: "#FFFFFF", fontSize: 30, fontWeight: "800", marginTop: 4 },
  alt: { color: "#D1FAE5", marginTop: 6, marginBottom: 16 },
  kartSerit: { marginHorizontal: -4 },
  govde: { padding: 16 },
  hataKutu: {
    backgroundColor: "#FEF2F2",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  hata: { color: "#B91C1C", fontWeight: "700" },
  hataAlt: { color: "#B91C1C", marginTop: 4 },
  perde: { flex: 1, backgroundColor: "rgba(15,23,42,0.45)", justifyContent: "flex-end" },
  sayfa: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 28,
  },
  sayfaBaslik: { fontSize: 22, fontWeight: "800", color: "#0F172A" },
  sayfaMeta: { color: "#475569", marginTop: 6 },
  grafikBaslik: { marginTop: 16, marginBottom: 8, fontWeight: "700", color: "#0F172A" },
  grafik: { flexDirection: "row", alignItems: "flex-end", height: 80, gap: 3 },
  cubukAlani: { flex: 1, justifyContent: "flex-end" },
  cubuk: { borderRadius: 4, width: "100%" },
  kapat: {
    marginTop: 18,
    backgroundColor: "#0F3D2E",
    borderRadius: 14,
    alignItems: "center",
    paddingVertical: 14,
  },
  kapatYazi: { color: "#FFFFFF", fontWeight: "700" },
});
