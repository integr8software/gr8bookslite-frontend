"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { AuthQueryKeys } from "@gr8books/frontend/platform/services/auth/AuthQueryKeys";
import { WorkspaceCompanyQueryKeys } from "@gr8books/frontend/platform/services/workspace/companies/WorkspaceCompanyQueryKeys";
import {
  AnswerWorkspaceInvitation,
  type WorkspaceInvitationAnswer,
} from "@gr8books/frontend/platform/services/workspace/users/WorkspaceInvitationApi";
import { WorkspaceUserQueryKeys } from "@gr8books/frontend/platform/services/workspace/users/WorkspaceUserQueryKeys";

export function useWorkspaceInvitationAnswer(companyId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (answer: WorkspaceInvitationAnswer) => AnswerWorkspaceInvitation(companyId, answer),
    onSuccess: ({ message }, answer) => {
      toast.success(answer === "accept" ? `${message} You can now switch to it from the company list.` : message);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Could not answer the invitation. Please try again.");
    },
    // Also after an error: the invitation may have been cancelled, and the list should stop showing it.
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: WorkspaceUserQueryKeys.myInvitations() }),
        queryClient.invalidateQueries({ queryKey: AuthQueryKeys.profiles() }),
        queryClient.invalidateQueries({ queryKey: WorkspaceCompanyQueryKeys.companies() }),
        queryClient.invalidateQueries({ queryKey: WorkspaceCompanyQueryKeys.managementSummaries() }),
      ]),
  });
}
