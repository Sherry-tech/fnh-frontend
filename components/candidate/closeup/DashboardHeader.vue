<template>
  <BaseCard class="mb-4" pt:body:class="p-[15px] block">
    <template #content>
      <div class="flex items-center justify-between">
        <div class="flex flex-wrap items-center gap-4">
          <div class="text-xl font-semibold md:text-2xl">
            <i class="iconify prime-eye text-xl md:text-2xl" />
            0
          </div>
          <div class="text-xl font-semibold md:text-2xl">
            <i class="iconify prime-clock text-xl md:text-2xl" />
            0
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-4">
          <div class="text-[14px] md:text-2xl">Connect my profile</div>
          <BaseToggleSwitch size="small" />
        </div>

        <div class="hidden flex-wrap items-center gap-4 md:flex">
          <BaseButton class="border-secondary-500 bg-secondary-500 hover:bg-secondary-600" size="small"
            >Copy Link</BaseButton
          >
          <BaseButton size="small">Download PDF</BaseButton>
        </div>
      </div>
    </template>
  </BaseCard>
  <div class="my-5 flex items-center justify-center gap-9 md:hidden">
    <img src="@/assets/images/user/default-pic.png" alt="default pic" class="h-[150px] w-[150px] rounded-full" />

    <div class="flex flex-col gap-3">
      <BaseButton class="border-secondary-500 bg-secondary-500 hover:bg-secondary-600" size="small"
        >Copy Link</BaseButton
      >
      <BaseButton size="small">Download PDF</BaseButton>
    </div>
  </div>
</template>
