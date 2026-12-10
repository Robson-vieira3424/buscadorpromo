import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import { couponsApi, monitorApi, watchesApi } from '../api/endpoints'
import type { CouponInput, CouponStatus, WatchInput } from '../api/types'

export const keys = {
  summary: ['watches', 'summary'] as const,
  watch: (id: number) => ['watches', id] as const,
  history: (id: number, days: number) => ['watches', id, 'history', days] as const,
  alerts: (id: number) => ['watches', id, 'alerts'] as const,
  coupons: (statuses?: CouponStatus[]) => ['coupons', statuses ?? 'all'] as const,
  couponProducts: ['coupons', 'active-products'] as const,
}

export const useSummary = () => useQuery({ queryKey: keys.summary, queryFn: watchesApi.summary, refetchInterval: 60_000 })
export const useWatch = (id: number) => useQuery({ queryKey: keys.watch(id), queryFn: () => watchesApi.get(id) })
export const useHistory = (id: number, days = 30) => useQuery({ queryKey: keys.history(id, days), queryFn: () => watchesApi.history(id, days) })
export const useWatchAlerts = (id: number) => useQuery({ queryKey: keys.alerts(id), queryFn: () => watchesApi.alerts(id) })

/** Histórico de vários itens (mini-gráficos do painel). */
export const useHistories = (ids: number[], days = 30) =>
  useQueries({ queries: ids.map((id) => ({ queryKey: keys.history(id, days), queryFn: () => watchesApi.history(id, days), staleTime: 5 * 60_000 })) })

/** Não existe GET /alerts: junta os alertas de cada item. */
export const useAllAlerts = (ids: number[]) =>
  useQueries({ queries: ids.map((id) => ({ queryKey: keys.alerts(id), queryFn: () => watchesApi.alerts(id) })) })

function useInvalidateWatches() {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: ['watches'] })
}

export function useCreateWatch() {
  const done = useInvalidateWatches()
  return useMutation({ mutationFn: (input: WatchInput) => watchesApi.create(input), onSuccess: done })
}
export function useUpdateWatch() {
  const done = useInvalidateWatches()
  return useMutation({ mutationFn: ({ id, input }: { id: number; input: Partial<WatchInput> }) => watchesApi.update(id, input), onSuccess: done })
}
export function useDeleteWatch() {
  const done = useInvalidateWatches()
  return useMutation({ mutationFn: (id: number) => watchesApi.remove(id), onSuccess: done })
}
export function useRunOne() {
  const done = useInvalidateWatches()
  return useMutation({ mutationFn: ({ id, notify = false }: { id: number; notify?: boolean }) => monitorApi.runOne(id, notify), onSettled: done })
}
export function useRunAll() {
  const done = useInvalidateWatches()
  return useMutation({ mutationFn: monitorApi.runAll, onSettled: done })
}
export const useTestTelegram = () => useMutation({ mutationFn: monitorApi.testTelegram })

export const useCoupons = (statuses?: CouponStatus[]) => useQuery({ queryKey: keys.coupons(statuses), queryFn: () => couponsApi.list(statuses) })
export const useCouponProducts = () => useQuery({ queryKey: keys.couponProducts, queryFn: couponsApi.activeProducts })

function useInvalidateCoupons() {
  const qc = useQueryClient()
  return () => Promise.all([qc.invalidateQueries({ queryKey: ['coupons'] }), qc.invalidateQueries({ queryKey: keys.summary })])
}
export function useCreateCoupon() {
  const done = useInvalidateCoupons()
  return useMutation({ mutationFn: (input: CouponInput) => couponsApi.create(input), onSuccess: done })
}
export function useUpdateCoupon() {
  const done = useInvalidateCoupons()
  return useMutation({ mutationFn: ({ id, input }: { id: number; input: Partial<CouponInput> }) => couponsApi.update(id, input), onSuccess: done })
}
export function useDeleteCoupon() {
  const done = useInvalidateCoupons()
  return useMutation({ mutationFn: (id: number) => couponsApi.remove(id), onSuccess: done })
}
export function useDiscoverCoupons() {
  const done = useInvalidateCoupons()
  return useMutation({ mutationFn: couponsApi.discover, onSuccess: done })
}
