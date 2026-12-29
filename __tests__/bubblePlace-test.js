import { bubblePlace } from '../src/utils/bubblePlace';

test('the bubble opens under an icon in the upper part of the screen', () => {
  expect(bubblePlace(200, 18, 800)).toEqual({ top: 226, maxHeight: 514 });
});

test('the bubble opens above an icon that is low on the screen', () => {
  expect(bubblePlace(700, 18, 800)).toEqual({ bottom: 108, maxHeight: 632 });
});

test('the bubble always stays on the screen', () => {
  for (let iconTop = 60; iconTop <= 740; iconTop += 20) {
    const { top, bottom, maxHeight } = bubblePlace(iconTop, 18, 800);
    expect(maxHeight).toBeGreaterThan(200);
    expect((top ?? bottom) + maxHeight).toBeLessThanOrEqual(800);
  }
});
