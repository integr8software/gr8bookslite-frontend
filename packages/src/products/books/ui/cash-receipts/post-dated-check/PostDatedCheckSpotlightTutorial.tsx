"use client";

import { useEffect, useState } from "react";
import { PostDatedCheckHref } from "@gr8books/frontend/products/books/constants/cash-receipts/post-dated-check/PostDatedCheckConstants";
import {
  createPostDatedCheckSpotlightTutorialStorageKey,
  PostDatedCheckSpotlightTours,
  PostDatedCheckSpotlightTutorialFormPrefixes,
  PostDatedCheckSpotlightTutorialOpenEvent,
  type PostDatedCheckTourId,
} from "@gr8books/frontend/products/books/data/cash-receipts/post-dated-check/PostDatedCheckSpotlightTutorialData";
import { useSpotlightTutorial } from "@gr8books/frontend/shared/hooks/tour/useSpotlightTutorial";
import type { SpotlightTourStep } from "@gr8books/frontend/shared/types/tour/SpotlightTourTypes";
import { SpotlightTour, SpotlightTourBadge } from "@gr8books/frontend/shared/ui/tour/SpotlightTour";

/** Each tour shows once, the first time its screen opens; the topbar Sparkles button replays it. */
export function PostDatedCheckSpotlightTutorial({ tourId }: { tourId: PostDatedCheckTourId }) {
  const { completeTutorial, isOpen, skipTutorial } = useSpotlightTutorial({
    href: PostDatedCheckHref,
    openEvent: PostDatedCheckSpotlightTutorialOpenEvent,
    pathnamePrefixes: PostDatedCheckSpotlightTutorialFormPrefixes,
    storageKey: createPostDatedCheckSpotlightTutorialStorageKey(tourId),
  });

  return isOpen ? <PostDatedCheckTour tourId={tourId} onComplete={completeTutorial} onSkip={skipTutorial} /> : null;
}

function PostDatedCheckTour({ tourId, onComplete, onSkip }: { tourId: PostDatedCheckTourId; onComplete: () => void; onSkip: () => void }) {
  const [steps, setSteps] = useState<SpotlightTourStep[]>([]);

  // After the page has rendered, leave out steps whose target is hidden, such as the create button without permission.
  useEffect(() => {
    const frame = window.requestAnimationFrame(() =>
      setSteps(PostDatedCheckSpotlightTours[tourId].filter((step) => step.selectors.some((selector) => document.querySelector(selector)))),
    );
    return () => window.cancelAnimationFrame(frame);
  }, [tourId]);

  return steps.length ? (
    <SpotlightTour
      ariaLabel="Post Dated Check tutorial"
      badge={<SpotlightTourBadge>Post Dated Check guide</SpotlightTourBadge>}
      isOpen
      steps={steps}
      onComplete={onComplete}
      onSkip={onSkip}
    />
  ) : null;
}
