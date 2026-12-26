import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { getir } from "../../api";
import { HARITA_HTML } from "../../haritaHtml";
import {
  DURUM_ETIKET,
  TUR_ETIKET,
  mesafeYazi,
  sureYazi,
  yuzdeYazi,
  zamanYazi,
} from "../../metin";

export default function Harita() {
  const kenar = useSafeAreaInsets();
  const webRef = useRef(null);
  const hazir = useRef(false);
  const sonPaket = useRef(null);
  const sigdir = useRef(true);
  const kaynak = useMemo(() => ({ html: HARITA_HTML }), []);

  const [kutular, setKutular] = useState([]);
  const [sinir, setSinir] = useState(null);
  const [yollar, setYollar] = useState(null);
  const [kapilar, setKapilar] = useState([]);
  const [rota, setRota] = useState(null);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [rotaYukleniyor, setRotaYukleniyor] = useState(false);
  const [hata, setHata] = useState("");
  const [haritaHata, setHaritaHata] = useState("");

  const paket = useMemo(
    () => ({
      sinir,
      yollar,
      kapilar,
      kutular: kutular.map((kutu) => ({
        ...kutu,
        durumEtiket: DURUM_ETIKET[kutu.durum] || kutu.durum,
        turEtiket: TUR_ETIKET[kutu.tur] || kutu.tur,
        zamanEtiket: zamanYazi(kutu.zaman),
      })),
      cizgi: rota?.cizgi || [],
      sigdir: sigdir.current,
    }),
    [sinir, yollar, kapilar, kutular, rota]
  );

  const gonder = useCallback((veri) => {
    sonPaket.current = veri;
    if (!hazir.current) return;
    const json = JSON.stringify(veri)
      .replace(/\u2028/g, "\\u2028")
      .replace(/\u2029/g, "\\u2029");
    webRef.current?.injectJavaScript(`window.guncelle && window.guncelle(${json}); true;`);
  }, []);

  useEffect(() => {
    gonder(paket);
  }, [paket, gonder]);

  useEffect(() => {
    let iptal = false;
    async function yukle() {
      setYukleniyor(true);
      try {
        const [kutuCevap, sinirCevap, yolCevap, kapiCevap] = await Promise.all([
          getir("/kutular"),
          getir("/kampus-siniri"),
          getir("/yol-agi"),
          getir("/kapilar"),
        ]);
        if (iptal) return;
        sigdir.current = true;
        setKutular(Array.isArray(kutuCevap) ? kutuCevap : []);
        setSinir(sinirCevap);
        setYollar(Array.isArray(yolCevap?.yollar) ? yolCevap.yollar : []);
        setKapilar(Array.isArray(kapiCevap) ? kapiCevap : []);
        setHata("");
      } catch (err) {
        if (!iptal) setHata(err.message || "Harita verisi alınamadı");
      } finally {
        if (!iptal) setYukleniyor(false);
      }
    }
    yukle();
    return () => {
      iptal = true;
    };
  }, []);

  useEffect(() => {
    const zamanlayici = setTimeout(() => {
      if (!hazir.current) setHaritaHata("Harita açılamadı. İnternet bağlantısını kontrol et.");
    }, 12000);
    return () => clearTimeout(zamanlayici);
  }, []);

  async function rotayiCiz() {
    setRotaYukleniyor(true);
    setHata("");
    try {
      const cevap = await getir("/rota");
      sigdir.current = false;
      setRota(cevap);
    } catch (err) {
      setHata(err.message || "Rota hesaplanamadı");
    } finally {
      setRotaYukleniyor(false);
    }
  }

  async function yenileKutular() {
    try {
      const kutuCevap = await getir("/kutular");
      sigdir.current = false;
      setKutular(Array.isArray(kutuCevap) ? kutuCevap : []);
      setHata("");
    } catch (err) {
      setHata(err.message || "Kutular yenilenemedi");
    }
  }

  const verim = rota?.verimlilik;

  return (
    <View style={stiller.ekran}>
      <WebView
        ref={webRef}
        style={stiller.harita}
        originWhitelist={["*"]}
        source={kaynak}
        javaScriptEnabled
        domStorageEnabled
        setSupportMultipleWindows={false}
        onMessage={(olay) => {
          try {
            const mesaj = JSON.parse(olay.nativeEvent.data);
            if (mesaj.hata) {
              setHaritaHata(mesaj.hata);
              return;
            }
            if (mesaj.hazir) {
              hazir.current = true;
              setHaritaHata("");
              if (sonPaket.current) gonder(sonPaket.current);
            }
          } catch {
            // Harita dışı mesajlar yok sayılır.
          }
        }}
      />

      <View style={[stiller.ust, { top: kenar.top + 10 }]}>
        <View>
          <Text style={stiller.baslik}>Harita ve rota</Text>
          <Text style={stiller.alt}>Kırmızı toplanmalı · yeşil normal · gri veri yok</Text>
        </View>
        <Pressable style={stiller.yenile} onPress={yenileKutular}>
          <Text style={stiller.yenileYazi}>Yenile</Text>
        </Pressable>
      </View>

      {yukleniyor ? (
        <View style={stiller.ortala}>
          <ActivityIndicator color="#0F7A45" />
        </View>
      ) : null}

      <View style={stiller.altKart}>
        {haritaHata ? <Text style={stiller.hata}>{haritaHata}</Text> : null}
        {hata ? <Text style={stiller.hata}>{hata}</Text> : null}
        <Pressable
          style={[stiller.dugme, rotaYukleniyor && stiller.dugmePasif]}
          onPress={rotayiCiz}
          disabled={rotaYukleniyor}
        >
          {rotaYukleniyor ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={stiller.dugmeYazi}>Rotayı optimize et</Text>
          )}
        </Pressable>
        {rota ? <RotaOzeti rota={rota} verim={verim} /> : null}
      </View>
    </View>
  );
}

function RotaOzeti({ rota, verim }) {
  return (
    <View style={stiller.ozet}>
      {rota.mesaj ? <Text style={stiller.mesaj}>{rota.mesaj}</Text> : null}
      <Text style={stiller.ozetSatir}>
        {rota.kapi?.ad || "Kapı seçilmedi"}
        {" · "}
        {rota.kutu_sayisi} durak
        {" · "}
        {sureYazi(rota.toplam_sure_sn)}
        {" · "}
        {mesafeYazi(rota.toplam_mesafe_m)}
      </Text>
      <Text style={stiller.ozetAlt}>
        {rota.yontem === "kus_ucusu" ? "Kuş uçuşu yedeği" : "Kampüs yolları"}
        {verim?.sure_verimliligi_yuzde == null
          ? ""
          : ` · verimlilik %${yuzdeYazi(verim.sure_verimliligi_yuzde)} (hedef %${verim.hedef_yuzde})`}
      </Text>
      {rota.duraklar?.length ? (
        <ScrollView style={{ maxHeight: 92 }} nestedScrollEnabled>
          {rota.duraklar.map((durak) => (
            <Text key={durak.kutu_id} style={stiller.durak}>
              {durak.sira}. {durak.ad} · %{yuzdeYazi(durak.doluluk)}
            </Text>
          ))}
        </ScrollView>
      ) : null}
      {rota.uyarilar?.length ? (
        <Text style={stiller.uyari}>{rota.uyarilar.join(" ")}</Text>
      ) : null}
    </View>
  );
}

const stiller = StyleSheet.create({
  ekran: { flex: 1, backgroundColor: "#E7F0EA" },
  harita: { flex: 1, backgroundColor: "#E7F0EA" },
  ust: {
    position: "absolute",
    left: 12,
    right: 12,
    backgroundColor: "rgba(255,255,255,0.96)",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  baslik: { fontSize: 16, fontWeight: "800", color: "#0F172A" },
  alt: { color: "#64748B", fontSize: 12, marginTop: 2, maxWidth: 230 },
  yenile: { backgroundColor: "#0F3D2E", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
  yenileYazi: { color: "#FFFFFF", fontWeight: "700" },
  ortala: {
    position: "absolute",
    top: "45%",
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    padding: 12,
    borderRadius: 12,
  },
  altKart: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 12,
  },
  dugme: {
    backgroundColor: "#6D28D9",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
  },
  dugmePasif: { opacity: 0.7 },
  dugmeYazi: { color: "#FFFFFF", fontWeight: "800", fontSize: 16 },
  hata: { color: "#B91C1C", marginBottom: 8, fontWeight: "600" },
  ozet: { marginTop: 10 },
  mesaj: { color: "#0F172A", fontWeight: "700", marginBottom: 4 },
  ozetSatir: { color: "#0F172A", fontWeight: "600" },
  ozetAlt: { color: "#64748B", marginTop: 2, fontSize: 12 },
  durak: { color: "#334155", marginTop: 3, fontSize: 13 },
  uyari: { color: "#B45309", marginTop: 6, fontSize: 12 },
});
