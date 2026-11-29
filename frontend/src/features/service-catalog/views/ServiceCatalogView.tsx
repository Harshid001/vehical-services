/**
 * Renders the ServiceCatalogView interface and reports user actions through callback props.
 */
import React, { useEffect, useState } from 'react';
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
import { CreateBookingDTO, ServiceCategory, ServiceItem, Vehicle } from '@/models';

interface ServiceCatalogViewProps {
  services: ServiceItem[];
  vehicles: Vehicle[];
  selectedCategory: ServiceCategory | 'all';
  onSelectCategory: (cat: ServiceCategory | 'all') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  isLoading?: boolean;
  onBookService: (dto: CreateBookingDTO) => Promise<any>;
}

const CATEGORIES: { label: string; value: ServiceCategory | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Maintenance', value: 'maintenance' },
  { label: 'Repair', value: 'repair' },
  { label: 'Tires', value: 'tires' },
  { label: 'Inspection', value: 'inspection' },
  { label: 'Detailing', value: 'detailing' },
];

const TIME_SLOTS = ['09:00 AM', '10:30 AM', '01:00 PM', '03:30 PM'];

function formatOffsetDate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

export function ServiceCatalogView({
  services,
  vehicles,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  isLoading,
  onBookService,
}: ServiceCatalogViewProps) {
  const theme = useTheme();
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(vehicles[0]?.id || '');
  const [date, setDate] = useState(() => formatOffsetDate(0));
  const [timeSlot, setTimeSlot] = useState('10:30 AM');
  const [notes, setNotes] = useState('');
  const [bookingModalVisible, setBookingModalVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  useEffect(() => {
    if (vehicles.length === 0) {
      setSelectedVehicleId('');
    } else if (!vehicles.some((v) => v.id === selectedVehicleId)) {
      setSelectedVehicleId(vehicles[0].id);
    }
  }, [vehicles, selectedVehicleId]);

  const handleOpenBooking = (srv: ServiceItem) => {
    setSelectedService(srv);
    setModalError(null);
    if (vehicles.length > 0 && !vehicles.some((v) => v.id === selectedVehicleId)) {
      setSelectedVehicleId(vehicles[0].id);
    }
    setBookingModalVisible(true);
  };

  const handleConfirmBooking = async () => {
    if (!selectedService) return;
    if (vehicles.length === 0) {
      setModalError('No registered vehicle found. Add a vehicle in Fleet first.');
      return;
    }
    if (!date.trim()) {
      setModalError('Please enter a preferred date.');
      return;
    }
    const targetVehicleId = selectedVehicleId || vehicles[0].id;

    setIsSubmitting(true);
    const booking = await onBookService({
      serviceId: selectedService.id,
      vehicleId: targetVehicleId,
      date: date.trim(),
      timeSlot,
      notes: notes.trim(),
    });
    setIsSubmitting(false);

    if (!booking) {
      setModalError('Failed to create booking. Please check your selection.');
      return;
    }

    setBookingModalVisible(false);
    setNotes('');
    setFeedbackMessage(`Appointment confirmed for ${selectedService.name}.`);
  };

  const quickDates = [
    { label: 'Today', value: formatOffsetDate(0) },
    { label: 'Tomorrow', value: formatOffsetDate(1) },
    { label: '+3 Days', value: formatOffsetDate(3) },
  ];

  return (
    <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
      {/* Header and Search */}
      <ThemedView
        type="backgroundElement"
        className="my-2 rounded-[18px] border border-edge-light p-6 dark:border-edge-dark">
        <ThemedText className="text-[20px] font-bold">Service Catalog</ThemedText>
        <ThemedText type="small" themeColor="textSecondary" className="mt-0.5">
          Certified garage maintenance packages and repair options
        </ThemedText>
        <View className="mt-4 flex-row items-center rounded-xl border border-edge-light bg-surface-input px-3 dark:border-edge-dark dark:bg-surface-inputDark">
          <TextInput
            className="flex-1 py-2.5 text-[14px] text-ink-light dark:text-ink-dark"
            placeholder="Search services (e.g. oil, brake, tire)..."
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={onSearchChange}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => onSearchChange('')} className="py-1.5 pl-2">
              <ThemedText type="smallBold" themeColor="primary" className="text-[12px]">
                Clear
              </ThemedText>
            </TouchableOpacity>
          )}
        </View>
      </ThemedView>

      {feedbackMessage && (
        <View className="mb-2 flex-row items-center rounded-[10px] border border-status-success bg-status-successSoft p-2.5 dark:bg-status-successSoftDark">
          <ThemedText type="small" themeColor="success" className="flex-1 font-semibold">
            {feedbackMessage}
          </ThemedText>
          <TouchableOpacity onPress={() => setFeedbackMessage(null)}>
            <ThemedText type="smallBold" themeColor="success">
              Dismiss
            </ThemedText>
          </TouchableOpacity>
        </View>
      )}

      {/* Category Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="mb-4"
        contentContainerClassName="gap-2">
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat.value;
          return (
            <TouchableOpacity
              key={cat.value}
              className={`rounded-2xl border px-3.5 py-2 ${
                isSelected
                  ? 'border-brand bg-brand dark:border-brand-light dark:bg-brand-light'
                  : 'border-edge-light bg-surface-card dark:border-edge-dark dark:bg-surface-cardDark'
              }`}
              onPress={() => onSelectCategory(cat.value)}>
              <ThemedText
                type="smallBold"
                className={`text-[12px] ${
                  isSelected ? 'text-white' : 'text-ink-muted dark:text-ink-mutedDark'
                }`}>
                {cat.label}
              </ThemedText>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Service List */}
      {services.length === 0 ? (
        <ThemedView
          type="backgroundElement"
          className="items-center rounded-2xl border border-edge-light p-6 dark:border-edge-dark">
          <ThemedText type="small" themeColor="textSecondary">
            {isLoading ? 'Loading services...' : 'No services matched your query.'}
          </ThemedText>
        </ThemedView>
      ) : (
        services.map((srv) => (
          <ThemedView
            key={srv.id}
            type="backgroundElement"
            className="mb-2 rounded-2xl border border-edge-light p-4 dark:border-edge-dark">
            <View className="flex-row">
              <View className="flex-1">
                <View className="flex-row flex-wrap items-center gap-2">
                  <ThemedText type="default" className="shrink font-bold">
                    {srv.name}
                  </ThemedText>
                  {srv.isPopular && (
                    <View className="rounded-md bg-status-warningSoft px-2 py-0.5 dark:bg-status-warningSoftDark">
                      <ThemedText
                        themeColor="warning"
                        className="text-[10px] font-extrabold tracking-[0.4px]">
                        POPULAR
                      </ThemedText>
                    </View>
                  )}
                </View>
                <ThemedText
                  type="small"
                  themeColor="textSecondary"
                  className="mt-1 leading-[19px]">
                  {srv.description}
                </ThemedText>
              </View>
            </View>

            <View className="mt-3 flex-row items-center justify-between border-t border-edge-light pt-3 dark:border-edge-dark">
              <View>
                <ThemedText themeColor="primary" className="text-[20px] font-extrabold">
                  ${srv.price.toFixed(2)}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary" className="text-[12px]">
                  Est. {srv.durationMinutes} mins • {srv.category.toUpperCase()}
                </ThemedText>
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                className="rounded-[10px] bg-brand px-3.5 py-[9px] dark:bg-brand-light"
                onPress={() => handleOpenBooking(srv)}>
                <ThemedText className="text-[13px] font-bold text-white">Book Service</ThemedText>
              </TouchableOpacity>
            </View>
          </ThemedView>
        ))
      )}

      {/* Booking Modal */}
      <Modal visible={bookingModalVisible} animationType="slide" transparent>
        <View className="flex-1 justify-center bg-[#0F172A]/60 p-6">
          <ThemedView
            type="backgroundElement"
            className="w-full max-w-[480px] self-center rounded-[18px] border border-edge-light p-6 dark:border-edge-dark">
            <ThemedText className="mb-2 text-[20px] font-bold">Book Service Appointment</ThemedText>

            {selectedService && (
              <View className="mb-2 rounded-xl border border-brand bg-brand-soft p-3 dark:border-brand-light dark:bg-brand-softDark">
                <ThemedText type="default" className="font-bold">
                  {selectedService.name}
                </ThemedText>
                <ThemedText type="smallBold" themeColor="primary" className="mt-0.5">
                  ${selectedService.price.toFixed(2)} • {selectedService.durationMinutes} mins
                </ThemedText>
              </View>
            )}

            {modalError && (
              <View className="mb-2 rounded-[10px] border border-status-danger bg-status-dangerSoft p-2.5 dark:border-status-dangerDark dark:bg-status-dangerSoftDark">
                <ThemedText type="small" themeColor="danger">
                  {modalError}
                </ThemedText>
              </View>
            )}

            <ThemedText
              type="smallBold"
              themeColor="textSecondary"
              className="mb-1 mt-2.5 text-[11px] tracking-[0.6px]">
              SELECT VEHICLE
            </ThemedText>
            {vehicles.length === 0 ? (
              <ThemedText type="small" themeColor="danger" className="mb-2">
                No registered vehicles found. Please add a vehicle in Dashboard or Fleet first.
              </ThemedText>
            ) : (
              <View className="mb-1 flex-row flex-wrap gap-1.5">
                {vehicles.map((v) => {
                  const selected = selectedVehicleId === v.id;
                  return (
                    <TouchableOpacity
                      key={v.id}
                      className={`rounded-lg border px-2.5 py-1.5 ${
                        selected
                          ? 'border-brand bg-brand dark:border-brand-light dark:bg-brand-light'
                          : 'border-edge-light bg-surface-input dark:border-edge-dark dark:bg-surface-inputDark'
                      }`}
                      onPress={() => setSelectedVehicleId(v.id)}>
                      <ThemedText
                        type="small"
                        className={selected ? 'font-bold text-white' : undefined}>
                        {v.make} {v.model} ({v.licensePlate})
                      </ThemedText>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            <ThemedText
              type="smallBold"
              themeColor="textSecondary"
              className="mb-1 mt-2.5 text-[11px] tracking-[0.6px]">
              PREFERRED DATE
            </ThemedText>
            <View className="flex-row gap-1.5">
              {quickDates.map((qd) => {
                const active = date === qd.value;
                return (
                  <TouchableOpacity
                    key={qd.label}
                    className={`rounded-lg border px-2.5 py-1.5 ${
                      active
                        ? 'border-brand bg-brand-soft dark:border-brand-light dark:bg-brand-softDark'
                        : 'border-edge-light bg-surface-input dark:border-edge-dark dark:bg-surface-inputDark'
                    }`}
                    onPress={() => setDate(qd.value)}>
                    <ThemedText
                      type="small"
                      className={active ? 'font-bold text-brand dark:text-brand-light' : undefined}>
                      {qd.label}
                    </ThemedText>
                  </TouchableOpacity>
                );
              })}
            </View>
            <TextInput
              className="mt-1.5 rounded-[10px] border border-edge-light bg-surface-input p-2.5 text-[14px] text-ink-light dark:border-edge-dark dark:bg-surface-inputDark dark:text-ink-dark"
              placeholder="YYYY-MM-DD"
              placeholderTextColor={theme.textSecondary}
              value={date}
              onChangeText={setDate}
            />

            <ThemedText
              type="smallBold"
              themeColor="textSecondary"
              className="mb-1 mt-2.5 text-[11px] tracking-[0.6px]">
              TIME SLOT
            </ThemedText>
            <View className="flex-row flex-wrap gap-1.5">
              {TIME_SLOTS.map((slot) => {
                const active = timeSlot === slot;
                return (
                  <TouchableOpacity
                    key={slot}
                    className={`rounded-lg border px-2.5 py-1.5 ${
                      active
                        ? 'border-brand bg-brand dark:border-brand-light dark:bg-brand-light'
                        : 'border-edge-light bg-surface-input dark:border-edge-dark dark:bg-surface-inputDark'
                    }`}
                    onPress={() => setTimeSlot(slot)}>
                    <ThemedText
                      type="small"
                      className={active ? 'font-bold text-white' : undefined}>
                      {slot}
                    </ThemedText>
                  </TouchableOpacity>
                );
              })}
            </View>

            <ThemedText
              type="smallBold"
              themeColor="textSecondary"
              className="mb-1 mt-2.5 text-[11px] tracking-[0.6px]">
              NOTES (OPTIONAL)
            </ThemedText>
            <TextInput
              className="h-16 rounded-[10px] border border-edge-light bg-surface-input p-2.5 text-[14px] text-ink-light dark:border-edge-dark dark:bg-surface-inputDark dark:text-ink-dark"
              placeholder="e.g. Unusual noise when braking..."
              placeholderTextColor={theme.textSecondary}
              multiline
              value={notes}
              onChangeText={setNotes}
            />

            <View className="mt-6 flex-row items-center justify-end gap-2">
              <TouchableOpacity
                className="px-3 py-2"
                onPress={() => setBookingModalVisible(false)}>
                <ThemedText themeColor="textSecondary">Cancel</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={isSubmitting}
                className={`min-w-[140px] items-center rounded-[10px] bg-brand px-[18px] py-2.5 dark:bg-brand-light ${
                  isSubmitting ? 'opacity-65' : ''
                }`}
                onPress={handleConfirmBooking}>
                {isSubmitting ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <ThemedText className="font-bold text-white">Confirm Appointment</ThemedText>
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
