export const HARITA_HTML = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    html, body, #map { height: 100%; margin: 0; padding: 0; background: #E7F0EA; }
    .leaflet-popup-content { margin: 10px 12px; font-family: -apple-system, Segoe UI, sans-serif; font-size: 14px; line-height: 1.35; }
    .leaflet-popup-content b { font-size: 15px; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    var harita, sinir, yollar, pinler, kapilar, rotaCizgi, ilk = true;

    function kacis(metin) {
      return String(metin == null ? "" : metin).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    }

    function bildir(olay) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify(olay));
      }
    }

    function hazirla() {
      if (typeof L === "undefined") {
        bildir({ hazir: false, hata: "Harita kütüphanesi yüklenemedi" });
        return;
      }
      harita = L.map("map", { zoomControl: true, attributionControl: true }).setView([40.9517, 29.3906], 16);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap"
      }).addTo(harita);
      sinir = L.layerGroup().addTo(harita);
      yollar = L.layerGroup().addTo(harita);
      rotaCizgi = L.layerGroup().addTo(harita);
      pinler = L.layerGroup().addTo(harita);
      kapilar = L.layerGroup().addTo(harita);
      setTimeout(function () { harita.invalidateSize(); }, 250);
      bildir({ hazir: true });
    }

    window.guncelle = function (veri) {
      if (!harita) return;
      if (veri.sinir) {
        sinir.clearLayers();
        L.geoJSON(veri.sinir, {
          style: { color: "#0F3D2E", weight: 2, fillColor: "#15803D", fillOpacity: 0.06 }
        }).addTo(sinir);
      }
      if (veri.yollar) {
        yollar.clearLayers();
        veri.yollar.forEach(function (yol) {
          if (!yol.cizgi || !yol.cizgi.length) return;
          L.polyline(yol.cizgi, { color: "#64748B", weight: 3, opacity: 0.75 }).addTo(yollar);
        });
      }
      kapilar.clearLayers();
      (veri.kapilar || []).forEach(function (kapi) {
        L.circleMarker([kapi.enlem, kapi.boylam], {
          radius: 7, color: "#1E3A8A", weight: 2, fillColor: "#60A5FA", fillOpacity: 1
        }).bindPopup("<b>" + kacis(kapi.ad) + "</b><br>Giriş / çıkış kapısı").addTo(kapilar);
      });
      pinler.clearLayers();
      var noktalar = [];
      (veri.kutular || []).forEach(function (kutu) {
        var renk = kutu.durum === "toplanmalı" ? "#DC2626" : kutu.durum === "veri yok" ? "#94A3B8" : "#16A34A";
        var doluluk = kutu.doluluk == null ? "Ölçüm yok" : kutu.doluluk + "%";
        var html = "<b>" + kacis(kutu.ad) + "</b><br>" +
          kacis(kutu.durumEtiket) + " · " + kacis(doluluk) + "<br>" +
          kacis(kutu.turEtiket) + " · " + (kutu.gercek ? "Gerçek kutu" : "Sanal kutu") + "<br>" +
          kacis(kutu.zamanEtiket);
        L.circleMarker([kutu.enlem, kutu.boylam], {
          radius: 10, color: "#ffffff", weight: 2, fillColor: renk, fillOpacity: 0.95
        }).bindPopup(html).addTo(pinler);
        noktalar.push([kutu.enlem, kutu.boylam]);
      });
      rotaCizgi.clearLayers();
      if (veri.cizgi && veri.cizgi.length > 1) {
        var cizgi = L.polyline(veri.cizgi, { color: "#6D28D9", weight: 5, opacity: 0.92 }).addTo(rotaCizgi);
        harita.fitBounds(cizgi.getBounds(), { padding: [36, 36] });
      } else if (veri.sigdir && noktalar.length) {
        harita.fitBounds(noktalar, { padding: [36, 36] });
      }
      ilk = false;
      setTimeout(function () { harita.invalidateSize(); }, 200);
    };

    hazirla();
  </script>
</body>
</html>`;
