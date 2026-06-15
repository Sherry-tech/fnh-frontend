<template>
  <PrimeDataTable
    :value="tableData"
    :paginator="props.paginator && tableData.length > 0"
    :rows="props.rows"
    :rowsPerPageOptions="props.rowsPerPageOptions"
    paginatorPosition="bottom"
    :first="first"
    :row-class="props.rowClass"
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
    v-bind="$attrs"
    @page="onPage"
  >
    <div v-if="tableData.length === 0">
      <div class="flex items-center justify-center">
        <div class="text-xl">{{ props.emptyMessage || 'No data' }}</div>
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

    <!-- Custom paginator: per-page selector + summary on the left, numbered page pills on the right. -->
    <template
      #paginatorcontainer="{
        first: firstRecord,
        last,
        page,
        pageCount,
        totalRecords,
        rows: pageRows,
        prevPageCallback,
        nextPageCallback,
        changePageCallback,
        rowChangeCallback,
      }"
    >
      <div class="flex w-full flex-wrap items-center justify-between gap-4 px-1 py-2">
        <div class="flex items-center gap-3 text-sm text-surface-500">
          <div class="relative">
            <select
              :value="pageRows"
              class="cursor-pointer appearance-none rounded-lg border border-surface-200 bg-white py-2 pl-3 pr-9 text-sm font-medium text-surface-700 outline-none transition focus:border-secondary-500"
              :aria-label="$t('global.pagination.recordsPerPage')"
              @change="rowChangeCallback(Number(($event.target as HTMLSelectElement).value))"
            >
              <option v-for="opt in props.rowsPerPageOptions" :key="opt" :value="opt">{{ opt }}</option>
            </select>
            <BaseIcon
              class="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-surface-400 prime-angle-down"
            />
          </div>
          <span>
            <i18n-t keypath="global.pagination.showing" scope="global" tag="span">
              <template #first><span class="font-semibold text-surface-700">{{ formatNum(firstRecord) }}</span></template>
              <template #last><span class="font-semibold text-surface-700">{{ formatNum(last) }}</span></template>
              <template #total><span class="font-semibold text-surface-700">{{ formatNum(totalRecords) }}</span></template>
            </i18n-t>
            <span v-if="recordLabel">&nbsp;{{ recordLabel }}</span>
          </span>
        </div>

        <div class="flex items-center gap-1.5">
          <button
            type="button"
            class="flex h-9 w-9 items-center justify-center rounded-full border border-surface-200 text-surface-500 transition hover:bg-surface-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
            :disabled="page === 0"
            :aria-label="$t('global.pagination.previousPage')"
            @click="prevPageCallback($event)"
          >
            <BaseIcon class="prime-angle-left" />
          </button>

          <template v-for="(item, idx) in buildPageItems(page, pageCount)" :key="idx">
            <span v-if="item === ELLIPSIS" class="flex h-9 w-9 items-center justify-center text-surface-400">…</span>
            <button
              v-else
              type="button"
              class="flex h-9 w-9 items-center justify-center rounded-full text-sm font-medium transition"
              :class="
                Number(item) - 1 === page
                  ? 'bg-secondary-500 text-white shadow-sm'
                  : 'text-surface-700 hover:bg-surface-100'
              "
              :aria-current="Number(item) - 1 === page ? 'page' : undefined"
              @click="changePageCallback(Number(item) - 1)"
            >
              {{ item }}
            </button>
          </template>

          <button
            type="button"
            class="flex h-9 w-9 items-center justify-center rounded-full border border-surface-200 text-surface-500 transition hover:bg-surface-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
            :disabled="page >= pageCount - 1"
            :aria-label="$t('global.pagination.nextPage')"
            @click="nextPageCallback($event)"
          >
            <BaseIcon class="prime-angle-right" />
          </button>
        </div>
      </div>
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
  /** Opt-in client-side pagination (renders only one page of rows at a time). */
  paginator?: boolean
  /** Default records shown per page. Must be present in `rowsPerPageOptions`. */
  rows?: number
  /** Selectable "records per page" values. */
  rowsPerPageOptions?: number[]
  /** Noun appended to the "Showing x–y of z" summary, e.g. "users". */
  recordLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  emptyMessage: '',
  rowClass: undefined,
  paginator: false,
  rows: 10,
  rowsPerPageOptions: () => [10, 25, 50, 100],
  recordLabel: '',
})

const { locale } = useI18n()

// Index of the first displayed record (controlled so we can clamp it).
const first = ref(0)
// Actual rows-per-page (may diverge from `props.rows` once the user picks a value).
const currentRows = ref(props.rows)

const onPage = (event: { first: number; rows: number }) => {
  first.value = event.first
  currentRows.value = event.rows
}

const formatNum = (value: number) => new Intl.NumberFormat(locale.value).format(value)

const ELLIPSIS = '…'

// Builds the windowed page list (first/last always shown, current ± 1 sibling,
// gaps collapsed to a single ellipsis) — e.g. 1 2 3 4 5 … 234  or  1 … 49 50 51 … 234.
const buildPageItems = (page: number, pageCount: number): (number | typeof ELLIPSIS)[] => {
  if (pageCount <= 1) return [1]
  const current = page + 1
  const boundary = 1
  const sibling = 1
  const visible = new Set<number>()
  for (let i = 1; i <= boundary; i++) {
    visible.add(i)
    visible.add(pageCount - i + 1)
  }
  for (let i = current - sibling; i <= current + sibling; i++) {
    if (i >= 1 && i <= pageCount) visible.add(i)
  }
  const sorted = [...visible].sort((a, b) => a - b)
  const items: (number | typeof ELLIPSIS)[] = []
  let prev = 0
  for (const p of sorted) {
    if (prev) {
      if (p - prev === 2) items.push(prev + 1) // single gap → show the number, not "…"
      else if (p - prev > 2) items.push(ELLIPSIS)
    }
    items.push(p)
    prev = p
  }
  return items
}

// PrimeVue's DataTable only resets the page on sort, never when `value` shrinks.
// Without this, filtering/searching or deleting a row while on a later page leaves
// the user on an out-of-range, empty page. Snap back to the last page that still
// holds rows (or the first page when empty).
watch(
  () => props.tableData.length,
  length => {
    if (!props.paginator || first.value < length) return
    first.value = length === 0 ? 0 : Math.floor((length - 1) / currentRows.value) * currentRows.value
  },
)
</script>
