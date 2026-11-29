/**
 * Horizontal pill tab switcher for navigating between dashboard feature sections.
 */
import React from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { DashboardTabItem, DashboardTabKey } from '../services/dashboard.service';

interface DashboardTabBarProps {
  tabs: DashboardTabItem[];
  activeTab: DashboardTabKey;
  onSelectTab: (tab: DashboardTabKey) => void;
}

export function DashboardTabBar({ tabs, activeTab, onSelectTab }: DashboardTabBarProps) {
  return (
    <View className="pb-1.5 pt-3">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="flex-row gap-2 px-6">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              activeOpacity={0.8}
              className={`items-center rounded-[10px] border px-3.5 py-2 ${
                isActive
                  ? 'border-brand bg-brand dark:border-brand-light dark:bg-brand-light'
                  : 'border-edge-light bg-surface-card dark:border-edge-dark dark:bg-surface-cardDark'
              }`}
              onPress={() => onSelectTab(tab.key)}>
              <ThemedText
                type="smallBold"
                className={`text-[13px] ${
                  isActive ? 'text-white' : 'text-ink-muted dark:text-ink-mutedDark'
                }`}>
                {tab.label}
              </ThemedText>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}
