import Nav from '@/components/Nav'
import Skeleton from '@/components/ui/Skeleton'

export default function StatisticheLoading() {
  return (
    <div className="app-shell">
      <Nav />
      <main className="page-wrap space-y-6">
        <Skeleton className="h-9 w-48" />
        <section className="glass-card space-y-4 p-6">
          <Skeleton className="h-7 w-56" />
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-8 w-24" />
            ))}
          </div>
          <div className="space-y-2.5">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-6 w-full" />
            ))}
          </div>
        </section>
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-28 w-full" />
          ))}
        </section>
      </main>
    </div>
  )
}
