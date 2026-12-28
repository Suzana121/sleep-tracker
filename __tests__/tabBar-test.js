import { tabBarLayout } from '../src/utils/tabBar';

test('the bar stays where it was on iPhone', () => {
  expect(tabBarLayout('ios', 34)).toEqual({ bottom: 26, space: 122 });
});

test('on Android it floats above the three buttons, and the screens leave room for it', () => {
  expect(tabBarLayout('android', 48)).toEqual({ bottom: 60, space: 156 });
  expect(tabBarLayout('android', 0).bottom).toBe(26);
});
