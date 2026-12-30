import { memo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GestureDetector, GestureStateManager, usePanGesture } from 'react-native-gesture-handler';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import Text from './AppText';
import { DAY, TIME_STEP, addMinutes, formatTime, sleepDuration } from '../utils/sleepMath';
import { isDemo } from '../demo';
import { fontFor } from '../fonts';
import { t } from '../i18n';
import { colors, spacing } from '../theme';

const SIZE = 310;
const CENTER = SIZE / 2;
const STROKE = 30; // עובי הטבעת. גם הקשת וגם האייקונים יושבים בתוכה
const TOUCH = 44; // הטבעת דקה, אבל אזור המגע נשאר רחב כדי שיהיה קל לתפוס אותה
const RADIUS = CENTER - TOUCH / 2 - 2; // הרדיוס של אמצע הטבעת. לפי TOUCH, כדי שכל אזור המגע יהיה בתוך השעון
const DIAL = RADIUS - STROKE / 2 - 8; // העיגול הפנימי עם הסימונים
const GRAB = TOUCH / 2 + 10; // כמה קרוב לקצה צריך לגעת כדי לתפוס אותו
const MIN_SLEEP = 30; // הקצוות נעצרים זה ליד זה, ולא עוברים אחד את השני

const BED = 'bed';
const WAKE = 'wake';
const BLOCK = 'block'; // כל הקשת ביחד

// דקות -> נקודה על המעגל. 00:00 למעלה, ומשם עם כיוון השעון
function pointAt(minutes, radius = RADIUS) {
  const angle = (minutes / DAY) * 2 * Math.PI;
  return { x: CENTER + radius * Math.sin(angle), y: CENTER - radius * Math.cos(angle) };
}

// נקודה -> דקות (לא מעוגל, 0 עד 1440)
function minutesAt(x, y) {
  const angle = Math.atan2(x - CENTER, CENTER - y); // 0 למעלה, חיובי עם כיוון השעון
  return (((angle / (2 * Math.PI)) * DAY) + DAY) % DAY;
}

// הקשת מ-from עד to, תמיד עם כיוון השעון
function arcPath(from, to) {
  const start = pointAt(from);
  const end = pointAt(to);
  const largeArc = sleepDuration(from, to) > DAY / 2 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

const step = (minutes) => Math.round(minutes / TIME_STEP) * TIME_STEP;
const clampSleep = (minutes) => Math.min(DAY - MIN_SLEEP, Math.max(MIN_SLEEP, step(minutes)));

// מה האצבע תפסה: קצה, הקשת עצמה, או כלום (ואז המסך פשוט גולל)
function grabAt(x, y, bedMin, wakeMin) {
  const distance = (p) => Math.hypot(x - p.x, y - p.y);
  const toBed = distance(pointAt(bedMin));
  const toWake = distance(pointAt(wakeMin));
  if (Math.min(toBed, toWake) < GRAB) return toBed < toWake ? BED : WAKE;
  const onRing = Math.abs(Math.hypot(x - CENTER, y - CENTER) - RADIUS) < TOUCH / 2;
  const onArc = sleepDuration(bedMin, Math.floor(minutesAt(x, y))) < sleepDuration(bedMin, wakeMin);
  return onRing && onArc ? BLOCK : null;
}

// השעות החדשות אחרי שהאצבע זזה moved דקות מתחילת הגרירה
function dragTo({ mode, bedMin, wakeMin, moved }) {
  const duration = sleepDuration(bedMin, wakeMin);
  if (mode === BLOCK) return [addMinutes(bedMin, step(moved)), addMinutes(wakeMin, step(moved))];
  if (mode === WAKE) return [bedMin, addMinutes(bedMin, clampSleep(duration + moved))];
  return [addMinutes(wakeMin, -clampSleep(duration - moved)), wakeMin];
}

// "10 שעות ו-50 דקות"
function durationText(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const parts = [];
  if (hours > 0) parts.push(hours === 1 ? t('log.oneHour') : t('log.hours', { value: hours }));
  if (rest > 0) parts.push(t('log.minutes', { value: rest }));
  return parts.join(t('log.and'));
}

// הסימונים לא משתנים אף פעם, אז מחשבים אותם פעם אחת: קו כל 10 דקות, ארוך יותר בכל שעה
const TICKS = Array.from({ length: DAY / 10 }, (_, i) => {
  const hourly = i % 6 === 0;
  return {
    i,
    hourly,
    from: pointAt(i * 10, DIAL - 6),
    to: pointAt(i * 10, DIAL - (hourly ? 14 : 10)),
  };
});
const LABELS = [0, 6, 12, 18].map((hour) => ({ hour, at: pointAt(hour * 60, DIAL - 28) }));

// In a browser an SVG text gets a serif font by default. A phone uses its own font, as before
// הטבעת, העיגול הפנימי והסימונים. memo: לא מצוירים מחדש בכל צעד של גרירה
const ClockFace = memo(function ClockFace() {
  return (
    <>
      <Circle cx={CENTER} cy={CENTER} r={RADIUS} stroke={colors.cardRaised} strokeWidth={STROKE} fill="none" />
      <Circle cx={CENTER} cy={CENTER} r={DIAL} fill={colors.clockDial} />
      {TICKS.map(({ i, hourly, from, to }) => (
        <Line
          key={i}
          x1={from.x}
          y1={from.y}
          x2={to.x}
          y2={to.y}
          stroke={hourly ? colors.textFaint : colors.clockTick}
          strokeWidth={hourly ? 1.5 : 1}
          strokeLinecap="round"
        />
      ))}
      {LABELS.map(({ hour, at }) => (
        <SvgText key={hour} x={at.x} y={at.y + 5} fill={colors.textMuted} fontSize="15" fontWeight="600" fontFamily={isDemo ? fontFor('600') : undefined} textAnchor="middle">
          {hour}
        </SvgText>
      ))}
    </>
  );
});

// אייקון בקצה הקשת. האצבע עוברת דרכו אל השעון; קורא מסך יכול להזיז אותו בצעדים
function EndIcon({ minutes, icon, label, active, onStep }) {
  const point = pointAt(minutes);
  return (
    <View
      pointerEvents="none"
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: formatTime(minutes) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => onStep(e.nativeEvent.actionName === 'increment' ? TIME_STEP : -TIME_STEP)}
      style={[styles.end, { left: point.x - STROKE / 2, top: point.y - STROKE / 2 }, active && styles.endActive]}
    >
      <Ionicons name={icon} size={17} color={colors.white} />
    </View>
  );
}

// logged: whether this night is already saved. Until then the clock is gray.
// null = the nights didn't load, so it isn't known: gray too, but it doesn't say "not logged"
export default function SleepClock({ bedMin, wakeMin, logged, onChange }) {
  const duration = sleepDuration(bedMin, wakeMin);
  const [dragging, setDragging] = useState(null);
  // הגרירה הנוכחית. ref: משתנה בכל תזוזה של האצבע, בלי רינדור
  const drag = useRef(null);

  function apply(state) {
    const [bed, wake] = dragTo(state);
    if (bed !== bedMin || wake !== wakeMin) onChange(bed, wake);
  }

  const pan = usePanGesture({
    runOnJS: true, // הפונקציות רצות ב-JS הרגיל, כמו כל event handler
    manualActivation: true, // אנחנו מחליטים בנגיעה הראשונה אם לתפוס את האצבע
    onTouchesDown: (e) => {
      if (drag.current) return; // אצבע שנייה: מתעלמים
      const touch = e.changedTouches[0];
      const mode = grabAt(touch.x, touch.y, bedMin, wakeMin);
      if (!mode) {
        GestureStateManager.fail(e.handlerTag); // נגיעה במקום ריק: המסך גולל כרגיל
        return;
      }
      drag.current = { mode, bedMin, wakeMin, last: minutesAt(touch.x, touch.y), moved: 0 };
      setDragging(mode);
      GestureStateManager.activate(e.handlerTag); // מיד, לפני שהמסך מספיק להתחיל לגלול
    },
    // In a browser the gesture only begins after onTouchesDown, so activating it there does nothing.
    // The first movement does it instead
    onTouchesMove: isDemo ? (e) => {
      if (drag.current) GestureStateManager.activate(e.handlerTag);
    } : undefined,
    onUpdate: (e) => {
      const state = drag.current;
      if (!state) return;
      // סופרים כמה האצבע הסתובבה בסך הכל (גם יותר מסיבוב), כדי שקצה שנעצר יישאר עצור
      // עד שהאצבע חוזרת, ולא יקפוץ לצד השני של השעון
      const now = minutesAt(e.x, e.y);
      state.moved += addMinutes(now - state.last + DAY / 2, 0) - DAY / 2;
      state.last = now;
      apply(state);
    },
    onFinalize: () => {
      drag.current = null;
      setDragging(null);
    },
  });

  const arc = logged ? colors.clockArc : colors.clockArcGray;
  const arcActive = logged ? colors.clockArcActive : colors.clockArcGrayActive;

  // אותו חלק של הקשת, בלי הקצוות: הקו המנוקד עובר רק בין האייקונים
  const inset = ((STROKE / 2 + 6) / (2 * Math.PI * RADIUS)) * DAY;

  return (
    <View style={styles.wrap}>
      <GestureDetector gesture={pan}>
        <View style={styles.clock}>
          <Svg width={SIZE} height={SIZE}>
            <ClockFace />
            <Path
              d={arcPath(bedMin, wakeMin)}
              stroke={dragging === BLOCK ? arcActive : arc}
              strokeWidth={STROKE}
              strokeLinecap="round"
              fill="none"
            />
            {duration > inset * 2 ? (
              <Path
                d={arcPath(bedMin + inset, wakeMin - inset)}
                stroke={logged ? colors.clockArcEdge : colors.textMuted}
                strokeWidth={2}
                strokeDasharray="0.1 7"
                strokeLinecap="round"
                fill="none"
              />
            ) : null}
          </Svg>

          <View style={styles.center} pointerEvents="none">
            <View style={styles.timeRow}>
              <Text style={[styles.time, !logged && styles.gray]}>{formatTime(bedMin)}</Text>
              <Ionicons name="bed" size={20} color={colors.textMuted} />
            </View>
            <View style={styles.timeRow}>
              <Text style={[styles.time, !logged && styles.gray]}>{formatTime(wakeMin)}</Text>
              <Ionicons name="alarm" size={20} color={colors.textMuted} />
            </View>
          </View>

          <EndIcon
            minutes={bedMin}
            icon="bed"
            label={t('log.bedTime')}
            active={dragging === BED}
            onStep={(delta) => apply({ mode: BED, bedMin, wakeMin, moved: delta })}
          />
          <EndIcon
            minutes={wakeMin}
            icon="alarm"
            label={t('log.wakeTime')}
            active={dragging === WAKE}
            onStep={(delta) => apply({ mode: WAKE, bedMin, wakeMin, moved: delta })}
          />
        </View>
      </GestureDetector>

      {/* A screen reader can't see the gray, so it says that the night isn't logged */}
      <Text
        style={[styles.summary, !logged && styles.gray]}
        accessibilityLabel={`${t('log.timeInBed')} ${durationText(duration)}${logged !== false ? '' : `, ${t('dashboard.notLogged')}`}`}
      >
        {t('log.timeInBed')} <Text style={[styles.summaryValue, !logged && styles.gray]}>{durationText(duration)}</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: spacing.lg, marginVertical: spacing.sm },
  // השעון תמיד משמאל לימין ועם כיוון השעון, גם בעברית (האייקונים ממוקמים עם left)
  clock: { width: SIZE, height: SIZE, direction: 'ltr' },
  center: { position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center', gap: 2 },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  time: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '700',
    fontVariant: ['tabular-nums'], // הספרות באותו רוחב, אז השעה לא "קופצת" בזמן גרירה
  },
  end: {
    position: 'absolute',
    width: STROKE,
    height: STROKE,
    borderRadius: STROKE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  endActive: { backgroundColor: colors.whiteFaint, transform: [{ scale: 1.1 }] },
  summary: { color: colors.primary, fontSize: 18, textAlign: 'center' },
  summaryValue: { color: colors.primary, fontSize: 22, fontWeight: '300', fontVariant: ['tabular-nums'] },
  gray: { color: colors.textMuted },
});
