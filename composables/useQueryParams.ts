import qs from 'qs'

export default function useQueryParams() {
  const route = useRoute()
  const queryParams = computed(() => {
    if (Object.keys(route.query).length) {
      return '?' + qs.stringify(route.query)
    } else ''
  })
  return queryParams
}
