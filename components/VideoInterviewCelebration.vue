<template>
  <!-- Shared "Congratulations" layout for the interview milestones: recording done (VideoInterviewRecordingDone,
       next step = trim) and trimming done (VideoInterviewTrimmingDone, next step = send). Phones get a full-height
       screen with the action card at thumb reach; desktop centres everything inside the 600 px interview card.
       Colours come from the tenant palette (--primary-color-* / --secondary-color-*), so CI tenants keep their brand. -->
  <div
    class="vi-celebrate relative isolate flex min-h-[calc(100dvh-6.5rem)] flex-col overflow-hidden px-5 pb-5 text-surface-900 lg:h-full lg:min-h-[600px] lg:items-center lg:px-12 lg:py-10"
  >
    <div class="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
      <span class="vi-orb vi-orb--a" />
      <span class="vi-orb vi-orb--b" />
      <span class="vi-orb vi-orb--c" />
    </div>

    <!-- Where the candidate is in the interview: Record → Trim → Send -->
    <ol
      class="mx-auto flex w-full max-w-xs items-start pt-1 lg:max-w-sm"
      :aria-label="t('videoInterview.desktop.done.stepsLabel')"
    >
      <template v-for="(step, index) in steps" :key="step.key">
        <li class="flex w-16 shrink-0 flex-col items-center gap-1.5" :aria-current="step.state === 'current' ? 'step' : undefined">
          <span
            class="flex size-8 items-center justify-center rounded-full text-sm font-bold transition-colors"
            :class="{
              'bg-secondary-500 text-white': step.state === 'done',
              'border-2 border-secondary-500 bg-white text-secondary-700 vi-step-current': step.state === 'current',
              'bg-surface-200 text-surface-500': step.state === 'upcoming',
            }"
          >
            <BaseIcon v-if="step.state === 'done'" class="text-sm ph-check-bold" />
            <template v-else>{{ index + 1 }}</template>
          </span>
          <span
            class="text-xs font-bold leading-4"
            :class="step.state === 'upcoming' ? 'text-surface-500' : 'text-surface-900'"
          >
            {{ step.label }}
          </span>
        </li>
        <li v-if="index < steps.length - 1" class="mt-4 h-0.5 flex-1 overflow-hidden rounded-full bg-surface-200" aria-hidden="true">
          <span
            class="block h-full origin-left rounded-full bg-secondary-500"
            :class="step.state === 'done' ? 'vi-connector-fill' : 'scale-x-0'"
          />
        </li>
      </template>
    </ol>

    <!-- Hero -->
    <div class="flex flex-1 flex-col items-center justify-center py-8 text-center lg:py-6">
      <div class="relative mb-7 flex size-28 items-center justify-center lg:mb-8 lg:size-32" aria-hidden="true">
        <span class="vi-ring absolute inset-0 rounded-full" />
        <span class="vi-ring vi-ring--late absolute inset-0 rounded-full" />
        <span class="absolute inset-3 rounded-full bg-secondary-50" />
        <!-- Behind the badge, so the burst comes out from under it -->
        <span
          v-for="piece in confetti"
          :key="piece.id"
          class="vi-confetti absolute left-1/2 top-1/2"
          :class="piece.shape"
          :style="piece.style"
        />
        <span
          class="vi-badge relative flex size-20 items-center justify-center rounded-full bg-secondary-500 text-white lg:size-24"
        >
          <svg viewBox="0 0 52 52" class="size-10 lg:size-12" fill="none">
            <path
              class="vi-check"
              d="M14 27.5 22.5 36 39 18"
              stroke="currentColor"
              stroke-width="5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </span>
      </div>

      <h1 class="vi-rise text-[30px] font-bold leading-9 tracking-tight lg:text-5xl lg:leading-[1.1]">
        {{ title }}
      </h1>
      <p
        class="vi-rise vi-rise--2 mt-3 max-w-[22rem] text-base leading-6 text-surface-600 lg:max-w-md lg:text-lg lg:leading-7"
      >
        {{ subtitle }}
      </p>
    </div>

    <!-- Action card -->
    <div
      class="vi-rise vi-rise--3 w-full rounded-2xl bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_-6px_rgba(16,24,40,0.10)] lg:max-w-md lg:border lg:border-surface-200 lg:p-5 lg:shadow-[0_12px_32px_-12px_rgba(16,24,40,0.18)]"
    >
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
type Milestone = 'trim' | 'send'

const props = defineProps<{
  /** The step that comes next: 'trim' after recording, 'send' after trimming. */
  next: Milestone
  title: string
  subtitle: string
}>()

const { t } = useI18n()

const order = ['record', 'trim', 'send'] as const
const steps = computed(() => {
  const currentIndex = order.indexOf(props.next)
  return order.map((key, index) => ({
    key,
    label: t(`videoInterview.desktop.done.steps.${key}`),
    state: index < currentIndex ? 'done' : index === currentIndex ? 'current' : 'upcoming',
  }))
})

// A small one-off burst around the badge. Fixed angles (no Math.random) so it looks the same on every render.
const confetti = Array.from({ length: 14 }, (_, id) => {
  const angle = (id / 14) * Math.PI * 2 + (id % 2 ? 0.18 : -0.12)
  const distance = 64 + (id % 3) * 14
  const colours = ['var(--primary-color-400)', 'var(--secondary-color-400)', 'var(--primary-color-300)', 'var(--secondary-color-300)']
  return {
    id,
    shape: id % 3 === 0 ? 'vi-confetti--dot' : 'vi-confetti--bar',
    style: {
      '--x': `${Math.round(Math.cos(angle) * distance)}px`,
      '--y': `${Math.round(Math.sin(angle) * distance)}px`,
      '--r': `${(id * 47) % 360}deg`,
      '--delay': `${180 + (id % 4) * 40}ms`,
      background: colours[id % colours.length],
    },
  }
})
</script>

<style scoped>
/* Soft tenant-coloured light behind the content (replaces the old PNG blobs that ran through the text). */
.vi-orb {
  position: absolute;
  border-radius: 9999px;
  filter: blur(48px);
  opacity: 0.55;
}
.vi-orb--a {
  width: 22rem;
  height: 22rem;
  top: -9rem;
  right: -8rem;
  background: radial-gradient(circle, var(--secondary-color-200), transparent 70%);
}
.vi-orb--b {
  width: 20rem;
  height: 20rem;
  bottom: -8rem;
  left: -9rem;
  background: radial-gradient(circle, var(--primary-color-200), transparent 70%);
}
.vi-orb--c {
  width: 14rem;
  height: 14rem;
  top: 30%;
  left: 50%;
  transform: translateX(-50%);
  background: radial-gradient(circle, var(--secondary-color-100), transparent 70%);
  opacity: 0.7;
}

.vi-badge {
  box-shadow:
    0 0 0 6px #fff,
    0 18px 36px -12px var(--secondary-color-500);
  animation: vi-pop 520ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
}
.vi-check {
  stroke-dasharray: 40;
  stroke-dashoffset: 40;
  animation: vi-draw 420ms 360ms cubic-bezier(0.65, 0, 0.35, 1) forwards;
}
.vi-ring {
  border: 2px solid var(--secondary-color-300);
  animation: vi-ripple 2.6s 600ms cubic-bezier(0.2, 0.6, 0.4, 1) infinite;
  opacity: 0;
}
.vi-ring--late {
  animation-delay: 1.9s;
}

.vi-confetti {
  opacity: 0;
  animation: vi-burst 900ms var(--delay) cubic-bezier(0.15, 0.7, 0.3, 1) forwards;
}
.vi-confetti--dot {
  width: 7px;
  height: 7px;
  margin: -3.5px 0 0 -3.5px;
  border-radius: 9999px;
}
.vi-confetti--bar {
  width: 4px;
  height: 11px;
  margin: -5.5px 0 0 -2px;
  border-radius: 2px;
}

.vi-step-current {
  box-shadow: 0 0 0 4px var(--secondary-color-100);
}
.vi-connector-fill {
  animation: vi-fill 600ms 250ms cubic-bezier(0.65, 0, 0.35, 1) both;
}

.vi-rise {
  animation: vi-rise 520ms 200ms cubic-bezier(0.2, 0.7, 0.3, 1) both;
}
.vi-rise--2 {
  animation-delay: 280ms;
}
.vi-rise--3 {
  animation-delay: 380ms;
}

@keyframes vi-pop {
  from {
    transform: scale(0.4);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}
@keyframes vi-draw {
  to {
    stroke-dashoffset: 0;
  }
}
@keyframes vi-ripple {
  0% {
    transform: scale(0.75);
    opacity: 0.7;
  }
  100% {
    transform: scale(1.35);
    opacity: 0;
  }
}
@keyframes vi-burst {
  0% {
    opacity: 1;
    transform: translate(0, 0) rotate(0deg) scale(0.6);
  }
  70% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(var(--x), var(--y)) rotate(var(--r)) scale(1);
  }
}
@keyframes vi-fill {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}
@keyframes vi-rise {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .vi-badge,
  .vi-rise,
  .vi-connector-fill {
    animation: none;
  }
  .vi-check {
    animation: none;
    stroke-dashoffset: 0;
  }
  .vi-ring,
  .vi-confetti {
    display: none;
  }
}
</style>
