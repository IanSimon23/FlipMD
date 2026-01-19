export interface FileState {
  path: string | null;
  content: string;
  originalContent: string;
  isDirty: boolean;
}

export const initialFileState: FileState = {
  path: null,
  content: '',
  originalContent: '',
  isDirty: false,
};

export type ViewMode = 'raw' | 'rendered' | 'split';
