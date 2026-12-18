<template>
  <div class="app-container" role="application" aria-label="TeslaCam Viewer Application">
    <div class="main-content">
      <!-- Sidebar Overlay for compact/drawer viewports -->
      <div v-if="isCompactSidebar" id="sidebarOverlay" class="sidebar-overlay" :class="{ open: isSidebarOpen }"
        @click="closeSidebar"></div>

      <!-- Sidebar -->
      <AppSidebar :isSidebarOpen="isSidebarOpen" :drives="drives" :activeDriveId="activeDriveId" :hasEvents="hasEvent"
        :events="filteredEvents" :currentEvent="currentEvent" :eventCountText="eventCountText"
        :eventStatsText="eventStatsText" @selectEvent="onSelectEvent" @changeDrive="changeDrive"
        @manageDrives="manageDrives" @addDrive="addDrive" @refreshDrives="refreshDrives" @selectFolder="selectFolder"
        @loadB2="loadB2" />

      <!-- Main Video Player Area -->
      <main class="player-area">
        <!-- Floating brand / sidebar toggle (anchored to player area so it never overlaps the docked sidebar) -->
        <button type="button" class="header-brand" aria-label="Toggle sidebar menu"
          :aria-expanded="isSidebarOpen" @click="toggleSidebar">
          <svg class="brand-icon" width="36" height="36" viewBox="0 0 64 64">
            <defs>
              <linearGradient id="brandGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" class="brand-gradient-start" />
                <stop offset="100%" class="brand-gradient-end" />
              </linearGradient>
            </defs>
            <circle cx="32" cy="32" r="30" fill="url(#brandGradient)" opacity="0.15" />
            <circle cx="32" cy="32" r="30" fill="none" stroke="url(#brandGradient)" stroke-width="2" />
            <rect x="18" y="24" width="28" height="20" rx="3" fill="#e8eaed" />
            <circle cx="32" cy="34" r="7" fill="#0a0c12" />
            <circle cx="32" cy="34" r="4" fill="#161a24" />
            <circle cx="30" cy="32" r="1.5" class="brand-dot" opacity="0.8" />
            <circle cx="44" cy="27" r="2" fill="#ff3b3b" />
            <rect x="30" y="20" width="4" height="4" rx="1" fill="#161a24" />
          </svg>
        </button>

        <VideoGrid :hasEvent="hasEvent" :layout="layout" :focusCamera="focusCamera"
          :hasPillarCameras="currentEvent?.hasPillarCameras" :hiddenCameras="hiddenCameras"
          @toggleCameraHide="toggleCameraHide" @unhideCamera="unhideCamera" @togglePlay="togglePlay" />

        <!-- Bottom bar: scrubber on top, controls (including app actions) below -->
        <div class="bottom-bar">
          <TimelineBar :hasEvent="hasEvent" />

          <PlaybackControls :hasEvent="hasEvent" :isPlaying="isPlaying" :speed="speed" :isLooping="isLooping"
            :syncSource="syncSource" :layout="layout" :focusCamera="focusCamera" @togglePlay="togglePlay"
            @changeSpeed="changeSpeed" @toggleLoop="toggleLoop"
            @markIn="markIn" @markOut="markOut" @clearMarks="clearMarks" @exportVideo="exportVideo"
            @captureScreenshot="captureScreenshot" @changeLayout="changeLayout" @changeFocusCamera="changeFocusCamera"
            @resetLayout="resetLayout" @frameBack="frameBack" @frameForward="frameForward" @prevEvent="prevEvent"
            @nextEvent="nextEvent">
            <template #actions>
              <button id="statsBtn" class="app-action-btn" :title="t('header.statistics')" @click="openStats">
                <BarChart3 :size="18" />
              </button>
              <button id="helpBtn" class="app-action-btn" :title="t('header.keyboardShortcuts')" @click="openHelp">
                <HelpCircle :size="18" />
              </button>
              <button id="settingsBtn" class="app-action-btn" :title="t('header.settings')" @click="openSettings">
                <Settings :size="18" />
              </button>
            </template>
          </PlaybackControls>
        </div>
      </main>
    </div>

    <!-- Modals -->
    <CommandPalette />
    <SettingsModal />
    <HelpModal />
    <StatisticsModal />
    <DriveManagementModal />
    <DriveSetupModal />
    <ExportModal />

    <!-- Loading Overlay -->
    <div id="loadingOverlay" class="loading-overlay hidden">
      <div class="loading-spinner"></div>
      <div id="loadingText" class="loading-text">
        {{ t('loading.loading') }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { BarChart3, HelpCircle, Settings } from '@lucide/vue';
import { onMounted, onUnmounted, watch } from 'vue';
import { useI18n } from '../composables/useI18n.ts';
import { useTeslaCam } from '../composables/useTeslaCam.ts';
import AppSidebar from './AppSidebar.vue';
import CommandPalette from './CommandPalette.vue';
import DriveManagementModal from './DriveManagementModal.vue';
import DriveSetupModal from './DriveSetupModal.vue';
import ExportModal from './ExportModal.vue';
import HelpModal from './HelpModal.vue';
import PlaybackControls from './PlaybackControls.vue';
import SettingsModal from './SettingsModal.vue';
import StatisticsModal from './StatisticsModal.vue';
import TimelineBar from './TimelineBar.vue';
import VideoGrid from './VideoGrid.vue';

const { t } = useI18n();

const {
  currentEvent,
  filteredEvents,
  selectEvent,
  isPlaying,
  syncSource,
  speed,
  isLooping,
  layout,
  focusCamera,
  drives,
  hiddenCameras,
  hasEvent,
  eventCountText,
  eventStatsText,
  togglePlay,
  prevClip,
  nextClip,
  changeSpeed,
  toggleLoop,
  markIn,
  markOut,
  clearMarks,
  exportVideo,
  captureScreenshot,
  changeLayout,
  changeFocusCamera,
  resetLayout,
  frameBack,
  frameForward,
  prevEvent,
  nextEvent,
  selectFolder,
  loadB2,
  changeDrive,
  activeDriveId,
  manageDrives,
  addDrive,
  refreshDrives,
  openStats,
  openHelp,
  openSettings,
  toggleCameraHide,
  setSidebarOpen,
  toggleSidebar,
  closeSidebar,
  isSidebarOpen,
  isCompactSidebar,
  unhideCamera,
} = useTeslaCam();

import { useKeyboardShortcuts } from '../composables/useKeyboardShortcuts.ts';

watch(
  isCompactSidebar,
  (compact) => {
    setSidebarOpen(!compact);
  },
  { immediate: true }
);

watch([isCompactSidebar, isSidebarOpen], ([compact, open]) => {
  if (typeof document !== 'undefined') {
    document.body.classList.toggle('sidebar-open', compact && open);
  }
});

function onSelectEvent(event: Parameters<typeof selectEvent>[0]): void {
  if (isCompactSidebar.value) closeSidebar();
  selectEvent(event);
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && isCompactSidebar.value && isSidebarOpen.value) {
    closeSidebar();
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown);
  if (typeof document !== 'undefined') {
    document.body.classList.remove('sidebar-open');
  }
});

useKeyboardShortcuts({
  togglePlay,
  prevClip,
  nextClip,
  prevEvent,
  nextEvent,
  markIn,
  markOut,
  clearMarks,
  captureScreenshot,
  exportVideo,
  openSettings,
  openHelp,
  frameBack,
  frameForward,
  changeLayout,
  changeFocusCamera,
});
</script>

<style scoped>
@reference "tailwindcss";

.main-content {
  @apply flex flex-1 overflow-hidden;
}

.sidebar-overlay {
  @apply pointer-events-none fixed inset-0 z-250 bg-black/60 opacity-0 backdrop-blur-sm transition-opacity duration-300 ease-out;
}

.sidebar-overlay.open {
  @apply pointer-events-auto opacity-100;
}

.player-container {
  @apply flex min-w-0 flex-1 flex-col overflow-hidden bg-(--bg-void);
}

.loading-overlay {
  @apply fixed inset-0 z-1000 flex flex-col items-center justify-center gap-4 backdrop-blur-sm;
  background-color: var(--c-loading-scrim);
}

.loading-overlay.hidden {
  display: none;
}

.loading-spinner {
  @apply size-12 rounded-full border-[3px] border-(--border) border-t-(--accent);
  animation: spin 1s linear infinite;
}

.loading-text {
  @apply text-[0.95rem] tracking-wider text-(--text-secondary);
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* ==================== PLAYER AREA ==================== */
.player-area {
  @apply relative z-1 flex min-h-0 flex-1 flex-col overflow-hidden bg-(--bg-void);
  /* Keep below sidebar (z-index: 200) on mobile */
}

/* ==================== FLOATING BRAND ==================== */
.header-brand {
  @apply absolute top-3 left-3 z-150 flex cursor-pointer items-center justify-center rounded-full border-none bg-transparent p-1 transition-transform duration-200;
  filter: drop-shadow(0 2px 8px rgb(0 0 0 / 45%));
}

.header-brand:hover {
  transform: scale(1.05);
}

.header-brand:active {
  transform: scale(0.96);
}

.brand-icon {
  @apply block size-9;
}

.brand-gradient-start {
  stop-color: var(--accent);
}

.brand-gradient-end {
  stop-color: var(--c-brand-end);
}

.brand-dot {
  fill: var(--accent);
}

@media only screen and (max-width: 768px) {
  .header-brand {
    @apply top-2 left-2;
  }

  .brand-icon {
    @apply size-8;
  }
}

/* ==================== BOTTOM BAR ==================== */
.bottom-bar {
  @apply relative z-20 flex flex-col border-t border-(--border) bg-(--bg-secondary);
}

/* Slotted app actions styled to match PlaybackControls' control-group buttons */
.app-action-btn {
  @apply flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border-none bg-transparent text-(--text-secondary) transition-all duration-200;
}

.app-action-btn:hover {
  @apply bg-(--bg-elevated) text-(--accent);
}

.app-action-btn:active {
  @apply scale-95;
}

.app-action-btn svg {
  @apply size-4.5;
}

@media only screen and (max-width: 768px) {
  .app-action-btn {
    @apply size-9;
  }
}

@media only screen and (orientation: landscape) and (max-height: 500px) {
  .player-area {
    @apply flex-row;
  }

  .bottom-bar {
    @apply h-full shrink-0 flex-row border-t-0 border-l border-(--border);
  }

  .app-action-btn {
    @apply size-8;
  }
}
</style>
