import { NavLink, Outlet } from 'react-router'
import { useCoupons, useTestTelegram } from '../hooks/api'
import { Icon } from './Icon'
import { Button } from './ui'

export function Layout() {
  const pending = useCoupons(['PENDING'])
  const telegram = useTestTelegram()
  const nav = [
    { to: '/', label: 'Itens monitorados', end: true, badge: '' },
    { to: '/novo', label: 'Novo item', end: false, badge: '' },
    { to: '/alertas', label: 'Alertas enviados', end: false, badge: '' },
    { to: '/cupons', label: 'Cupons', end: false, badge: pending.data?.length ? `${pending.data.length} p/ revisar` : '' },
  ]
  return (
    <div className="flex min-h-screen flex-wrap">
      <nav aria-label="Principal" className="flex max-w-full flex-[1_1_220px] flex-col gap-7 border-r border-[#1E242D] bg-side px-5 py-7 md:max-w-[260px]">
        <div className="flex items-center gap-2.5 px-2">
          <Icon name="trend" size={28} className="text-accent" />
          <span className="whitespace-nowrap font-display text-xl font-bold tracking-tight">promo-watch</span>
        </div>
        <ul className="flex flex-col gap-1">
          {nav.map((n) => (
            <li key={n.to}>
              <NavLink
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  `flex min-h-11 items-center justify-between gap-2 rounded-[10px] border px-3 text-sm ${
                    isActive ? 'border-line-strong bg-raised font-semibold text-white' : 'border-transparent font-medium text-muted hover:text-fg'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-2.5">
                      <span className={`size-1.5 rounded-full ${isActive ? 'bg-accent' : 'bg-[#3A4350]'}`} />
                      {n.label}
                    </span>
                    {n.badge && <span className={`text-[11px] font-semibold ${isActive ? 'text-accent' : 'text-muted'}`}>{n.badge}</span>}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-col gap-2 rounded-xl border border-line bg-surface p-3.5">
          <span className="text-[13px] font-semibold">Bot do Telegram</span>
          <span className="text-xs leading-normal text-muted">
            {telegram.isSuccess ? 'Mensagem de teste enviada. Confira no Telegram.' : telegram.isError ? `Falhou: ${(telegram.error as Error).message}` : 'Mande uma mensagem de teste para conferir a conexão.'}
          </span>
          <Button className="min-h-9 text-[13px]" loading={telegram.isPending} onClick={() => telegram.mutate()}>
            Testar bot
          </Button>
        </div>
      </nav>
      <main className="min-w-0 flex-[999_1_560px] px-4 pb-14 pt-8 sm:px-[clamp(16px,3vw,44px)]">
        <div className="mx-auto flex max-w-[1120px] flex-col gap-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
