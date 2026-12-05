import { Container, Skeleton } from "@/components/ui";

export default function EventsLoading() {
  return (
    <main id="main-content">
      <section className="bg-cream py-10 text-ink md:py-12 lg:py-14">
        <Container className="space-y-8">
          <div className="space-y-2.5">
            <Skeleton className="h-14 w-56" />
            <Skeleton className="h-6 w-full max-w-[30rem]" />
          </div>
          <Skeleton rounded="pill" className="h-12 w-60" />
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((idx) => (
              <Skeleton key={idx} rounded="card" className="aspect-[3/4] w-full" />
            ))}
          </div>
        </Container>
      </section>
    </main>
  );
}

