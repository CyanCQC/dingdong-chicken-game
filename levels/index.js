import { createLevel1 } from './level1.js';
import { createLevel2 } from './level2.js';
import { createLevel3 } from './level3.js';

const levelCreators = [createLevel1, createLevel2, createLevel3];

const levelNames = [
  'Level 1: 初出茅庐',
  'Level 2: 险象环生',
  'Level 3: 决战大狗'
];

export function getLevel(index) {
  if (index < 0 || index >= levelCreators.length) return null;
  return {
    ...levelCreators[index](),
    name: levelNames[index],
    index: index
  };
}

export function getTotalLevels() {
  return levelCreators.length;
}
