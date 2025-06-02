<template>
  <PrimeDataTable :value="tableData" :paginator="true" :rows="10" :rowsPerPageOptions="[5, 10, 20, 50]" v-bind="$attrs">
    <template v-for="col in columns" :key="col.field">
      <PrimeColumn :field="col.field" :header="col.header" :sortable="col.sortable">
        <template #body="slotProps" v-if="col.template">
          <slot :name="col.field" :data="slotProps.data" />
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
