import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import HomestayCard from '../components/HomestayCard';
import HomestayMap from '../components/HomestayMap';
import { fetchHomestays } from '../services/api';
import { colors, radius, space } from '../theme';
import type { Homestay, RootStackParamList } from '../types';
import { distanceKm, SCHOOL } from '../utils/distance';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;
type TabKey = 'home' | 'favorites' | 'locations';

const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: 'home', label: 'Trang chủ', icon: '🏠' },
  { key: 'favorites', label: 'Yêu thích', icon: '♥' },
  { key: 'locations', label: 'Vị trí', icon: '📍' },
];

export default function HomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [homestays, setHomestays] = useState<Homestay[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<TabKey>('home');

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await fetchHomestays();
        setHomestays(data);
      } catch (error) {
        console.log('Lỗi tải dữ liệu:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    const titles: Record<TabKey, string> = {
      home: 'Homestay - 0024419635',
      favorites: 'Yêu thích',
      locations: 'Vị trí quanh Trường',
    };
    navigation.setOptions({ title: titles[activeTab] });
  }, [activeTab, navigation]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openUrl = async (url: string) => {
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

  const openMap = (lat: number, lng: number) =>
    openUrl(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`);

  const openNearbyHomestaysMap = () =>
    openUrl(
      `https://www.google.com/maps/search/homestay/@${SCHOOL.lat},${SCHOOL.lng},13z`
    );

  const keyword = search.trim().toLowerCase();
  const filteredHomestays = homestays.filter((item) =>
    item.name.toLowerCase().includes(keyword)
  );

  const favoriteHomestays = homestays.filter((item) =>
    favorites.includes(item.id)
  );

  const sortedByDistance = [...homestays].sort(
    (a, b) =>
      distanceKm(SCHOOL, { lat: a.lat, lng: a.lng }) -
      distanceKm(SCHOOL, { lat: b.lat, lng: b.lng })
  );

  const renderContent = () => {
    if (loading) {
      return (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.brand} />
          <Text style={styles.loadingText}>Đang tải homestay...</Text>
        </View>
      );
    }

    if (activeTab === 'home') {
      return (
        <View style={styles.body}>
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm theo tên homestay..."
            placeholderTextColor={colors.mute}
            value={search}
            onChangeText={setSearch}
            clearButtonMode="while-editing"
          />

          <FlatList
            data={filteredHomestays}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            ItemSeparatorComponent={() => (
              <View style={{ height: space.sm + 4 }} />
            )}
            renderItem={({ item }) => (
              <HomestayCard
                homestay={item}
                isFavorite={favorites.includes(item.id)}
                onPress={() => navigation.navigate('Detail', { homestay: item })}
                onLongPress={() => toggleFavorite(item.id)}
              />
            )}
            ListEmptyComponent={
              <Text style={styles.empty}>Không tìm thấy</Text>
            }
          />
        </View>
      );
    }

    if (activeTab === 'favorites') {
      return (
        <View style={styles.body}>
          <FlatList
            data={favoriteHomestays}
            keyExtractor={(item) => item.id}
            contentContainerStyle={
              favoriteHomestays.length === 0
                ? styles.emptyContainer
                : styles.listContent
            }
            ItemSeparatorComponent={() => (
              <View style={{ height: space.sm + 4 }} />
            )}
            renderItem={({ item }) => (
              <HomestayCard
                homestay={item}
                isFavorite
                onPress={() => navigation.navigate('Detail', { homestay: item })}
                onLongPress={() => toggleFavorite(item.id)}
              />
            )}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Text style={styles.emptyHeart}>♥</Text>
                <Text style={styles.emptyTitle}>Chưa có homestay yêu thích</Text>
                <Text style={styles.emptySubtitle}>
                  Nhấn giữ thẻ homestay ở Trang chủ để lưu vào danh sách yêu thích.
                </Text>
              </View>
            }
          />
        </View>
      );
    }

    return (
      <View style={styles.body}>
        <HomestayMap
          homestays={sortedByDistance}
          onSelectHomestay={(item) =>
            navigation.navigate('Detail', { homestay: item })
          }
        />

        <View style={styles.mapActionRow}>
          <View style={styles.schoolInfo}>
            <Text style={styles.schoolName}>
              {sortedByDistance.length} homestay quanh Trường
            </Text>
            <Text style={styles.schoolCoord}>
              Chạm ghim trên bản đồ để xem chi tiết
            </Text>
          </View>
          <Pressable
            style={styles.schoolMapBtn}
            onPress={openNearbyHomestaysMap}
          >
            <Text style={styles.schoolMapText}>Google Maps</Text>
          </Pressable>
        </View>

        <FlatList
          data={sortedByDistance}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => (
            <View style={{ height: space.sm + 4 }} />
          )}
          renderItem={({ item }) => {
            const km = distanceKm(SCHOOL, { lat: item.lat, lng: item.lng });
            return (
              <Pressable
                style={styles.locationCard}
                onPress={() => navigation.navigate('Detail', { homestay: item })}
              >
                <View style={styles.locationAvatar}>
                  <Text style={styles.locationLetter}>
                    {item.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.locationInfo}>
                  <Text style={styles.locationName} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={styles.locationArea}>
                    {item.area} • {km.toFixed(1)} km
                  </Text>
                  <Text style={styles.locationCoord}>
                    {item.lat.toFixed(4)}, {item.lng.toFixed(4)}
                  </Text>
                </View>
                <Pressable
                  style={styles.mapChip}
                  onPress={() => openMap(item.lat, item.lng)}
                >
                  <Text style={styles.mapChipText}>Bản đồ</Text>
                </Pressable>
              </Pressable>
            );
          }}
        />
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      {renderContent()}

      <View
        style={[
          styles.tabBar,
          { paddingBottom: Math.max(insets.bottom, 10) },
        ]}
      >
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              style={styles.tabItem}
              onPress={() => setActiveTab(tab.key)}
            >
              <View style={[styles.tabPill, active && styles.tabPillActive]}>
                <Text
                  style={[
                    styles.tabIcon,
                    tab.key === 'favorites' && active && styles.heartActive,
                  ]}
                >
                  {tab.icon}
                </Text>
              </View>
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  body: {
    flex: 1,
    paddingHorizontal: space.md,
    paddingTop: space.md,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.bg,
  },
  loadingText: {
    color: colors.mute,
    fontSize: 15,
  },
  searchInput: {
    backgroundColor: colors.card,
    borderRadius: radius.pill,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.ink,
    marginBottom: space.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  listContent: {
    paddingBottom: space.lg,
  },
  empty: {
    textAlign: 'center',
    color: colors.mute,
    fontSize: 16,
    marginTop: space.lg,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: space.lg,
  },
  emptyBox: {
    alignItems: 'center',
    paddingHorizontal: space.lg,
    gap: space.sm,
  },
  emptyHeart: {
    fontSize: 40,
    color: colors.border,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.ink,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.mute,
    textAlign: 'center',
    lineHeight: 20,
  },
  mapActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.brandSoft,
    borderWidth: 1,
    borderColor: colors.brand,
    borderRadius: 14,
    paddingHorizontal: space.md,
    paddingVertical: 10,
    marginTop: space.sm + 4,
    marginBottom: space.sm + 4,
    gap: space.sm,
  },
  schoolInfo: {
    flex: 1,
    gap: 2,
  },
  schoolName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink,
  },
  schoolCoord: {
    fontSize: 12,
    color: colors.mute,
  },
  schoolMapBtn: {
    backgroundColor: colors.brand,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
  },
  schoolMapText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
    shadowColor: '#0F766E',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  locationAvatar: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: colors.brand,
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationLetter: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  locationInfo: {
    flex: 1,
    gap: 2,
  },
  locationName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
  },
  locationArea: {
    fontSize: 13,
    color: colors.brand,
    fontWeight: '600',
  },
  locationCoord: {
    fontSize: 12,
    color: colors.mute,
  },
  mapChip: {
    backgroundColor: colors.brandSoft,
    borderWidth: 1,
    borderColor: colors.brand,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  mapChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.brand,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
    paddingHorizontal: space.sm,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: -2 },
    elevation: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  tabPill: {
    paddingHorizontal: 18,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  tabPillActive: {
    backgroundColor: colors.brandSoft,
  },
  tabIcon: {
    fontSize: 18,
    color: colors.mute,
  },
  heartActive: {
    color: colors.accent,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.mute,
  },
  tabLabelActive: {
    color: colors.brand,
    fontWeight: '700',
  },
});
