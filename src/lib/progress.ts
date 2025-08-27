const getStorageKey = (baseKey: string, userId: string): string => {
  return `${baseKey}_${userId}`;
};

// Completed Lessons
const COMPLETED_LESSONS_BASE_KEY = 'brigadeiroPRO_completed_lessons';

export const getCompletedLessons = (userId: string): string[] => {
  if (typeof window === 'undefined') return [];
  const key = getStorageKey(COMPLETED_LESSONS_BASE_KEY, userId);
  const saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) : [];
};

export const saveCompletedLessons = (userId: string, lessonIds: string[]) => {
  if (typeof window !== 'undefined') {
    const key = getStorageKey(COMPLETED_LESSONS_BASE_KEY, userId);
    localStorage.setItem(key, JSON.stringify(lessonIds));
  }
};


// Completed Modules
const COMPLETED_MODULES_BASE_KEY = 'brigadeiroPRO_completed_modules';

export const getCompletedModules = (userId: string): string[] => {
  if (typeof window === 'undefined') return [];
  const key = getStorageKey(COMPLETED_MODULES_BASE_KEY, userId);
  const saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) : [];
};

export const saveCompletedModules = (userId: string, moduleIds: string[]) => {
  if (typeof window !== 'undefined') {
    const key = getStorageKey(COMPLETED_MODULES_BASE_KEY, userId);
    localStorage.setItem(key, JSON.stringify(moduleIds));
  }
};
