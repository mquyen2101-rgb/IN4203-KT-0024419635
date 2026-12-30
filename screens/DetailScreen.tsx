import {
  Alert,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors, radius, space } from '../theme';
import type { RootStackParamList } from '../types';
import { distanceKm, SCHOOL } from '../utils/distance';

type Props = NativeStackScreenProps<RootStackParamList, 'Detail'>;

export default function DetailScreen({ route, navigation }: Props) {
  const { homestay } = route.params;

  const distance = distanceKm(SCHOOL, {
    lat: homestay.lat,
    lng: homestay.lng,
  });

  const openGoogleMaps = async () => {
    const url = `https://www.google.com/maps/search/?api=1&query=${homestay.lat},${homestay.lng}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Lỗi', 'Không thể mở Google Maps trên thiết bị này.');
      }
    } catch {
      Alert.alert('Lỗi', 'Không thể mở Google Maps. Vui lòng thử lại.');
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Image
        source={homestay.image}
        style={styles.heroImage}
        resizeMode="cover"
      />

      <View style={styles.card}>
        <View style={styles.titleRow}>
          <View style={styles.headerInfo}>
            <Text style={styles.name}>{homestay.name}</Text>
            <Text style={styles.area}>Khu vực: {homestay.area}</Text>
          </View>
          <View style={styles.distanceBadge}>
            <Text style={styles.distanceBadgeText}>
              {distance.toFixed(1)} km
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Text style={styles.label}>Giá phòng</Text>
          <Text style={styles.price}>
            {homestay.price.toLocaleString('vi-VN')} đ/đêm
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Khoảng cách đến Trường</Text>
          <Text style={styles.distance}>{distance.toFixed(1)} km</Text>
        </View>

        <View style={styles.divider} />

        <Text style={styles.heading}>Mô tả</Text>
        <Text style={styles.desc}>{homestay.desc}</Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [
            styles.mapButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={openGoogleMaps}
        >
          <Text style={styles.mapButtonText}>Xem vị trí trên Google Maps</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => navigation.navigate('Booking', { homestay })}
        >
          <Text style={styles.buttonText}>Đặt phòng</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: space.md,
    gap: space.md,
    paddingBottom: space.lg,
  },
  heroImage: {
    width: '100%',
    height: 220,
    borderRadius: radius.card,
    backgroundColor: colors.brandSoft,
  },
  card: {
    backgroundColor: colors.card,
    padding: space.lg,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    gap: space.md,
    shadowColor: '#0F766E',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  headerInfo: {
    flex: 1,
  },
  name: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.ink,
  },
  area: {
    color: colors.mute,
    fontSize: 15,
    marginTop: 4,
  },
  distanceBadge: {
    backgroundColor: colors.brandSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  distanceBadgeText: {
    color: colors.brand,
    fontWeight: '700',
    fontSize: 13,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 15,
    color: colors.mute,
  },
  price: {
    color: colors.warm,
    fontSize: 17,
    fontWeight: '700',
  },
  distance: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
  },
  heading: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
  },
  desc: {
    fontSize: 15,
    color: colors.mute,
    lineHeight: 22,
  },
  actions: {
    gap: space.sm + 4,
  },
  mapButton: {
    padding: space.md,
    borderRadius: radius.card,
    backgroundColor: colors.brandSoft,
    borderWidth: 1.5,
    borderColor: colors.brand,
    alignItems: 'center',
  },
  mapButtonText: {
    color: colors.brand,
    fontWeight: '700',
    fontSize: 16,
  },
  button: {
    padding: space.md,
    borderRadius: radius.card,
    backgroundColor: colors.brand,
    alignItems: 'center',
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 16,
  },
});
