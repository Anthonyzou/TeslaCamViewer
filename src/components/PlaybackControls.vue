<template>
  <div class="controls z-20">
    <!-- Primary Playback Group -->
    <div class="control-group control-group-playback">
      <button id="playPauseBtn" class="control-btn" :disabled="!hasEvent" :aria-label="isPlaying ? 'Pause' : 'Play'"
        @click="emit('togglePlay')">
        <Play class="play-icon" :size="24" :style="{ display: isPlaying ? 'none' : '' }" aria-hidden="true" />
        <Pause class="pause-icon" :size="24" :style="{ display: isPlaying ? '' : 'none' }" aria-hidden="true" />
      </button>

      <div class="speed-control layout-control">
        <button id="speedBtn" class="control-btn layout-btn" :class="{ active: isSpeedMenuOpen }" :disabled="!hasEvent"
          :title="t('controls.speed')" :aria-expanded="isSpeedMenuOpen" aria-haspopup="true"
          @click="isSpeedMenuOpen = !isSpeedMenuOpen">
          <span class="layout-btn-label">{{ selectedSpeedLabel }}</span>
        </button>

        <div class="layout-menu speed-menu" :class="{ hidden: !isSpeedMenuOpen }" role="menu">
          <div class="layout-menu-header">{{ t('controls.speed') }}</div>
          <button v-for="speed in speedOptions" :key="speed" class="
            layout-menu-option
          "
            :class="{ active: selectedSpeed === speed }" role="menuitemradio" :aria-checked="selectedSpeed === speed"
            @click="selectSpeed(speed)">
            <span class="layout-menu-label">{{ speed }}x</span>
            <Check v-if="selectedSpeed === speed" :size="14" class="
              layout-menu-check
            " />
          </button>
        </div>
      </div>

      <button id="loopBtn" type="button" class="control-btn" :class="{ active: isLooping }" :disabled="!hasEvent"
        :aria-pressed="isLooping" title="Toggle Loop" @click="emit('toggleLoop')">
        <Repeat :size="20" />
      </button>
      <input type="checkbox" id="loopCheckbox" class="hidden" :checked="isLooping" />
    </div>

    <!-- Export Group -->
    <div class="control-group control-group-export">
      <button id="markInBtn" class="control-btn" :disabled="!hasEvent" :title="t('controls.markIn')"
        @click="emit('markIn')">
        <CornerLeftUp :size="20" color="#4caf50" />
      </button>

      <button id="markOutBtn" class="control-btn" :disabled="!hasEvent" :title="t('controls.markOut')"
        @click="emit('markOut')">
        <CornerRightUp :size="20" color="#f44336" />
      </button>

      <div class="export-dropdown-container">
        <button id="exportBtn" class="control-btn export-main-btn" :disabled="!hasEvent" :title="t('controls.export')"
          @click="emit('exportVideo')">
          <Download :size="20" />
        </button>

        <button id="exportDropdownBtn" class="control-btn dropdown-toggle" :disabled="!hasEvent"
          :title="t('controls.exportOptions')" @click="isExportDropdownOpen = !isExportDropdownOpen">
          <ChevronDown :size="14" />
        </button>
      </div>
    </div>

    <div id="exportDropdown" class="export-dropdown" :class="{ hidden: !isExportDropdownOpen }">
      <div class="export-dropdown-header">
        {{ t('export.header') }}
      </div>

      <!-- Capture Screenshot -->
      <button class="export-option export-action-btn" data-action="screenshot" @click="onScreenshotClick">
        <Camera :size="18" class="icon-mr-2" />
        <span>{{ t('controls.screenshot') }}</span>
      </button>

      <!-- Export Video with Format -->
      <div class="export-video-group">
        <button class="export-option export-action-btn" data-camera="all" id="exportVideoBtn"
          @click="onExportVideoClick">
          <Video :size="18" class="icon-mr-2" />
          <span>{{ t('export.exportVideo') }}</span>
        </button>
      </div>
      <div class="export-video-group">
        <button class="export-option export-action-btn" data-camera="all" id="exportVideoBtn"
          @click="emit('clearMarks')">
          <X :size="18" class="icon-mr-2" />
          <span>{{ t('controls.clearMarks') }}</span>
        </button>
      </div>

      <div class="export-dropdown-divider"></div>

      <!-- Export Settings -->
      <div class="export-settings-header">Settings</div>

      <label class="export-option export-checkbox-option">
        <input type="checkbox" id="privacyModeCheckbox" v-model="privacyMode" />
        <span class="export-checkbox-label">{{ t('export.privacyMode') }}</span>
        <span class="export-option-hint">{{
          t('export.privacyModeHint')
          }}</span>
      </label>
    </div>
    <!-- View Controls Group -->
    <div class="control-group control-group-view">
      <div class="layout-control">
        <button id="layoutBtn" class="control-btn layout-btn" :class="{ active: isLayoutMenuOpen }"
          :title="t('controls.layout')" :aria-expanded="isLayoutMenuOpen" aria-haspopup="true"
          @click="isLayoutMenuOpen = !isLayoutMenuOpen">
          <LayoutGrid :size="18" />
          <span class="layout-btn-label">{{ selectedLayoutLabel }}</span>
          <ChevronDown :size="12" class="layout-btn-chevron" />
        </button>

        <div class="layout-menu" :class="{ hidden: !isLayoutMenuOpen }" role="menu">
          <div class="layout-menu-header">{{ t('controls.layout') }}</div>
          <button v-for="option in layoutOptions" :key="option.value" type="button" class="
            layout-menu-option
          "
            :class="{ active: selectedLayout === option.value }" role="menuitemradio"
            :aria-checked="selectedLayout === option.value" @click="selectLayout(option.value)">
            <component :is="option.icon" :size="16" class="layout-menu-icon" />
            <span class="layout-menu-label">{{ option.label }}</span>
            <Check v-if="selectedLayout === option.value" :size="14" class="
              layout-menu-check
            " />
          </button>
        </div>
      </div>

      <div class="layout-control" id="focusCameraControl"
        :style="{ display: selectedLayout === 'layout-focus' ? '' : 'none' }">
        <button id="focusCameraBtn" class="control-btn layout-btn" :class="{ active: isFocusMenuOpen }"
          :title="t('controls.camera')" :aria-expanded="isFocusMenuOpen" aria-haspopup="true"
          @click="isFocusMenuOpen = !isFocusMenuOpen">
          <Crosshair :size="18" />
          <span class="layout-btn-label">{{ selectedFocusCameraLabel }}</span>
          <ChevronDown :size="12" class="layout-btn-chevron" />
        </button>

        <div class="layout-menu" :class="{ hidden: !isFocusMenuOpen }" role="menu">
          <div class="layout-menu-header">{{ t('controls.camera') }}</div>
          <button v-for="camera in focusCameraOptions" :key="camera.value" type="button" class="
            layout-menu-option
          "
            :class="{ active: focusCamera === camera.value }" role="menuitemradio"
            :aria-checked="focusCamera === camera.value" @click="selectFocusCamera(camera.value)">
            <Video :size="16" class="layout-menu-icon" />
            <span class="layout-menu-label">{{ camera.label }}</span>
            <Check v-if="focusCamera === camera.value" :size="14" class="
              layout-menu-check
            " />
          </button>
        </div>
      </div>

      <button id="resetLayoutBtn" class="control-btn hidden" title="Reset camera positions to layout defaults"
        @click="emit('resetLayout')">
        <RotateCcw :size="20" />
      </button>

      <div class="sync-status">
        <span class="sync-source" :data-source="syncSource" :title="syncSourceLabel"></span>
      </div>
    </div>

    <!-- App-level actions (stats/help/settings) grouped with the controls -->
    <div v-if="$slots.actions" class="control-group control-group-actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  Camera,
  Check,
  ChevronDown,
  Columns2,
  CornerLeftUp,
  CornerRightUp,
  Crosshair,
  Download,
  Grid2x2,
  LayoutGrid,
  LayoutPanelLeft,
  Pause,
  PictureInPicture2,
  Play,
  Repeat,
  RotateCcw,
  Rows2,
  SquareSplitHorizontal,
  Video,
  X
} from '@lucide/vue';
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useI18n } from '../composables/useI18n';

const props = withDefaults(
  defineProps<{
    hasEvent?: boolean;
    isPlaying?: boolean;
    speed?: string;
    isLooping?: boolean;
    layout?: string;
    focusCamera?: string | null;
    syncSource?: 'unknown' | 'cache' | 'b2';
  }>(),
  {
    hasEvent: false,
    isPlaying: false,
    speed: '1',
    isLooping: false,
    layout: 'layout-6-3',
    focusCamera: 'front',
    syncSource: 'unknown',
  }
);

const SYNC_SOURCE_LABELS: Record<NonNullable<typeof props.syncSource>, string> = {
  cache: 'Video: cached',
  b2: 'Video: streaming from B2',
  unknown: 'Video: not loaded',
};

const syncSourceLabel = computed<string>(
  () => SYNC_SOURCE_LABELS[props.syncSource ?? 'unknown']
);

const emit = defineEmits<{
  (e: 'togglePlay'): void;
  (e: 'changeSpeed', speed: string): void;
  (e: 'toggleLoop'): void;
  (e: 'markIn'): void;
  (e: 'markOut'): void;
  (e: 'clearMarks'): void;
  (e: 'exportVideo'): void;
  (e: 'changeLayout', layout: string): void;
  (e: 'changeFocusCamera', camera: string): void;
  (e: 'resetLayout'): void;
  (e: 'frameBack'): void;
  (e: 'frameForward'): void;
  (e: 'prevEvent'): void;
  (e: 'nextEvent'): void;
  (e: 'captureScreenshot'): void;
}>();

const selectedSpeed = ref(props.speed || '1');
const selectedLayout = ref(props.layout || 'layout-6-3');
const focusCamera = ref(props.focusCamera || 'front');
const isExportDropdownOpen = ref(false);
const isLayoutMenuOpen = ref(false);
const isFocusMenuOpen = ref(false);
const isSpeedMenuOpen = ref(false);
const privacyMode = ref(false);

watch(
  () => props.layout,
  (l) => {
    if (l) selectedLayout.value = l;
  }
);

watch(
  () => props.focusCamera,
  (c) => {
    if (c) focusCamera.value = c;
  }
);

watch(
  () => props.speed,
  (s) => {
    if (s) selectedSpeed.value = s;
  }
);

const { t } = useI18n();

const layoutOptions = computed(() => {
  const grid3x2Label = t('layouts.grid3x2');
  return [
    { value: 'grid-2x2', label: t('layouts.grid2x2'), icon: Grid2x2 },
    {
      value: 'grid-3x2',
      label: grid3x2Label === 'layouts.grid3x2' ? '3×2 Grid (6 Cam)' : grid3x2Label,
      icon: Rows2,
    },
    { value: 'layout-6-3', label: t('layouts.layout63'), icon: LayoutPanelLeft },
    { value: 'layout-4-3', label: t('layouts.layout43'), icon: LayoutGrid },
    { value: 'layout-all-16-9', label: t('layouts.all169'), icon: Columns2 },
    { value: 'layout-front-left', label: t('layouts.frontLeft'), icon: SquareSplitHorizontal },
    { value: 'layout-front-right', label: t('layouts.frontRight'), icon: SquareSplitHorizontal },
    { value: 'layout-front-repeaters', label: t('layouts.frontRepeaters'), icon: Columns2 },
    { value: 'layout-focus', label: t('layouts.focus'), icon: PictureInPicture2 },
  ];
});

const focusCameraOptions = computed(() => [
  { value: 'front', label: t('cameras.front') },
  { value: 'back', label: t('cameras.back') },
  { value: 'left_repeater', label: t('cameras.left_repeater') },
  { value: 'right_repeater', label: t('cameras.right_repeater') },
  { value: 'left_pillar', label: t('cameras.left_pillar') },
  { value: 'right_pillar', label: t('cameras.right_pillar') },
]);

const speedOptions = ['0.25', '0.5', '0.75', '1', '1.25', '1.5', '2', '5'];

const selectedSpeedLabel = computed(() => `${selectedSpeed.value}x`);

const selectedLayoutLabel = computed(
  () =>
    layoutOptions.value.find((option) => option.value === selectedLayout.value)
      ?.label ?? ''
);

const selectedFocusCameraLabel = computed(
  () =>
    focusCameraOptions.value.find(
      (option) => option.value === focusCamera.value
    )?.label ?? ''
);

function closeMenus(): void {
  isLayoutMenuOpen.value = false;
  isFocusMenuOpen.value = false;
  isSpeedMenuOpen.value = false;
  isExportDropdownOpen.value = false;
}

function selectSpeed(speed: string): void {
  selectedSpeed.value = speed;
  emit('changeSpeed', speed);
  closeMenus();
}

function selectLayout(value: string): void {
  selectedLayout.value = value;
  emit('changeLayout', value);
  closeMenus();
}

function selectFocusCamera(value: string): void {
  focusCamera.value = value;
  emit('changeFocusCamera', value);
  closeMenus();
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') closeMenus();
}

function onDocumentClick(event: MouseEvent): void {
  const target = event.target as HTMLElement | null;
  if (!target?.closest('.layout-control')) {
    isLayoutMenuOpen.value = false;
    isFocusMenuOpen.value = false;
    isSpeedMenuOpen.value = false;
  }
  if (!target?.closest('#exportDropdown, #exportDropdownBtn')) {
    isExportDropdownOpen.value = false;
  }
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick);
  document.addEventListener('keydown', onKeydown);
});

onUnmounted(() => {
  document.removeEventListener('click', onDocumentClick);
  document.removeEventListener('keydown', onKeydown);
});

function onScreenshotClick(): void {
  isExportDropdownOpen.value = false;
  emit('captureScreenshot');
}

function onExportVideoClick(): void {
  isExportDropdownOpen.value = false;
  emit('exportVideo');
}
</script>

<style scoped>
@reference "tailwindcss";

/* ==================== CONTROLS ==================== */
.controls {
  @apply relative flex flex-wrap items-center justify-center gap-2 bg-(--bg-secondary) px-4 py-1.5;
}



.control-btn {
  @apply flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-(--border) bg-(--bg-tertiary) text-(--text-secondary) transition-all duration-200;
}

@media (hover: hover) {
  .control-btn:hover:not(:disabled) {
    @apply border-(--accent) bg-(--bg-elevated) text-(--accent);
    /* Removed box-shadow blur — 15px blur repaint was saturating main thread
       * during rapid mouse movement and starving video decode. Border-color
       * change reads visually nearly identical and is essentially free. */
  }
}

.control-btn:active:not(:disabled) {
  @apply scale-95;
}

.control-btn:disabled {
  @apply cursor-not-allowed opacity-25;
}

.control-btn.active {
  @apply border-(--accent) bg-(--accent-subtle) text-(--accent);
  /* Tight glow — active buttons (e.g. Play while playing) would otherwise
     * hold a 15px blur shadow indefinitely, continuously paid on every paint. */
  box-shadow: 0 0 4px var(--accent-glow);
}

.control-btn svg {
  @apply size-4.5;
}

/* Control Groups */
.control-group {
  @apply flex items-center gap-1 rounded-lg border border-(--border) bg-(--bg-tertiary) px-1.5 py-0.5;
}

.control-group .control-btn {
  @apply size-8 border-none bg-transparent;
}

@media (hover: hover) {
  .control-group .control-btn:hover:not(:disabled) {
    @apply bg-(--bg-elevated);
    box-shadow: none;
  }
}

.control-group-playback {
  @apply shrink-0;
}

.control-group-export {
  @apply shrink-0;
}

.control-group-view {
  @apply shrink-0;
}

.control-group-overlays {
  @apply ml-1 shrink-0 border-l border-(--border) pl-2;
}

.overlay-toggle-btn {
  @apply relative min-w-8 rounded-md p-0;
  width: 32px !important;
  height: 32px !important;
}

.overlay-toggle-btn svg {
  @apply size-4.5;
}

.overlay-toggle-btn.active {
  @apply bg-(--accent) text-white;
}

.overlay-toggle-btn.active:hover:not(:disabled) {
  @apply bg-(--accent) brightness-110;
}

/* Export dropdown enhancements */
.export-dropdown-divider {
  @apply my-2 h-px bg-(--border);
}

.export-option svg {
  @apply shrink-0;
}

.export-option {
  @apply flex items-center gap-2;
}

/* Loop button active state */
#loopBtn.active {
  @apply bg-(--accent-subtle) text-(--accent);
}

.event-nav-separator {
  @apply mx-1.5 h-7 w-px;
  background: linear-gradient(180deg,
      transparent 0%,
      var(--border) 50%,
      transparent 100%);
}

/* Export Dropdown */
.export-dropdown-container {
  @apply relative inline-flex items-center;
}

.export-dropdown-container .dropdown-toggle {
  @apply -ml-px min-w-7 rounded-l-none p-1.5;
}

.export-dropdown-container #exportBtn {
  @apply rounded-r-none;
}

.export-dropdown {
  @apply absolute bottom-full left-1/2 z-1000 mb-2.5 min-w-65 -translate-x-1/2 overflow-hidden rounded-[10px] border border-(--glass-border) bg-(--glass) shadow-(--shadow-lg) backdrop-blur-[20px];
  -webkit-backdrop-filter: blur(20px);
  backdrop-filter: blur(20px);
}

.export-dropdown.hidden {
  @apply hidden;
}

.export-dropdown-header {
  @apply border-b border-(--border) px-3.5 pt-2.5 pb-1.5 text-[0.7rem] tracking-[0.08em] text-(--text-muted) uppercase;
}

.export-option {
  @apply block w-full cursor-pointer border-none bg-transparent px-3.5 py-2.5 text-left text-[0.85rem] text-(--text-primary) transition-all duration-150;
}

.export-option:hover {
  @apply bg-(--accent-subtle) text-(--accent);
}

/* Export format row */
.export-format-row {
  @apply flex cursor-default items-center justify-between gap-2;
}

.export-format-row:hover {
  @apply bg-transparent text-inherit;
}

.export-format-row label {
  @apply text-[0.8rem] text-(--text-secondary);
}

.export-format-select {
  @apply cursor-pointer rounded border border-(--border) bg-(--bg-tertiary) px-2 py-1 text-[0.8rem] text-(--text-primary);
}

.export-format-select:hover {
  @apply border-(--accent);
}

.export-format-select:focus {
  @apply border-(--accent) outline-none;
}

/* Export action buttons (Screenshot, Export Video, Insurance Report) */
.export-action-btn {
  @apply mx-1.5 my-1 flex w-[calc(100%-0.75rem)] cursor-pointer items-center gap-2 rounded-md border-none px-3 py-2.5 text-left font-[inherit] text-[0.8rem] text-(--text-primary) transition-all duration-150;
  background: linear-gradient(135deg,
      color-mix(in srgb, var(--c-palette-accent) 8%, transparent),
      color-mix(in srgb, var(--c-palette-accent) 2%, transparent));
  border-left: 3px solid var(--accent);
}

.export-action-btn:hover {
  background: linear-gradient(135deg,
      color-mix(in srgb, var(--c-palette-accent) 15%, transparent),
      color-mix(in srgb, var(--c-palette-accent) 5%, transparent));
}

.export-action-btn svg {
  @apply size-4 shrink-0 text-(--accent);
}

/* Export Video + Format group */
.export-video-group {
  @apply mx-1.5 my-1 flex w-[calc(100%-0.75rem)] items-stretch overflow-hidden rounded-md;
}

.export-video-group .export-action-btn {
  @apply m-0 w-auto flex-1 rounded-none;
}

.export-video-group .export-format-select {
  @apply rounded-none border-none border-l border-(--border) bg-(--bg-tertiary) px-2.5 py-0 text-xs text-(--text-secondary) cursor-pointer transition-all duration-150;
}

.export-video-group .export-format-select:hover {
  @apply bg-(--accent-subtle) text-(--accent);
}

.export-video-group .export-format-select:focus {
  @apply bg-(--accent-subtle) outline-none;
}

/* Export settings section */
.export-settings-header {
  @apply mt-0.5 px-3 pt-1.5 pb-0.5 text-[0.6rem] tracking-[0.08em] text-(--text-muted) uppercase;
}

/* Export checkbox options */
.export-checkbox-option {
  @apply mx-1.5 my-1 flex w-[calc(100%-0.75rem)] cursor-pointer flex-row items-center justify-between gap-2 rounded-md px-3 py-1.5 transition-[background] duration-150;
}

.export-checkbox-option:hover {
  @apply bg-(--accent-subtle);
}

.export-checkbox-option input[type='checkbox'] {
  @apply hidden;
}

.export-checkbox-content {
  @apply flex flex-1 flex-col gap-0.5;
}

.export-checkbox-label {
  @apply flex items-center gap-2 text-[0.8rem] whitespace-nowrap text-(--text-primary);
}

.export-checkbox-label::before {
  @apply size-3.5 shrink-0 rounded-[3px] border-[1.5px] border-(--text-muted) transition-all duration-150;
  content: '';
}

.export-checkbox-option input:checked+.export-checkbox-label::before {
  @apply border-(--accent) bg-(--accent) bg-no-repeat bg-center;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z'/%3E%3C/svg%3E");
  background-size: 10px;
}

.export-checkbox-option:hover .export-checkbox-label::before {
  @apply border-(--accent);
}

.export-option-hint {
  @apply shrink-0 text-right text-[0.65rem] leading-[1.2] whitespace-nowrap text-(--text-muted);
}

/* Privacy mode checkbox option (legacy - keep for compatibility) */
.privacy-mode-option {
  @apply flex cursor-pointer flex-col gap-1 px-3.5 py-2.5;
  border-bottom: none !important;
}

.privacy-mode-option input[type='checkbox'] {
  @apply hidden;
}

.privacy-mode-option>span:first-of-type {
  @apply flex items-center gap-2 text-[0.85rem] text-(--text-primary);
}

.privacy-mode-option>span:first-of-type::before {
  @apply size-4 shrink-0 rounded-[3px] border-2 border-(--text-muted) transition-all duration-150;
  content: '';
}

.privacy-mode-option input:checked+span::before {
  @apply border-(--accent) bg-(--accent) bg-no-repeat bg-center;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z'/%3E%3C/svg%3E");
  background-size: 12px;
}

.privacy-mode-hint {
  @apply ml-6 text-[0.7rem] text-(--text-muted);
}

.privacy-mode-option:hover {
  @apply bg-(--accent-subtle);
}

.privacy-mode-option:hover>span:first-of-type::before {
  @apply border-(--accent);
}

/* Layout name on second line in export dropdown */
.export-option .layout-name-line {
  @apply mt-0.5 block text-xs text-(--text-secondary);
}

/* Speed & Layout Controls */
.speed-control,
.layout-control {
  @apply flex shrink-0 items-center gap-2;
}

.layout-control {
  @apply relative;
}

.layout-label {
  @apply font-(family-name:--font-ui) text-xs tracking-wider text-(--text-muted) uppercase;
}

/* Layout/speed picker button. Must out-specify
   `.control-group .control-btn`, which forces a fixed square width. */
.control-group .control-btn.layout-btn {
  @apply h-8 w-auto min-w-8 shrink-0 gap-1.5 px-2.5;
}

.layout-btn-label {
  @apply max-w-32 truncate font-(family-name:--font-ui) text-[0.75rem] font-medium;
}

/* Speed value is the primary readout, so render it larger than the
   layout/camera labels that share this button style. */
.speed-control .layout-btn-label {
  @apply text-[0.95rem] font-semibold tabular-nums;
}

.layout-btn-chevron {
  @apply opacity-60;
}

/* Layout/speed popup - matches the export dropdown styling */
.layout-menu {
  @apply absolute bottom-full left-0 z-1000 mb-2.5 max-h-[60vh] min-w-56 overflow-y-auto rounded-[10px] border border-(--glass-border) bg-(--glass) py-1 shadow-(--shadow-lg) backdrop-blur-[20px];
  -webkit-backdrop-filter: blur(20px);
  backdrop-filter: blur(20px);
}

.layout-menu.hidden {
  @apply hidden;
}

.speed-menu {
  @apply min-w-32;
}

.layout-menu-header {
  @apply border-b border-(--border) px-3.5 pt-2.5 pb-1.5 text-[0.7rem] tracking-[0.08em] text-(--text-muted) uppercase;
}

.layout-menu-option {
  @apply flex w-full cursor-pointer items-center gap-2.5 border-none bg-transparent px-3.5 py-2 text-left font-(family-name:--font-ui) text-[0.85rem] text-(--text-primary) transition-all duration-150;
}

.layout-menu-option:hover {
  @apply bg-(--accent-subtle) text-(--accent);
}

.layout-menu-option.active {
  @apply bg-(--accent-subtle) text-(--accent);
}

.layout-menu-icon {
  @apply shrink-0 opacity-70;
}

.layout-menu-option.active .layout-menu-icon,
.layout-menu-option:hover .layout-menu-icon {
  @apply opacity-100;
}

.layout-menu-label {
  @apply flex-1 truncate;
}

.layout-menu-check {
  @apply shrink-0;
}

.loop-control {
  @apply ml-3 flex shrink-0 items-center;
}

.loop-label {
  @apply flex cursor-pointer items-center gap-2 font-(family-name:--font-ui) text-xs tracking-wider text-(--text-muted) uppercase select-none;
}

.loop-label input[type='checkbox'] {
  @apply size-4 cursor-pointer accent-(--accent);
}

.loop-label input[type='checkbox']:disabled {
  @apply cursor-not-allowed opacity-25;
}

.loop-label:has(input:disabled) {
  @apply cursor-not-allowed opacity-40;
}

/* ==================== VIDEO SOURCE INDICATOR ==================== */
.sync-status {
  @apply relative ml-auto;
}

.sync-source {
  @apply inline-block size-2.5 rounded-full bg-(--text-muted) transition-[background-color] duration-300;
}

.sync-source[data-source="cache"] {
  @apply bg-(--success) shadow-[0_0_10px_var(--success-glow)];
}

.sync-source[data-source="b2"] {
  @apply bg-(--danger) shadow-[0_0_10px_var(--danger-glow)];
}

@media only screen and (max-width: 768px) {
  .controls {
    @apply gap-1.5 px-2 py-1;
  }

  .control-group {
    @apply gap-0.5 px-1 py-0.5;
  }

  .control-group .control-btn {
    @apply size-9;
  }

  .control-group .control-btn.layout-btn {
    @apply h-9 w-auto min-w-9 gap-1 px-2;
  }

  .layout-control:not(.speed-control) .control-btn.layout-btn {
    @apply w-9 px-0;
  }

  /* Keep the current speed visible on mobile; layout/camera stay icon-only. */
  .layout-btn-label {
    @apply hidden;
  }

  .speed-control .layout-btn-label {
    @apply block max-w-none text-[0.85rem] font-semibold tabular-nums;
  }

  .layout-btn-chevron {
    @apply hidden;
  }

  /* Fixed to the viewport so the popup can't be clipped by the control
     group or pushed off-screen when the controls wrap. */
  .layout-menu {
    @apply fixed inset-x-3 max-h-[60dvh] min-w-0;
    bottom: calc(env(safe-area-inset-bottom) + 6rem);
  }
}

@media only screen and (orientation: landscape) and (max-height: 500px) {
  .controls {
    @apply h-full flex-col flex-wrap content-center justify-center gap-1 px-1 py-1.5;
  }

  .control-group {
    @apply flex-col gap-0.5 px-0.5 py-1;
  }

  .control-group .control-btn {
    @apply size-8;
  }

  .control-group .control-btn.layout-btn {
    @apply h-8 w-8 min-w-8 gap-0 px-0;
  }

  .speed-control .control-btn.layout-btn {
    @apply w-auto min-w-8 px-1;
  }

  .layout-btn-label {
    @apply hidden;
  }

  .speed-control .layout-btn-label {
    @apply block max-w-none text-[0.75rem] font-semibold tabular-nums;
  }

  .layout-btn-chevron {
    @apply hidden;
  }

  .export-dropdown-container {
    @apply flex-col;
  }

  .export-dropdown-container #exportBtn {
    @apply rounded-lg rounded-b-none;
  }

  .export-dropdown-container .dropdown-toggle {
    @apply -mt-px ml-0 h-5 w-8 min-w-0 rounded-lg rounded-t-none p-0;
  }

  .sync-status {
    @apply mt-0.5 ml-0;
  }

  /* Anchor popups to the left of the vertical right bar so they never clip
     or overflow the short landscape viewport. */
  .layout-menu,
  .export-dropdown {
    @apply fixed inset-x-auto top-auto bottom-3 left-auto mb-0 max-h-[calc(100dvh-1.5rem)] w-56 min-w-0 translate-x-0 overflow-y-auto;
    right: calc(env(safe-area-inset-right) + 9rem);
  }

  .speed-menu {
    @apply w-32;
  }
}
</style>
