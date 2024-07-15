export const isSidebarHidden = ref(true)

export const toggleSidebar = () => {
  isSidebarHidden.value = !isSidebarHidden.value
}
