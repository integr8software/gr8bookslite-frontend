import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type { UpdateOwnProfileDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export async function UpdateUserAccountProfile(
  body: UpdateOwnProfileDto,
) {
  const response = await ApiClient.patch("/users/me", body);

  return response.data;
}

export async function UploadUserAccountAvatar(avatarFile: File) {
  const formData = new FormData();
  formData.append("avatar", avatarFile);

  const response = await ApiClient.post("/users/me/avatar", formData, {
    headers: {
      "Content-Type": undefined,
    },
  });

  return response.data;
}

export async function DeleteUserAccountAvatar() {
  const response = await ApiClient.delete("/users/me/avatar");

  return response.data;
}
