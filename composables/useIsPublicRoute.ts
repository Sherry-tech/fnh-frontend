import { publicRoutes } from "~/middleware/isPublicRoute"

export default function useIsPublicRoute() {
  const route = useRoute()
  const isPublicRoute = publicRoutes.includes(route.name)
  return {
    isPublicRoute
  }
}