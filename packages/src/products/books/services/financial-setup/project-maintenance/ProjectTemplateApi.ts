import {
  projectTemplatesControllerCreateV1,
  projectTemplatesControllerFindAllV1,
  projectTemplatesControllerRemoveV1,
  projectTemplatesControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/project-templates/project-templates";
import type { CreateProjectTemplateDto, ProjectTemplateResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  ProjectTemplate,
  ProjectTemplateFormValues,
  ProjectTemplateListResult,
} from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectTemplateTypes";

export async function fetchProjectTemplates(): Promise<ProjectTemplateListResult> {
  const response = await projectTemplatesControllerFindAllV1();

  return {
    templates: response.templates.map(mapApiTemplate),
    permissions: { ...response.permissions, canImport: response.permissions.canImport ?? false },
  };
}

export async function createProjectTemplate(values: ProjectTemplateFormValues): Promise<ProjectTemplate> {
  return mapApiTemplate((await projectTemplatesControllerCreateV1(toApiPayload(values))).template);
}

export async function updateProjectTemplate(id: string, values: ProjectTemplateFormValues): Promise<ProjectTemplate> {
  return mapApiTemplate((await projectTemplatesControllerUpdateV1(id, toApiPayload(values))).template);
}

export async function deleteProjectTemplate(id: string): Promise<void> {
  await projectTemplatesControllerRemoveV1(id);
}

function mapApiTemplate(template: ProjectTemplateResponseDto): ProjectTemplate {
  return { ...template, status: template.status === "ACTIVE" ? "Active" : "Inactive" };
}

function toApiPayload(values: ProjectTemplateFormValues): CreateProjectTemplateDto {
  const budget = values.projectBudget.trim();

  return {
    templateName: values.templateName.trim(),
    projectName: values.projectName.trim(),
    projectBudget: budget === "" ? null : Number(budget),
    address: values.address.trim(),
    description: values.description.trim(),
    status: values.status === "Active" ? "ACTIVE" : "INACTIVE",
  };
}
