export type ModuleHelpArticle = {
  key: string;
  title: string;
  path: string;
  summary: string;
  content: string[];
  relatedKeys: string[];
  section?: string;
};
