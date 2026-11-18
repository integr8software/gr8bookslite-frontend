import { InitialRecurringTemplates } from "@gr8books/frontend/products/books/data/financial-maintenance/recurring-transactions/RecurringTransactionsData";
import type { RecurringTransactionTemplate } from "@gr8books/frontend/products/books/types/financial-maintenance/recurring-transactions/RecurringTransactionsTypes";

const STORAGE_KEY = "gr8booksneo.recurring-transactions.items";

let inMemoryTemplates: RecurringTransactionTemplate[] = [...InitialRecurringTemplates];

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function loadRecurringTemplates(): RecurringTransactionTemplate[] {
  if (isBrowser()) {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const normalized = parsed.map((item: RecurringTransactionTemplate) => {
            if (item.templateName === "Internet Subcription") {
              return { ...item, templateName: "Internet Subscription" };
            }
            return item;
          });
          inMemoryTemplates = normalized;
          return normalized;
        }
      }
    } catch {
      // ignore storage error, return memory
    }
  }
  return inMemoryTemplates;
}

export function saveRecurringTemplates(templates: RecurringTransactionTemplate[]): void {
  inMemoryTemplates = templates;
  if (isBrowser()) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
    } catch {
      // ignore
    }
  }
}

export function getRecurringTemplateById(id: string): RecurringTransactionTemplate | undefined {
  const all = loadRecurringTemplates();
  return all.find((item) => item.id === id);
}

export function upsertRecurringTemplate(template: RecurringTransactionTemplate): RecurringTransactionTemplate {
  const all = loadRecurringTemplates();
  const existingIndex = all.findIndex((t) => t.id === template.id);

  let updatedList: RecurringTransactionTemplate[];
  if (existingIndex >= 0) {
    updatedList = [...all];
    updatedList[existingIndex] = { ...template, updatedAt: new Date().toISOString() };
  } else {
    const newId = template.id || `rt-${Date.now()}`;
    const newTemplate = {
      ...template,
      id: newId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    updatedList = [newTemplate, ...all];
  }

  saveRecurringTemplates(updatedList);
  return template;
}

export function toggleRecurringTemplateStatus(id: string): RecurringTransactionTemplate[] {
  const all = loadRecurringTemplates();
  const updated = all.map((t) => {
    if (t.id === id && (t.status === "Active" || t.status === "Paused")) {
      const newStatus: RecurringTransactionTemplate["status"] = t.status === "Active" ? "Paused" : "Active";
      return {
        ...t,
        status: newStatus,
        isActive: newStatus === "Active",
      };
    }
    return t;
  });
  saveRecurringTemplates(updated);
  return updated;
}

export function deleteRecurringTemplate(id: string): RecurringTransactionTemplate[] {
  const all = loadRecurringTemplates();
  const filtered = all.filter((t) => t.id !== id);
  saveRecurringTemplates(filtered);
  return filtered;
}
