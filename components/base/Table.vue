<template>
  <PrimeDataTable
    :value="tableData"
    :paginator="false"
    :row-class="props.rowClass"
    v-bind="$attrs"
    :pt="{
      column: {
        headerCell: {
          class: '!bg-secondary-500 text-white',
        },
        sortIcon: {
          class: '!text-white',
        },
      },
    }"
  >
    <div v-if="tableData.length === 0">
      <div class="flex items-center justify-center">
        <div class="text-2xl">{{ props.emptyMessage || 'No data' }}</div>
      </div>
    </div>
    <template v-else v-for="col in columns" :key="col.field">
      <PrimeColumn
        :field="col.field"
        :header="col.header"
        :sortable="col.sortable"
        :style="col.style"
        :pt="
          ['Runtime', 'Views', 'Applications', 'Options'].includes(col.header)
            ? {
                columnHeaderContent: {
                  class: 'justify-center',
                },
                bodyCell: {
                  class: 'text-center',
                },
              }
            : (col.header === 'Product type' && !forCI) || (col.header === 'Job title' && forCI)
              ? {
                  bodyCell: {
                    class: 'font-bold',
                  },
                }
              : {}
        "
      >
        <template #body="slotProps" v-if="col.template">
          <slot :name="col.field" :data="slotProps.data" :index="slotProps.index" />
        </template>
      </PrimeColumn>
    </template>
  </PrimeDataTable>
</template>

<script setup lang="ts">
import type { CSSProperties, StyleValue } from 'vue'

interface ColumnDef {
  field: string
  header: string
  sortable?: boolean
  template?: boolean
  style?: string
}

interface Props {
  tableData: any[]
  columns: ColumnDef[]
  forCI?: boolean
  emptyMessage?: string
  rowClass?: (data: any) => string | undefined
}

const props = defineProps<Props>()
</script>
