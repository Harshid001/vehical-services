/**
 * Renders the VehicleListView interface and reports user actions through callback props.
 */
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';
import { CreateVehicleDTO, Vehicle, VehicleType } from '@/models';

interface VehicleListViewProps {
  vehicles: Vehicle[];
  isLoading: boolean;
  error?: string | null;
  onAddVehicle: (dto: CreateVehicleDTO) => Promise<any>;
  onRemoveVehicle: (id: string) => Promise<boolean>;
  modalVisible?: boolean;
  onCloseModal?: () => void;
  onOpenModal?: () => void;
}

const VEHICLE_TYPES: { label: string; value: VehicleType }[] = [
  { label: 'Sedan', value: 'sedan' },
  { label: 'SUV', value: 'suv' },
  { label: 'Hatchback', value: 'hatchback' },
  { label: 'Truck', value: 'truck' },
  { label: 'Electric', value: 'electric' },
  { label: 'Moto', value: 'motorcycle' },
];

export function VehicleListView({
  vehicles,
  isLoading,
  error,
  onAddVehicle,
  onRemoveVehicle,
  modalVisible: externalModalVisible,
  onCloseModal,
  onOpenModal,
}: VehicleListViewProps) {
  const theme = useTheme();
  const [internalModalVisible, setInternalModalVisible] = useState(false);
  const isModalOpen = externalModalVisible !== undefined ? externalModalVisible : internalModalVisible;
  const closeModal = onCloseModal || (() => setInternalModalVisible(false));
  const openModal = onOpenModal || (() => setInternalModalVisible(true));

  const [filter, setFilter] = useState<'all' | 'active' | 'service_due'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [licensePlate, setLicensePlate] = useState('');
  const [mileage, setMileage] = useState('');
  const [type, setType] = useState<VehicleType>('sedan');
  const [formError, setFormError] = useState<string | null>(null);

  const filteredVehicles = vehicles.filter((v) =>
    filter === 'all' ? true : v.status === filter
  );

  const handleSubmit = async () => {
    setFormError(null);
    if (!make.trim() || !model.trim() || !licensePlate.trim()) {
      setFormError('Please enter make, model, and license plate.');
      return;
    }

    const parsedYear = year.trim() ? parseInt(year.trim(), 10) : new Date().getFullYear();
    const parsedMileage = mileage.trim() ? parseInt(mileage.trim(), 10) : 0;

    if (Number.isNaN(parsedYear) || parsedYear < 1900 || parsedYear > new Date().getFullYear() + 2) {
      setFormError('Please enter a valid vehicle year.');
      return;
    }
    if (Number.isNaN(parsedMileage) || parsedMileage < 0) {
      setFormError('Mileage must be a valid non-negative number.');
      return;
    }

    setIsSubmitting(true);
    const created = await onAddVehicle({
      make: make.trim(),
      model: model.trim(),
      year: parsedYear,
      licensePlate: licensePlate.trim().toUpperCase(),
      mileage: parsedMileage,
      type,
      status: 'active',
    });
    setIsSubmitting(false);

    if (!created) {
      setFormError(error || 'Failed to save vehicle (plate may already exist).');
      return;
    }

    setMake('');
    setModel('');
    setYear('');
    setMileage('');
    setLicensePlate('');
    closeModal();
  };

  return (
    <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
      <View className="mb-2 mt-4 flex-row items-center justify-between">
        <View>
          <ThemedText className="text-[20px] font-bold">My Vehicles</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Manage your registered fleet or personal vehicles
          </ThemedText>
        </View>
        <TouchableOpacity
          activeOpacity={0.85}
          className="rounded-[10px] bg-brand px-3.5 py-[9px] dark:bg-brand-light"
          onPress={() => {
            setFormError(null);
            openModal();
          }}>
          <ThemedText className="text-[13px] font-bold text-white">+ Add Vehicle</ThemedText>
        </TouchableOpacity>
      </View>

      {/* Filter Pills */}
      <View className="mb-4 flex-row gap-2">
        {[
          { key: 'all', label: `All (${vehicles.length})` },
          { key: 'active', label: 'Operational' },
          { key: 'service_due', label: 'Service Due' },
        ].map((item) => {
          const active = filter === item.key;
          return (
            <TouchableOpacity
              key={item.key}
              className={`rounded-2xl border px-3 py-1.5 ${
                active
                  ? 'border-brand bg-brand dark:border-brand-light dark:bg-brand-light'
                  : 'border-edge-light bg-surface-card dark:border-edge-dark dark:bg-surface-cardDark'
              }`}
              onPress={() => setFilter(item.key as any)}>
              <ThemedText
                type="smallBold"
                className={`text-[12px] ${
                  active ? 'text-white' : 'text-ink-muted dark:text-ink-mutedDark'
                }`}>
                {item.label}
              </ThemedText>
            </TouchableOpacity>
          );
        })}
      </View>

      {filteredVehicles.length === 0 ? (
        <ThemedView
          type="backgroundElement"
          className="items-center rounded-2xl border border-edge-light p-6 dark:border-edge-dark">
          <ThemedText type="default" className="mb-1 font-semibold">
            {isLoading ? 'Loading vehicles...' : 'No vehicles found'}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" className="text-center">
            {isLoading
              ? 'Fetching your registered fleet from the server.'
              : 'Tap "+ Add Vehicle" above to register your first vehicle.'}
          </ThemedText>
        </ThemedView>
      ) : (
        filteredVehicles.map((v) => {
          const isDue = v.status === 'service_due';
          const confirming = confirmDeleteId === v.id;
          return (
            <ThemedView
              key={v.id}
              type="backgroundElement"
              className="mb-2 rounded-[14px] border border-edge-light p-4 dark:border-edge-dark">
              <View className="flex-row items-start justify-between">
                <View className="flex-1">
                  <ThemedText type="default" className="font-bold">
                    {v.year} {v.make} {v.model}
                  </ThemedText>
                  <View className="mt-1 flex-row items-center gap-2">
                    <View className="rounded-md border border-edge-light bg-surface-input px-2 py-0.5 dark:border-edge-dark dark:bg-surface-inputDark">
                      <ThemedText type="code" className="text-[11px]">
                        {v.licensePlate}
                      </ThemedText>
                    </View>
                    <ThemedText type="small" themeColor="textSecondary" className="text-[12px]">
                      {v.type.toUpperCase()}
                    </ThemedText>
                  </View>
                </View>

                {confirming ? (
                  <View className="flex-row gap-1.5">
                    <TouchableOpacity
                      onPress={async () => {
                        await onRemoveVehicle(v.id);
                        setConfirmDeleteId(null);
                      }}
                      className="rounded-lg bg-status-danger px-2.5 py-[5px] dark:bg-status-dangerDark">
                      <ThemedText type="smallBold" className="text-[11px] text-white">
                        Confirm
                      </ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => setConfirmDeleteId(null)}
                      className="rounded-lg border border-edge-light px-2 py-[5px] dark:border-edge-dark">
                      <ThemedText type="small" className="text-[11px]">
                        Cancel
                      </ThemedText>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity
                    onPress={() => setConfirmDeleteId(v.id)}
                    className="rounded-lg bg-status-dangerSoft px-2.5 py-[5px] dark:bg-status-dangerSoftDark">
                    <ThemedText type="smallBold" themeColor="danger" className="text-[12px]">
                      Remove
                    </ThemedText>
                  </TouchableOpacity>
                )}
              </View>

              <View className="mt-2 flex-row gap-6 border-t border-edge-light pt-2 dark:border-edge-dark">
                <View className="flex-1">
                  <ThemedText type="small" themeColor="textSecondary" className="text-[11px]">
                    MILEAGE
                  </ThemedText>
                  <ThemedText type="smallBold" className="mt-0.5">
                    {v.mileage.toLocaleString()} km
                  </ThemedText>
                </View>
                <View className="flex-1">
                  <ThemedText type="small" themeColor="textSecondary" className="text-[11px]">
                    CONDITION
                  </ThemedText>
                  <ThemedText
                    type="smallBold"
                    themeColor={isDue ? 'danger' : 'success'}
                    className="mt-0.5">
                    {isDue ? 'Service Due' : 'Good Condition'}
                  </ThemedText>
                </View>
              </View>
            </ThemedView>
          );
        })
      )}

      {/* Add Vehicle Modal */}
      <Modal visible={isModalOpen} animationType="slide" transparent>
        <View className="flex-1 justify-center bg-[#0F172A]/60 p-6">
          <ThemedView
            type="backgroundElement"
            className="w-full max-w-[480px] self-center rounded-[18px] border border-edge-light p-6 dark:border-edge-dark">
            <ThemedText className="mb-2 text-[20px] font-bold">Register New Vehicle</ThemedText>

            {formError && (
              <View className="mb-2 rounded-[10px] border border-status-danger bg-status-dangerSoft p-2.5 dark:border-status-dangerDark dark:bg-status-dangerSoftDark">
                <ThemedText type="small" themeColor="danger">
                  {formError}
                </ThemedText>
              </View>
            )}

            <ThemedText
              type="smallBold"
              themeColor="textSecondary"
              className="mb-1 mt-2.5 text-[11px] tracking-[0.6px]">
              MAKE
            </ThemedText>
            <TextInput
              className="rounded-[10px] border border-edge-light bg-surface-input p-2.5 text-[14px] text-ink-light dark:border-edge-dark dark:bg-surface-inputDark dark:text-ink-dark"
              placeholder="e.g. Toyota"
              placeholderTextColor={theme.textSecondary}
              value={make}
              onChangeText={setMake}
            />

            <ThemedText
              type="smallBold"
              themeColor="textSecondary"
              className="mb-1 mt-2.5 text-[11px] tracking-[0.6px]">
              MODEL
            </ThemedText>
            <TextInput
              className="rounded-[10px] border border-edge-light bg-surface-input p-2.5 text-[14px] text-ink-light dark:border-edge-dark dark:bg-surface-inputDark dark:text-ink-dark"
              placeholder="e.g. Camry"
              placeholderTextColor={theme.textSecondary}
              value={model}
              onChangeText={setModel}
            />

            <ThemedText
              type="smallBold"
              themeColor="textSecondary"
              className="mb-1 mt-2.5 text-[11px] tracking-[0.6px]">
              VEHICLE TYPE
            </ThemedText>
            <View className="mt-1 flex-row flex-wrap gap-1.5">
              {VEHICLE_TYPES.map((vt) => {
                const selected = type === vt.value;
                return (
                  <TouchableOpacity
                    key={vt.value}
                    className={`rounded-lg border px-2.5 py-1.5 ${
                      selected
                        ? 'border-brand bg-brand dark:border-brand-light dark:bg-brand-light'
                        : 'border-edge-light bg-surface-input dark:border-edge-dark dark:bg-surface-inputDark'
                    }`}
                    onPress={() => setType(vt.value)}>
                    <ThemedText
                      type="small"
                      className={selected ? 'font-semibold text-white' : undefined}>
                      {vt.label}
                    </ThemedText>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View className="flex-row gap-2">
              <View className="flex-1">
                <ThemedText
                  type="smallBold"
                  themeColor="textSecondary"
                  className="mb-1 mt-2.5 text-[11px] tracking-[0.6px]">
                  YEAR
                </ThemedText>
                <TextInput
                  className="rounded-[10px] border border-edge-light bg-surface-input p-2.5 text-[14px] text-ink-light dark:border-edge-dark dark:bg-surface-inputDark dark:text-ink-dark"
                  placeholder="2024"
                  placeholderTextColor={theme.textSecondary}
                  keyboardType="numeric"
                  value={year}
                  onChangeText={setYear}
                />
              </View>
              <View className="flex-1">
                <ThemedText
                  type="smallBold"
                  themeColor="textSecondary"
                  className="mb-1 mt-2.5 text-[11px] tracking-[0.6px]">
                  MILEAGE (KM)
                </ThemedText>
                <TextInput
                  className="rounded-[10px] border border-edge-light bg-surface-input p-2.5 text-[14px] text-ink-light dark:border-edge-dark dark:bg-surface-inputDark dark:text-ink-dark"
                  placeholder="15000"
                  placeholderTextColor={theme.textSecondary}
                  keyboardType="numeric"
                  value={mileage}
                  onChangeText={setMileage}
                />
              </View>
            </View>

            <ThemedText
              type="smallBold"
              themeColor="textSecondary"
              className="mb-1 mt-2.5 text-[11px] tracking-[0.6px]">
              LICENSE PLATE
            </ThemedText>
            <TextInput
              className="rounded-[10px] border border-edge-light bg-surface-input p-2.5 text-[14px] text-ink-light dark:border-edge-dark dark:bg-surface-inputDark dark:text-ink-dark"
              placeholder="e.g. ABC-1234"
              placeholderTextColor={theme.textSecondary}
              autoCapitalize="characters"
              value={licensePlate}
              onChangeText={setLicensePlate}
            />

            <View className="mt-6 flex-row items-center justify-end gap-2">
              <TouchableOpacity className="px-3 py-2" onPress={closeModal}>
                <ThemedText themeColor="textSecondary">Cancel</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={isSubmitting}
                className={`min-w-[110px] items-center rounded-[10px] bg-brand px-[18px] py-2.5 dark:bg-brand-light ${
                  isSubmitting ? 'opacity-65' : ''
                }`}
                onPress={handleSubmit}>
                {isSubmitting ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <ThemedText className="font-bold text-white">Save Vehicle</ThemedText>
                )}
              </TouchableOpacity>
            </View>
          </ThemedView>
        </View>
      </Modal>

      <View className="h-16" />
    </ScrollView>
  );
}
