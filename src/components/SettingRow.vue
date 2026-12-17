<template>
  <div class="
    flex flex-wrap items-center justify-between gap-2 border-b border-(--border)
    py-3.5
    last:border-b-0
    max-md:gap-x-3 max-md:gap-y-2 max-md:py-4
  ">
    <label :for="htmlFor" class="
      text-[0.9rem] text-(--text-primary)
      max-md:min-w-0 max-md:flex-1 max-md:pr-2 max-md:text-[0.95rem]
    ">{{ label }}</label>
    <slot />
    <span v-if="hint" class="
      mt-1.5 w-full text-xs text-(--text-muted)
      max-md:mt-0 max-md:text-[0.8rem] max-md:leading-relaxed
    ">{{ hint }}</span>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  htmlFor: string;
  label: string;
  hint?: string;
}>();
</script>
