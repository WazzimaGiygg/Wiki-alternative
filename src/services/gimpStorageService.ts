import { GimpSavedProject } from '../types/gimp';

const GIMP_PROJECTS_STORAGE_KEY = 'wikiworldweb_gimp_projects_v1';

export function loadGimpProjects(): GimpSavedProject[] {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(GIMP_PROJECTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGimpProjects(projects: GimpSavedProject[]): boolean {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return false;
  try {
    localStorage.setItem(GIMP_PROJECTS_STORAGE_KEY, JSON.stringify(projects.slice(0, 12)));
    return true;
  } catch {
    return false;
  }
}

export function upsertGimpProject(project: GimpSavedProject): GimpSavedProject[] {
  const existing = loadGimpProjects();
  const filtered = existing.filter((p) => p.id !== project.id);
  const next = [project, ...filtered].slice(0, 12);
  saveGimpProjects(next);
  return next;
}

export function deleteGimpProject(projectId: string): GimpSavedProject[] {
  const next = loadGimpProjects().filter((p) => p.id !== projectId);
  saveGimpProjects(next);
  return next;
}

export function createGimpId(prefix = 'gimp'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
