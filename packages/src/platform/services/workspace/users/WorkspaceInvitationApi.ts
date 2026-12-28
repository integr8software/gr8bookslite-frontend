import {
  workspaceInvitationsControllerAcceptV1,
  workspaceInvitationsControllerDeclineV1,
  workspaceInvitationsControllerFindMineV1,
} from "@gr8books/frontend/shared/generated/api/workspace-users/workspace-users";
import type { WorkspaceInvitationResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export type WorkspaceInvitation = WorkspaceInvitationResponseDto;
export type WorkspaceInvitationAnswer = "accept" | "decline";

export async function GetMyWorkspaceInvitations() {
  return workspaceInvitationsControllerFindMineV1();
}

export async function AnswerWorkspaceInvitation(companyId: number, answer: WorkspaceInvitationAnswer) {
  return answer === "accept"
    ? workspaceInvitationsControllerAcceptV1(companyId)
    : workspaceInvitationsControllerDeclineV1(companyId);
}
