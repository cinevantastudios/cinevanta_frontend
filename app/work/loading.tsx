import { Container, Skeleton } from "@/components/ui";

export default function WorkLoading() {
  return (
    <main id="main-content">
      <section className="bg-cream py-10 text-ink md:py-12 lg:py-14">
        <Container className="space-y-8">
          <div className="space-y-2.5">
            <Skeleton className="h-14 w-48" />
            <Skeleton className="h-6 w-full max-w-[32.5rem]" />
          </div>
          <div className="flex flex-wrap gap-2.5">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <Skeleton key={idx} rounded="pill" className="h-11 w-24" />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <Skeleton key={idx} rounded="frame" className="h-[22rem] w-full" />
            ))}
          </div>
        </Container>
      </section>
    </main>
  );
}

