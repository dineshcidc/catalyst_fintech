/** Application route paths. Reference these instead of hard-coded strings. */
export const ROUTES = {
  home: "/",
  page1: "/page-1",
  page2: "/page-2",
  page3: "/page-3",
  task1_1: "/tasks/1-1",
  task1_2: "/tasks/1-2",
  task1_3: "/tasks/1-3",
} as const;

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];

/**
 * Maps a roadmap subtask (keyed by `${taskCode}:${subtaskCode}`) to its
 * solution page route. Add an entry here as each subtask's page is built; the
 * roadmap's eye icon links to it automatically.
 */
export const SOLUTION_ROUTES: Record<string, string> = {
  "1:1.1": ROUTES.task1_1,
  "1:1.2": ROUTES.task1_2,
  "1:1.3": ROUTES.task1_3,
};
