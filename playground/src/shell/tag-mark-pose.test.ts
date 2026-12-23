import { restingTags, tagPath, tagsAt } from './tag-mark-pose';

describe('tagsAt', () => {
  it('starts at rest', () => {
    expect(tagsAt(0)).toEqual(restingTags);
  });

  it('keeps both tags inside the tile and never turns them over', () => {
    for (let seconds = 0; seconds < 60; seconds += 0.05) {
      const { x, y, spread, tilt, open } = tagsAt(seconds);
      // The tags end 10 units from the edge of the tile, their round ends included.
      expect(Math.abs(x) + Math.abs(spread)).toBeLessThan(6);
      expect(Math.abs(y) + Math.abs(tilt)).toBeLessThan(6);
      expect(open).toBeGreaterThan(0);
    }
  });

  it('does not jump from one mood to the next', () => {
    for (let mood = 1; mood < 20; mood += 1) {
      expect(tagsAt(mood * 1.8).x).toBeCloseTo(tagsAt(mood * 1.8 - 0.001).x, 1);
    }
  });
});

describe('tagPath', () => {
  it('draws the tags of favicon.svg at rest', () => {
    expect(tagPath(restingTags, 'left')).toBe('M26.00 24.50 L15.50 32.00 L26.00 39.50');
    expect(tagPath(restingTags, 'right')).toBe('M38.00 24.50 L48.50 32.00 L38.00 39.50');
  });

  it('moves the tags apart', () => {
    const pose = { ...restingTags, spread: 2 };
    expect(tagPath(pose, 'left')).toContain('L13.50 ');
    expect(tagPath(pose, 'right')).toContain('L50.50 ');
  });
});
