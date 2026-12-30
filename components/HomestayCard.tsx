import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, space } from '../theme';
import type { Homestay } from '../types';

interface HomestayCardProps {
  homestay: Homestay;
  isFavorite?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
}

export default function HomestayCard({
  homestay,
  isFavorite = false,
  onPress,
  onLongPress,
}: HomestayCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={onPress}
      onLongPress={onLongPress}
    >
      <View style={styles.avatar}>
        <Text style={styles.letter}>
          {homestay.name.charAt(0).toUpperCase()}
        </Text>
      </View>

      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {homestay.name}
          </Text>
          {isFavorite && <Text style={styles.heart}>♥</Text>}
        </View>
        <Text style={styles.area} numberOfLines={1}>
          {homestay.area}
        </Text>
      </View>

      <Text style={styles.price}>
        {homestay.price.toLocaleString('vi-VN')} đ
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: radius.card,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    gap: space.md,
    shadowColor: '#0F766E',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  cardPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.brand,
    justifyContent: 'center',
    alignItems: 'center',
  },
  letter: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  info: {
    flex: 1,
    gap: 4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
    flexShrink: 1,
  },
  heart: {
    fontSize: 16,
    color: colors.accent,
  },
  area: {
    fontSize: 13,
    color: colors.mute,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.warm,
  },
});
