export type ViewMode = 'input' | 'draw' | 'group';

export interface Person {
  id: string;
  name: string;
}

export interface GroupResult {
  groupId: number;
  members: Person[];
}

export interface DrawSettings {
  allowRepeats: boolean;
  numberOfWinners: number;
}

export interface WinnerRecord {
  person: Person;
  groupName?: string; // e.g., "第 1 组"
  timestamp: number;
}