<template>
  <div class="timeline-row">
    <!-- Timeline -->
    <div class="timeline-container">
      <div id="timeline" class="timeline" ref="timelineEl" @mousedown="onTimelineMouseDown">
        <div id="timelineProgress" class="timeline-progress" :style="progressStyle"></div>
        <div id="timelineScrubber" class="timeline-scrubber" :class="{ dragging: isDragging }"
          :style="scrubberStyle"></div>

        <!-- Current playback time, following the scrubber -->
        <div v-if="totalDuration > 0" id="timelineTimeIndicator" class="
          timeline-time-indicator
        "
          :style="timeIndicatorStyle">
          {{ currentTimeLabel }}
        </div>

        <!-- Total duration anchored to the end of the scrub area -->
        <div v-if="totalDuration > 0" id="timelineDuration" class="
          timeline-duration
        ">
          {{ durationLabel }}
        </div>

        <div id="timelineClips" class="timeline-clips">
          <!-- Clip Boundary Markers -->
          <div v-for="(pct, idx) in clipMarkers" :key="'clip-' + idx" class="
            clip-marker
          " :style="getPercentStyle(pct)">
          </div>

          <!-- Sentry Trigger Marker -->
          <div v-if="sentryMarker !== null" class="sentry-trigger-marker" :style="getPercentStyle(sentryMarker)"
            title="Sentry Trigger"></div>
        </div>

        <!-- IN / OUT Visual Markers -->
        <div class="clip-markers">
          <div v-if="inPoint !== null" class="mark-in-marker" :style="getMarkerStyle(inPoint)">
            <span class="marker-label">IN</span>
          </div>
          <div v-if="outPoint !== null" class="mark-out-marker" :style="getMarkerStyle(outPoint)">
            <span class="marker-label">OUT</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core';
import { computed, onUnmounted, ref } from 'vue';
import { useClipMarking } from '../composables/useClipMarking';
import { formatPlaybackTime, useTimeline } from '../composables/useTimeline';
import { videoPlayer } from '../composables/useVideoPlayer';

defineProps<{
  hasEvent: boolean;
}>();

const timelineEl = ref<HTMLElement | null>(null);
const isVertical = useMediaQuery(
  '(orientation: landscape) and (max-height: 500px)'
);

const {
  currentTime,
  totalDuration,
  isDragging,
  clipMarkers,
  sentryMarker,
  progressPercent,
  seekToPercent,
} = useTimeline();

const currentTimeLabel = computed(() => formatPlaybackTime(currentTime.value));
const durationLabel = computed(() => formatPlaybackTime(totalDuration.value));

const progressStyle = computed(() =>
  isVertical.value
    ? { height: `${progressPercent.value}%` }
    : { width: `${progressPercent.value}%` }
);

const scrubberStyle = computed(() =>
  isVertical.value
    ? { top: `${progressPercent.value}%` }
    : { left: `${progressPercent.value}%` }
);

// Keep the floating label centered on the scrubber without letting it spill
// past either end of the timeline.
const timeIndicatorStyle = computed(() =>
  isVertical.value
    ? { top: `clamp(1rem, ${progressPercent.value}%, calc(100% - 1rem))` }
    : { left: `clamp(1.75rem, ${progressPercent.value}%, calc(100% - 1.75rem))` }
);

const { inPoint, outPoint } = useClipMarking(
  () => videoPlayer,
  () => timelineEl.value
);

function getPercentStyle(pct: number) {
  return isVertical.value ? { top: `${pct}%` } : { left: `${pct}%` };
}

function handleSeek(clientX: number, clientY: number) {
  if (!timelineEl.value || totalDuration.value <= 0) return;
  const rect = timelineEl.value.getBoundingClientRect();
  const ratio = isVertical.value
    ? (clientY - rect.top) / rect.height
    : (clientX - rect.left) / rect.width;
  const pct = Math.max(0, Math.min(1, ratio));
  seekToPercent(pct);
}

function onTimelineMouseDown(e: MouseEvent) {
  isDragging.value = true;
  handleSeek(e.clientX, e.clientY);
  window.addEventListener('mousemove', onTimelineMouseMove);
  window.addEventListener('mouseup', onTimelineMouseUp);
}

function onTimelineMouseMove(e: MouseEvent) {
  if (isDragging.value) {
    handleSeek(e.clientX, e.clientY);
  }
}

function onTimelineMouseUp() {
  if (isDragging.value) {
    isDragging.value = false;
    window.removeEventListener('mousemove', onTimelineMouseMove);
    window.removeEventListener('mouseup', onTimelineMouseUp);
  }
}

function getMarkerStyle(time: number) {
  const dur = totalDuration.value || 60;
  const pct = Math.max(0, Math.min(100, (time / dur) * 100));
  return getPercentStyle(pct);
}

onUnmounted(() => {
  window.removeEventListener('mousemove', onTimelineMouseMove);
  window.removeEventListener('mouseup', onTimelineMouseUp);
});
</script>

<style scoped>
@reference "tailwindcss";

/* ==================== TIMELINE ==================== */
/* Timeline row wrapper - contains timeline, zoom controls */
.timeline-row {
  @apply flex items-center bg-(--bg-secondary);
}

.timeline-container {
  @apply min-w-0 flex-1 overflow-visible px-3 py-1;
}

@media only screen and (max-width: 768px) {
  .timeline-container {
    @apply px-1.5;
  }
}

.timeline {
  @apply relative h-9 cursor-pointer rounded-md border border-(--border) bg-(--bg-tertiary) select-none overflow-visible;
  /* Allow markers to extend outside */
}

/* Timeline gradient overlay */
.timeline::before {
  @apply pointer-events-none absolute inset-0 rounded-md;
  content: '';
  background: linear-gradient(180deg,
      var(--c-overlay-white-3) 0%,
      transparent 50%);
}

.timeline-progress {
  @apply pointer-events-none absolute top-0 left-0 h-full w-0 rounded-l-md transition-[width] duration-150 ease-out;
  background: linear-gradient(90deg,
      var(--accent-subtle) 0%,
      var(--accent) 100%);
}

.timeline-scrubber {
  @apply pointer-events-none absolute top-1/2 left-0 z-10 size-3.5 cursor-grab rounded-full border-2 border-(--text-primary) bg-(--accent);
  transform: translate(-50%, -50%);
  /* Tight glow (was 15px blur) — scrubber animates every frame of playback,
     * so the repaint cost for its shadow is paid ~30 times per second.
     * Reducing blur radius by ~4x cuts per-frame paint work significantly. */
  box-shadow: 0 0 4px var(--accent-glow);
  transition:
    left 0.1s ease-out,
    transform 0.1s ease,
    box-shadow 0.2s ease;
}

.timeline-scrubber.dragging {
  @apply cursor-grabbing;
  transform: translate(-50%, -50%) scale(1.3);
  box-shadow: 0 0 8px var(--accent);
  transition:
    transform 0.1s ease,
    box-shadow 0.2s ease;
  /* Disable left transition while dragging */
}

/* Current time badge floating above (on top of) the scrubber */
.timeline-time-indicator {
  @apply pointer-events-none absolute z-20 min-w-13 rounded-md border border-(--border-accent) bg-(--bg-elevated) px-1.5 py-0.5 text-center font-mono text-[0.7rem] font-semibold whitespace-nowrap text-(--accent);
  bottom: calc(100% + 6px);
  transform: translateX(-50%);
  box-shadow: var(--shadow-sm);
}

/* Total duration pinned to the end of the scrub area */
.timeline-duration {
  @apply pointer-events-none absolute top-1/2 right-2 z-20 rounded border border-(--border) bg-(--bg-elevated) px-1.5 py-0.5 font-mono text-[0.65rem] font-medium whitespace-nowrap text-(--text-secondary);
  transform: translateY(-50%);
}

/* Disable transitions during seeking for responsive feel */
.timeline.seeking .timeline-progress,
.timeline.seeking .timeline-scrubber {
  transition: none !important;
}

.timeline-clips {
  @apply pointer-events-none absolute top-0 left-0 size-full overflow-visible transition-transform duration-150 ease-out;
  /* Allow markers to extend outside */
}

/* Timeline Mini-map */
.timeline-minimap {
  @apply relative mb-1.5 h-5 cursor-pointer overflow-hidden rounded border border-(--border) bg-(--bg-tertiary);
}

.timeline-minimap.hidden {
  display: none;
}

.zoom-indicator {
  @apply pointer-events-none absolute -top-5 right-0 rounded border border-(--border-accent) bg-(--bg-tertiary) px-2 py-0.5 font-mono text-[0.7rem] font-semibold text-(--accent);
}

.clip-markers {
  @apply pointer-events-none absolute top-0 left-0 z-15 size-full;
}

.mark-in-marker {
  @apply pointer-events-none absolute -top-2 z-15 h-[calc(100%+16px)] w-0.75 bg-(--c-marker-in);
  box-shadow: 0 0 8px color-mix(in srgb, var(--c-marker-in) 60%, transparent);
}

.mark-in-marker .marker-label {
  @apply pointer-events-none absolute -top-4.5 -left-2.5 rounded-[3px] border border-(--c-marker-in) bg-black/85 px-1.5 py-0.5 text-[10px] font-bold whitespace-nowrap text-(--c-marker-in);
}

.mark-out-marker {
  @apply pointer-events-none absolute -top-2 z-15 h-[calc(100%+16px)] w-0.75 bg-(--c-marker-out);
  box-shadow: 0 0 8px color-mix(in srgb, var(--c-marker-out) 60%, transparent);
}

.mark-out-marker .marker-label {
  @apply pointer-events-none absolute -top-4.5 -left-3.5 rounded-[3px] border border-(--c-marker-out) bg-black/85 px-1.5 py-0.5 text-[10px] font-bold whitespace-nowrap text-(--c-marker-out);
}

.clip-marker {
  @apply pointer-events-auto absolute -top-1.5 h-[calc(100%+12px)] w-px bg-white/20;
}

.sentry-trigger-marker {
  @apply pointer-events-auto absolute -top-2.5 z-10 h-[calc(100%+20px)] w-1 cursor-pointer bg-(--danger);
  box-shadow:
    0 0 12px var(--danger-glow),
    0 0 20px var(--danger-glow);
}

.sentry-trigger-marker::before {
  @apply absolute -top-4 left-1/2 flex size-4.5 items-center justify-center rounded-full bg-(--danger) text-[12px] font-bold text-white;
  content: '!';
  transform: translateX(-50%);
  box-shadow: 0 0 8px var(--danger-glow);
}

.sentry-trigger-marker::after {
  @apply absolute -bottom-2 left-1/2 size-0;
  content: '';
  transform: translateX(-50%);
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
  border-top: 8px solid var(--danger);
}

@media only screen and (orientation: landscape) and (max-height: 500px) {
  .timeline-row {
    @apply h-full flex-col;
  }

  .timeline-container {
    @apply flex h-full flex-1 flex-col px-1 py-2;
  }

  .timeline {
    @apply h-full w-9;
  }

  .timeline-progress {
    @apply h-0 w-full rounded-t-md rounded-bl-none transition-[height] duration-150 ease-out;
    background: linear-gradient(180deg,
        var(--accent-subtle) 0%,
        var(--accent) 100%);
  }

  .timeline-scrubber {
    @apply top-0 left-1/2;
    transition:
      top 0.1s ease-out,
      transform 0.1s ease,
      box-shadow 0.2s ease;
  }

  .timeline-time-indicator {
    @apply bottom-auto;
    right: calc(100% + 6px);
    transform: translateY(-50%);
  }

  .timeline-duration {
    @apply top-auto right-auto bottom-1.5 left-1/2 px-1 text-[0.6rem];
    transform: translateX(-50%);
  }

  .clip-marker {
    @apply top-auto -left-1.5 h-px w-[calc(100%+12px)];
  }

  .sentry-trigger-marker {
    @apply top-auto -left-2.5 h-1 w-[calc(100%+20px)];
  }

  .sentry-trigger-marker::before {
    @apply top-1/2 -left-4;
    transform: translateY(-50%);
  }

  .sentry-trigger-marker::after {
    @apply top-1/2 right-0 bottom-auto left-auto;
    transform: translateY(-50%);
    border-top: 6px solid transparent;
    border-bottom: 6px solid transparent;
    border-left: 8px solid var(--danger);
    border-right: none;
  }

  .mark-in-marker,
  .mark-out-marker {
    @apply top-auto -left-2 h-0.75 w-[calc(100%+16px)];
  }

  .mark-in-marker .marker-label,
  .mark-out-marker .marker-label {
    @apply top-1/2 -left-7;
    transform: translateY(-50%);
  }
}
</style>
