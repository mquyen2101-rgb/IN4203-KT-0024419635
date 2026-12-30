import { useEffect, useMemo } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { colors, radius } from '../theme';
import type { Homestay } from '../types';
import { distanceKm, SCHOOL } from '../utils/distance';

interface HomestayMapProps {
  homestays: Homestay[];
  onSelectHomestay?: (homestay: Homestay) => void;
}

export default function HomestayMap({
  homestays,
  onSelectHomestay,
}: HomestayMapProps) {
  const html = useMemo(() => {
    const markers = homestays.map((item) => ({
      id: item.id,
      name: item.name,
      area: item.area,
      price: item.price.toLocaleString('vi-VN'),
      lat: item.lat,
      lng: item.lng,
      km: distanceKm(SCHOOL, { lat: item.lat, lng: item.lng }).toFixed(1),
    }));

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; font-family: -apple-system, BlinkMacSystemFont, sans-serif; }
    .name-pin {
      display: inline-block;
      transform: translate(-50%, -50%);
      background: ${colors.brand};
      color: #fff;
      font-weight: 700;
      font-size: 11px;
      padding: 4px 8px;
      border-radius: 999px;
      border: 2px solid #fff;
      box-shadow: 0 2px 6px rgba(0,0,0,0.28);
      white-space: nowrap;
      text-align: center;
    }
    .school-pin {
      display: inline-block;
      transform: translate(-50%, -50%);
      background: ${colors.warm};
      color: #fff;
      font-weight: 700;
      font-size: 11px;
      padding: 5px 9px;
      border-radius: 999px;
      border: 2px solid #fff;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      white-space: nowrap;
    }
    .popup-btn {
      margin-top: 8px;
      width: 100%;
      padding: 7px 10px;
      border: none;
      border-radius: 8px;
      background: ${colors.brand};
      color: #fff;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    const school = ${JSON.stringify(SCHOOL)};
    const items = ${JSON.stringify(markers)};
    const map = L.map('map', { zoomControl: true }).setView([school.lat, school.lng], 11);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '© OpenStreetMap'
    }).addTo(map);

    const bounds = [[school.lat, school.lng]];

    const schoolIcon = L.divIcon({
      className: '',
      html: '<div class="school-pin">ĐH Đồng Tháp</div>',
      iconSize: [0, 0],
      iconAnchor: [0, 0]
    });
    L.marker([school.lat, school.lng], { icon: schoolIcon })
      .addTo(map)
      .bindPopup('<b>Trường ĐH Đồng Tháp</b><br/>Điểm mốc trung tâm');

    function sendSelect(id) {
      const msg = JSON.stringify({ type: 'select', id: id });
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(msg);
      } else if (window.parent) {
        window.parent.postMessage(msg, '*');
      }
    }

    items.forEach(function (h) {
      bounds.push([h.lat, h.lng]);
      const icon = L.divIcon({
        className: '',
        html: '<div class="name-pin">' + h.name + '</div>',
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      });
      const popup =
        '<div style="min-width:150px">' +
        '<div style="font-size:14px;font-weight:700;color:${colors.ink}">' + h.name + '</div>' +
        '<div style="font-size:12px;color:${colors.mute};margin-top:2px">' + h.area + ' • ' + h.km + ' km</div>' +
        '<div style="font-size:13px;font-weight:700;color:${colors.warm};margin-top:4px">' + h.price + ' đ/đêm</div>' +
        '<button class="popup-btn" onclick="sendSelect(\\'' + h.id + '\\')">Xem chi tiết</button>' +
        '</div>';
      L.marker([h.lat, h.lng], { icon: icon }).addTo(map).bindPopup(popup);
    });

    map.fitBounds(bounds, { padding: [36, 36] });
  </script>
</body>
</html>`;
  }, [homestays]);

  const handleMessage = (raw: string) => {
    try {
      const data = JSON.parse(raw);
      if (data?.type === 'select') {
        const found = homestays.find((item) => item.id === data.id);
        if (found && onSelectHomestay) {
          onSelectHomestay(found);
        }
      }
    } catch {
      // Bỏ qua thông điệp không hợp lệ
    }
  };

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const listener = (event: MessageEvent) => {
      if (typeof event.data === 'string') {
        handleMessage(event.data);
      }
    };
    window.addEventListener('message', listener);
    return () => window.removeEventListener('message', listener);
  }, [homestays, onSelectHomestay]);

  if (Platform.OS === 'web') {
    return (
      <View style={styles.mapContainer}>
        <iframe
          title="Bản đồ homestay"
          srcDoc={html}
          style={{ width: '100%', height: '100%', border: 0 }}
        />
      </View>
    );
  }

  return (
    <View style={styles.mapContainer}>
      <WebView
        originWhitelist={['*']}
        source={{ html }}
        style={styles.webView}
        javaScriptEnabled
        domStorageEnabled
        onMessage={(event) => handleMessage(event.nativeEvent.data)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  mapContainer: {
    height: 250,
    borderRadius: radius.card,
    overflow: 'hidden',
    backgroundColor: colors.brandSoft,
    borderWidth: 1,
    borderColor: colors.border,
  },
  webView: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
