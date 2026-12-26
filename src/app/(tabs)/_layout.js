import { useEffect } from "react";
import { AppState } from "react-native";
import { Tabs } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getir } from "../../api";
import { useUyariSayisi, uyariSayisiniYaz } from "../../uyariSayaci";

export default function Sekmeler() {
  const uyariSayisi = useUyariSayisi();

  useEffect(() => {
    let iptal = false;
    let zamanlayici;

    async function cek() {
      try {
        const liste = await getir("/uyarilar");
        if (!iptal) uyariSayisiniYaz(Array.isArray(liste) ? liste.length : 0);
      } catch {
        // Rozet bir sonraki başarılı okumada güncellenir.
      }
    }

    function baslat() {
      cek();
      clearInterval(zamanlayici);
      zamanlayici = setInterval(cek, 30000);
    }

    function durdur() {
      clearInterval(zamanlayici);
    }

    baslat();
    const abonelik = AppState.addEventListener("change", (durum) => {
      if (durum === "active") baslat();
      else durdur();
    });

    return () => {
      iptal = true;
      durdur();
      abonelik.remove();
    };
  }, []);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#0F7A45",
        tabBarInactiveTintColor: "#64748B",
        tabBarLabelStyle: { fontSize: 12, fontWeight: "600" },
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopColor: "#E2E8F0",
          height: 64,
          paddingTop: 6,
          paddingBottom: 8,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Panel",
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="view-dashboard-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="harita"
        options={{
          title: "Harita",
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="map-marker-path" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="raporlar"
        options={{
          title: "Raporlar",
          tabBarBadge: uyariSayisi > 0 ? uyariSayisi : undefined,
          tabBarBadgeStyle: { backgroundColor: "#DC2626", color: "#FFFFFF", fontSize: 11 },
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="bell-alert-outline" color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
