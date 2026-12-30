import { useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors, radius, space } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Booking'>;

const BREAKFAST_PRICE = 30000;

export default function BookingScreen({ route, navigation }: Props) {
  const { homestay } = route.params;

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [nights, setNights] = useState(1);
  const [hasBreakfast, setHasBreakfast] = useState(false);

  const [nameError, setNameError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [showModal, setShowModal] = useState(false);

  const roomTotal = homestay.price * nights;
  const breakfastTotal = hasBreakfast ? BREAKFAST_PRICE * nights : 0;
  const totalPrice = roomTotal + breakfastTotal;

  const handleSubmit = () => {
    let valid = true;

    if (!fullName.trim()) {
      setNameError('Vui lòng nhập họ tên');
      valid = false;
    } else {
      setNameError('');
    }

    if (!/^0\d{9}$/.test(phone.trim())) {
      setPhoneError('Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0');
      valid = false;
    } else {
      setPhoneError('');
    }

    if (valid) {
      setShowModal(true);
    }
  };

  const handleConfirm = () => {
    setShowModal(false);
    const message = `Đã đặt ${homestay.name} (${nights} đêm) - Tổng ${totalPrice.toLocaleString('vi-VN')} đ!`;

    if (Platform.OS === 'web') {
      window.alert(message);
      navigation.popToTop();
    } else {
      Alert.alert('Thành công', message, [
        { text: 'OK', onPress: () => navigation.popToTop() },
      ]);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.summaryCard}>
        <View style={styles.avatar}>
          <Text style={styles.letter}>
            {homestay.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.summaryInfo}>
          <Text style={styles.homestayName}>{homestay.name}</Text>
          <Text style={styles.homestayArea}>{homestay.area}</Text>
          <Text style={styles.homestayPrice}>
            {homestay.price.toLocaleString('vi-VN')} đ/đêm
          </Text>
        </View>
      </View>

      <View style={styles.formCard}>
        <View style={styles.field}>
          <Text style={styles.label}>Họ tên</Text>
          <TextInput
            style={[styles.input, nameError ? styles.inputError : null]}
            placeholder="Nhập họ và tên"
            placeholderTextColor={colors.mute}
            value={fullName}
            onChangeText={(text) => {
              setFullName(text);
              if (nameError) setNameError('');
            }}
          />
          {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Số điện thoại</Text>
          <TextInput
            style={[styles.input, phoneError ? styles.inputError : null]}
            placeholder="Ví dụ: 0912345678"
            placeholderTextColor={colors.mute}
            keyboardType="phone-pad"
            maxLength={10}
            value={phone}
            onChangeText={(text) => {
              setPhone(text);
              if (phoneError) setPhoneError('');
            }}
          />
          {phoneError ? <Text style={styles.errorText}>{phoneError}</Text> : null}
        </View>

        <View style={styles.stepperRow}>
          <Text style={styles.label}>Số đêm</Text>
          <View style={styles.stepper}>
            <Pressable
              style={[styles.stepBtn, nights <= 1 && styles.stepBtnDisabled]}
              disabled={nights <= 1}
              onPress={() => setNights((n) => n - 1)}
            >
              <Text style={styles.stepText}>−</Text>
            </Pressable>
            <Text style={styles.nightsValue}>{nights}</Text>
            <Pressable
              style={[styles.stepBtn, nights >= 30 && styles.stepBtnDisabled]}
              disabled={nights >= 30}
              onPress={() => setNights((n) => n + 1)}
            >
              <Text style={styles.stepText}>+</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.stepperRow}>
          <View>
            <Text style={styles.label}>Có ăn sáng</Text>
            <Text style={styles.subLabel}>
              +{BREAKFAST_PRICE.toLocaleString('vi-VN')} đ/đêm
            </Text>
          </View>
          <Switch
            value={hasBreakfast}
            onValueChange={setHasBreakfast}
            trackColor={{ false: colors.border, true: colors.brand }}
          />
        </View>
      </View>

      <View style={styles.totalCard}>
        <View>
          <Text style={styles.grandLabel}>Tổng tiền ({nights} đêm)</Text>
          {hasBreakfast && (
            <Text style={styles.subLabel}>
              Gồm ăn sáng: +{breakfastTotal.toLocaleString('vi-VN')} đ
            </Text>
          )}
        </View>
        <Text style={styles.grandValue}>
          {totalPrice.toLocaleString('vi-VN')} đ
        </Text>
      </View>

      <Pressable
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        onPress={handleSubmit}
      >
        <Text style={styles.buttonText}>Xác nhận đặt phòng</Text>
      </Pressable>

      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Xác nhận thông tin</Text>

            <View style={styles.modalInfo}>
              <Text style={styles.modalText}>
                Homestay: <Text style={styles.bold}>{homestay.name}</Text>
              </Text>
              <Text style={styles.modalText}>
                Họ tên: <Text style={styles.bold}>{fullName.trim()}</Text>
              </Text>
              <Text style={styles.modalText}>
                Số điện thoại: <Text style={styles.bold}>{phone.trim()}</Text>
              </Text>
              <Text style={styles.modalText}>
                Số đêm: <Text style={styles.bold}>{nights} đêm</Text>
              </Text>
              <Text style={styles.modalText}>
                Có ăn sáng:{' '}
                <Text style={styles.bold}>
                  {hasBreakfast
                    ? `Có (+${breakfastTotal.toLocaleString('vi-VN')} đ)`
                    : 'Không'}
                </Text>
              </Text>
              <Text style={styles.modalText}>
                Tổng tiền:{' '}
                <Text style={styles.modalTotal}>
                  {totalPrice.toLocaleString('vi-VN')} đ
                </Text>
              </Text>
            </View>

            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowModal(false)}
              >
                <Text style={styles.cancelText}>Huỷ</Text>
              </Pressable>

              <Pressable
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleConfirm}
              >
                <Text style={styles.confirmText}>Đồng ý</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    padding: 12,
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
  summaryInfo: {
    flex: 1,
    gap: 2,
  },
  homestayName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: colors.ink,
  },
  homestayArea: {
    fontSize: 13,
    color: colors.mute,
  },
  homestayPrice: {
    fontSize: 14,
    color: colors.warm,
    fontWeight: '700',
  },
  formCard: {
    backgroundColor: colors.card,
    padding: space.md,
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
  field: {
    gap: 6,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.ink,
  },
  subLabel: {
    fontSize: 12,
    color: colors.mute,
    marginTop: 2,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.ink,
    backgroundColor: colors.bg,
  },
  inputError: {
    borderColor: colors.accent,
  },
  errorText: {
    color: colors.accent,
    fontSize: 13,
  },
  stepperRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 4,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.brand,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepBtnDisabled: {
    backgroundColor: colors.border,
  },
  stepText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
    lineHeight: 22,
  },
  nightsValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
    minWidth: 24,
    textAlign: 'center',
  },
  totalCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.brandSoft,
    padding: space.md,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.brand,
  },
  grandLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
  },
  grandValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.brand,
  },
  button: {
    marginTop: space.sm,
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(23, 33, 33, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: space.lg,
  },
  modalBox: {
    width: '100%',
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: space.lg,
    gap: space.md,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: colors.ink,
    textAlign: 'center',
  },
  modalInfo: {
    gap: 8,
  },
  modalText: {
    fontSize: 15,
    color: colors.mute,
  },
  bold: {
    color: colors.ink,
    fontWeight: '600',
  },
  modalTotal: {
    color: colors.brand,
    fontWeight: '700',
  },
  modalActions: {
    flexDirection: 'row',
    gap: space.sm + 4,
    marginTop: space.sm,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: colors.border,
  },
  confirmButton: {
    backgroundColor: colors.brand,
  },
  cancelText: {
    color: colors.ink,
    fontWeight: '600',
    fontSize: 15,
  },
  confirmText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
  },
});
