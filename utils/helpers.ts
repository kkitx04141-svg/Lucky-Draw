import { Person } from '../types';

export const generateId = (): string => Math.random().toString(36).substring(2, 9);

export const parseNames = (input: string): Person[] => {
  // Split by newlines or commas
  const rawNames = input.split(/[\n,]+/).map(s => s.trim()).filter(s => s.length > 0);
  return rawNames.map(name => ({
    id: generateId(),
    name
  }));
};

// Fisher-Yates Shuffle
export const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export const MOCK_NAMES_LIST = [
  "李白", "杜甫", "白居易", "王维", "孟浩然", 
  "苏轼", "辛弃疾", "李清照", "陆游", "欧阳修",
  "诸葛亮", "曹操", "刘备", "孙权", "关羽",
  "张飞", "赵云", "周瑜", "司马懿", "黄月英"
];
