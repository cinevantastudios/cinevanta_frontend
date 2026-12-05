"use client";

import { useState } from "react";
import { Container, EmptyState, SectionHeading, StickerLink } from "@/components/ui";
import { WorkDialog } from "@/components/work/WorkDialog";
import { WorkFrame } from "@/components/work/WorkFrame";
import { content } from "@/lib/content";
import { displayLimits, routes } from "@/lib/site";
import type { WorkItem } from "@/types/api";

export interface WorkPreviewProps {
  items: WorkItem[];
}

export function WorkPreview({ items }: WorkPreviewProps) {
  const [selected, setSelected] = useState<WorkItem | null>(null);
  const visibleItems = items.slice(0, displayLimits.homeWorkPreviewCount);
  const hasItems = visibleItems.length > 0;

  return (
    <section
      aria-labelledby="work-heading"
      className="border-y-2 border-ink bg-sand py-11 text-ink md:py-14 lg:py-16"
    >
      <Container className="space-y-8 md:space-y-10">
        <SectionHeading
          id="work-heading"
          title={content.work.heading}
          action={<StickerLink href={routes.work}>{content.work.seeAll}</StickerLink>}
        />

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-9">
          {[0, 1, 2].map((slotIndex) => {
            const item = visibleItems[slotIndex];
            const fallback = content.work.homePlaceholders[slotIndex];
            return (
              <WorkFrame
                key={item ? item.id : `placeholder-${slotIndex}`}
                item={item}
                index={slotIndex}
                placeholderLabel={fallback?.label}
                placeholderTone={fallback?.tone}
                onSelect={setSelected}
              />
            );
          })}
        </div>

        {!hasItems ? <EmptyState message={content.work.empty} /> : null}
      </Container>

      <WorkDialog item={selected} onClose={() => setSelected(null)} />
    </section>
  );
}

