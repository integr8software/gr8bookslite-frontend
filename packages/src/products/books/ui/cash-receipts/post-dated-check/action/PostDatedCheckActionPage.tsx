"use client";

import Link from "next/link";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { PostDatedCheckHref } from "@gr8books/frontend/products/books/constants/cash-receipts/post-dated-check/PostDatedCheckConstants";
import {
  usePostDatedCheckActionPage,
  usePostDatedCheckActionScope,
} from "@gr8books/frontend/products/books/hooks/cash-receipts/post-dated-check/usePostDatedCheckActionPage";
import type { PostDatedCheckActionScope } from "@gr8books/frontend/products/books/types/cash-receipts/post-dated-check/PostDatedCheckTypes";
import { PostDatedCheckForm } from "@gr8books/frontend/products/books/ui/cash-receipts/post-dated-check/action/PostDatedCheckForm";
import { TransactionActionPageSkeleton } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionActionPageSkeleton";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function PostDatedCheckActionPage() {
  const scope = usePostDatedCheckActionScope();
  return <PostDatedCheckActionContent key={scope.key} scope={scope} />;
}

function PostDatedCheckActionContent({ scope }: { scope: PostDatedCheckActionScope }) {
  const page = usePostDatedCheckActionPage(scope);
  const message = page.blockedMessage || page.errorMessage;

  if (message) {
    return (
      <section className="grid gap-4 rounded-lg border border-darknavy/10 bg-white p-5 shadow-sm">
        <p role="alert" className="text-sm font-semibold text-coralpink">
          {message}
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href={PostDatedCheckHref} className={moduleHeaderActionClassNames.secondary}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Registry
          </Link>
          {!page.blockedMessage ? <ModuleActionButton icon={RefreshCw} label="Try Again" onAction={page.retry} /> : null}
        </div>
      </section>
    );
  }

  if (!page.isReady) return <TransactionActionPageSkeleton />;

  return (
    <PostDatedCheckForm
      scope={scope}
      record={page.record}
      latestRecord={page.latestRecord}
      permissions={page.permissions}
      numbering={page.numbering}
    />
  );
}
