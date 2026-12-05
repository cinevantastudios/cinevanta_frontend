import { Container, Section, Skeleton } from "@/components/ui";

export default function RootLoading() {
  return (
    <main id="main-content">
      <Section tone="cream" className="pt-12 pb-6">
        <Container className="space-y-8">
          <Skeleton className="h-24 w-full max-w-[48.75rem]" />
          <Skeleton className="h-7 w-full max-w-[28.75rem]" />
          <div className="flex gap-4">
            <Skeleton rounded="pill" className="h-12 w-40" />
            <Skeleton rounded="pill" className="h-12 w-44" />
          </div>
        </Container>
      </Section>
      <Section tone="cream" className="border-t-2 border-ink py-12">
        <Container>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-7">
            <div className="lg:col-span-8 xl:col-span-9">
              <Skeleton rounded="card" className="aspect-video w-full" />
            </div>
            <div className="flex flex-col gap-4 lg:col-span-4 xl:col-span-3">
              <Skeleton rounded="card" className="aspect-video w-full flex-1" />
              <Skeleton rounded="card" className="aspect-video w-full flex-1" />
            </div>
          </div>
        </Container>
      </Section>
    </main>
  );
}

