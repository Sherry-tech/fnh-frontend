<template>
  <PrimeDataTable
    :value="tableData"
    :paginator="false"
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
        <div class="text-2xl">No data found</div>
      </div>
    </div>
    <template v-else v-for="col in columns" :key="col.field">
      <PrimeColumn :field="col.field" :header="col.header" :sortable="col.sortable">
        <template #body="slotProps" v-if="col.template">
          <slot :name="col.field" :data="slotProps.data" :index="slotProps.index" />
        </template>
      </PrimeColumn>
    </template>
  </PrimeDataTable>
</template>

<script setup lang="ts">
interface ColumnDef {
  field: string
  header: string
  sortable?: boolean
  template?: boolean
}

interface Props {
  tableData: any[]
  columns: ColumnDef[]
}

defineProps<Props>()
</script>
