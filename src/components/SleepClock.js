import { memo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop, Text as SvgText } from 'react-native-svg';
import Text from './AppText';
import { DAY, TIME_STEP, addMinutes, formatDuration, formatTime, sleepDuration } from '../utils/sleepMath';
import { t } from '../i18n';

export const BED_ICON = '🌙';
export const WAKE_ICON = '☀️';

const SIZE = 300;
const CENTER = SIZE / 2;
const STROKE = 34; // עובי הטבעת
const RADIUS = CENTER - STROKE / 2 - 4; // הרדיוס של אמצע הטבעת
const HANDLE = 44; // ידית בגודל 44: קל לתפוס עם האצבע

// דקות -> נקודה על המעגל. 00:00 למעלה, ומשם עם כיוון השעון
function pointAt(minutes, radius = RADIUS) {
  const angle = (minutes / DAY) * 2 * Math.PI;
  return { x: CENTER + radius * Math.sin(angle), y: CENTER - radius * Math.cos(angle) };
}

// נקודה בתוך השעון -> דקות, מעוגל לצעד של האפליקציה
function minutesAt(x, y) {
  const angle = Math.atan2(x - CENTER, CENTER - y); // 0 למעלה, חיובי עם כיוון השעון
  const minutes = (angle / (2 * Math.PI)) * DAY;
  return addMinutes(Math.round(minutes / TIME_STEP) * TIME_STEP, 0);
}

// הקשת מהשינה עד ההתעוררות, תמיד עם כיוון השעון
function arcPath(bedMin, wakeMin) {
  const start = pointAt(bedMin);
  const end = pointAt(wakeMin);
  const largeArc = sleepDuration(bedMin, wakeMin) > DAY / 2 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

// הסימונים לא משתנים אף פעם, אז מחשבים אותם פעם אחת
const INNER_EDGE = RADIUS - STROKE / 2;
const TICKS = Array.from({ length: 24 }, (_, hour) => ({
  hour,
  major: hour % 6 === 0,
  from: pointAt(hour * 60, INNER_EDGE - 6),
  to: pointAt(hour * 60, INNER_EDGE - (hour % 6 === 0 ? 16 : 11)),
}));
const LABELS = [0, 6, 12, 18].map((hour) => ({
  hour,
  text: formatTime(hour * 60).slice(0, 2), // "06"
  at: pointAt(hour * 60, INNER_EDGE - 30),
}));

// הטבעת, הסימונים והשעות. memo: לא מצוירים מחדש בכל צעד של גרירה
const ClockFace = memo(function ClockFace() {
  return (
    <>
      <Circle cx={CENTER} cy={CENTER} r={RADIUS} stroke="#1f1a3d" strokeWidth={STROKE} fill="none" />
      {TICKS.map(({ hour, major, from, to }) => (
        <Line
          key={hour}
          x1={from.x}
          y1={from.y}
          x2={to.x}
          y2={to.y}
          stroke={major ? '#b3aad6' : '#4a4178'}
          strokeWidth={major ? 2 : 1.5}
          strokeLinecap="round"
        />
      ))}
      {LABELS.map(({ hour, text, at }) => (
        <SvgText key={hour} x={at.x} y={at.y + 4.5} fill="#b3aad6" fontSize="13" fontWeight="600" textAnchor="middle">
          {text}
        </SvgText>
      ))}
    </>
  );
});

// ידית אחת (🌙 או ☀️). רק הידית עצמה נגררת: נגיעה במקום ריק בטבעת לא עושה כלום
function Handle({ minutes, icon, label, onChange }) {
  const [active, setActive] = useState(false);
  // איפה הידית הייתה כשהאצבע נגעה בה. ref: הגרירה צריכה את זה מיד, בלי רינדור
  const start = useRef(null);
  const point = pointAt(minutes);

  const pan = usePanGesture({
    runOnJS: true, // הפונקציות רצות ב-JS הרגיל, כמו כל event handler
    minDistance: 0, // תופסת את האצבע מיד, לפני שהמסך מספיק להתחיל לגלול
    onBegin: () => {
      start.current = pointAt(minutes);
      setActive(true);
    },
    // הידית זזה מהמקום שלה בדיוק כמו שהאצבע זזה, אז היא לא "קופצת" אל האצבע
    onUpdate: (e) => {
      const next = minutesAt(start.current.x + e.translationX, start.current.y + e.translationY);
      if (next !== minutes) onChange(next);
    },
    onFinalize: () => setActive(false),
  });

  return (
    <GestureDetector gesture={pan}>
      <View
        hitSlop={8}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ text: formatTime(minutes) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) =>
          onChange(addMinutes(minutes, e.nativeEvent.actionName === 'increment' ? TIME_STEP : -TIME_STEP))
        }
        style={[
          styles.handle,
          { left: point.x - HANDLE / 2, top: point.y - HANDLE / 2 },
          active && styles.handleActive,
        ]}
      >
        <Text style={styles.handleIcon}>{icon}</Text>
      </View>
    </GestureDetector>
  );
}

export default function SleepClock({ bedMin, wakeMin, onChangeBed, onChangeWake }) {
  const duration = sleepDuration(bedMin, wakeMin);
  const bedPoint = pointAt(bedMin);
  const wakePoint = pointAt(wakeMin);

  return (
    <View style={styles.clock}>
      <Svg width={SIZE} height={SIZE} pointerEvents="none">
        <Defs>
          {/* מהלילה (סגול עמוק) אל הזריחה (צהוב חם), לאורך הקשת */}
          <LinearGradient
            id="night"
            gradientUnits="userSpaceOnUse"
            x1={bedPoint.x}
            y1={bedPoint.y}
            x2={wakePoint.x}
            y2={wakePoint.y}
          >
            <Stop offset="0" stopColor="#6f5bd6" />
            <Stop offset="1" stopColor="#ffcf8a" />
          </LinearGradient>
        </Defs>
        <ClockFace />
        {duration > 0 ? (
          <Path
            d={arcPath(bedMin, wakeMin)}
            stroke="url(#night)"
            strokeWidth={STROKE - 8}
            strokeLinecap="round"
            fill="none"
          />
        ) : null}
      </Svg>

      <View style={styles.center} pointerEvents="none">
        <Text style={styles.duration}>{formatDuration(duration)}</Text>
        <Text style={styles.durationLabel}>{t('common.hours')}</Text>
      </View>

      <Handle minutes={bedMin} icon={BED_ICON} label={t('log.bedTime')} onChange={onChangeBed} />
      <Handle minutes={wakeMin} icon={WAKE_ICON} label={t('log.wakeTime')} onChange={onChangeWake} />
    </View>
  );
}

const styles = StyleSheet.create({
  // השעון תמיד משמאל לימין ועם כיוון השעון, גם בעברית (הידיות ממוקמות עם left)
  clock: { width: SIZE, height: SIZE, alignSelf: 'center', direction: 'ltr' },
  center: { position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' },
  duration: {
    color: '#ffe9b8',
    fontSize: 44,
    fontWeight: '800',
    textAlign: 'center',
    fontVariant: ['tabular-nums'], // הספרות באותו רוחב, אז המספר לא "קופץ" בזמן גרירה
  },
  durationLabel: { color: '#b3aad6', fontSize: 15, textAlign: 'center' },
  handle: {
    position: 'absolute',
    width: HANDLE,
    height: HANDLE,
    borderRadius: HANDLE / 2,
    backgroundColor: '#2a2350',
    borderWidth: 2,
    borderColor: '#efeaff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  handleActive: { transform: [{ scale: 1.15 }], borderColor: '#ffe9b8' },
  handleIcon: { fontSize: 20, textAlign: 'center' },
});
