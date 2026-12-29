import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from '../components/AppText';
import Appear from '../components/Appear';
import PressableScale from '../components/PressableScale';
import { transition } from '../motion';
import GlassCard from '../components/GlassCard';
import InfoTip from '../components/InfoTip';
import ScreenHeader from '../components/ScreenHeader';
import { useGoal } from '../context/GoalContext';
import { bedtimesFor, FALL_ASLEEP, wakeTimesFor } from '../utils/bedtimePlan';
import { formatGoal } from '../utils/goal';
import { addMinutes, formatDuration, formatTime } from '../utils/sleepMath';
import { t } from '../i18n';
import { colors, fontSizes, radius, spacing } from '../theme';

const STEP = 15;
const DEFAULT_WAKE = 7 * 60;

function nowMinutes() {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

function StepButton({ icon, label, onPress }) {
  return (
    <PressableScale to={0.9} style={styles.step} onPress={onPress} hitSlop={8} accessibilityRole="button" accessibilityLabel={label}>
      <Ionicons name={icon} size={22} color={colors.text} />
    </PressableScale>
  );
}

// "When should I go to sleep?": pick a wake-up time and get bedtimes for 7 to 9 hours of sleep and for your goal,
// or see when to set the alarm if you go to bed right now
export default function BestTimesScreen() {
  const { goal } = useGoal();
  const [mode, setMode] = useState('wake'); // 'wake' = I know when I get up, 'now' = I'm going to bed now
  const [wakeMin, setWakeMin] = useState(DEFAULT_WAKE);
  const [now, setNow] = useState(nowMinutes);

  // Keep "now" right while the screen stays open
  useEffect(() => {
    const timer = setInterval(() => setNow(nowMinutes()), 10 * 1000);
    return () => clearInterval(timer);
  }, []);

  const options = mode === 'wake' ? bedtimesFor(wakeMin, goal) : wakeTimesFor(now, goal);

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <ScreenHeader title={t('bestTimes.title')} />

      <View style={styles.modes}>
        {['wake', 'now'].map((key) => (
          <PressableScale
            key={key}
            style={[styles.mode, transition('backgroundColor'), mode === key && styles.modeOn]}
            onPress={() => setMode(key)}
            accessibilityRole="radio"
            accessibilityState={{ checked: mode === key }}
          >
            <Text style={[styles.modeText, mode === key && styles.modeTextOn]}>{t(`bestTimes.${key}`)}</Text>
          </PressableScale>
        ))}
      </View>

      <GlassCard style={styles.pick}>
        <Text style={styles.label}>{t(mode === 'wake' ? 'bestTimes.wakeAt' : 'bestTimes.nowIs')}</Text>
        <View style={styles.timeRow}>
          {mode === 'wake' ? (
            <StepButton icon="remove" label={t('reminder.earlier', { m: STEP })} onPress={() => setWakeMin(addMinutes(wakeMin, -STEP))} />
          ) : null}
          <Text style={styles.time}>{formatTime(mode === 'wake' ? wakeMin : now)}</Text>
          {mode === 'wake' ? (
            <StepButton icon="add" label={t('reminder.later', { m: STEP })} onPress={() => setWakeMin(addMinutes(wakeMin, STEP))} />
          ) : null}
        </View>
      </GlassCard>

      <View style={styles.sectionRow}>
        <Text style={styles.section}>{t(mode === 'wake' ? 'bestTimes.goToBedAt' : 'bestTimes.setAlarmFor')}</Text>
        <InfoTip text={t('bestTimes.note', { m: FALL_ASLEEP })} />
      </View>
      {/* key with the mode: switching it brings in the new list softly. − / + only change the hours */}
      {options.map((option, i) => (
        <Appear key={`${mode}-${option.sleep}`} index={i + 1}>
          <GlassCard style={styles.option}>
            <Text style={[styles.optionTime, option.isGoal && styles.optionTimeOn]}>{formatTime(option.minutes)}</Text>
            <View style={styles.optionSide}>
              <Text style={styles.optionText}>
                {t('bestTimes.detail', { duration: formatDuration(option.sleep) })}
              </Text>
              {option.isGoal ? <Text style={styles.goal}>{t('bestTimes.goal', { goal: formatGoal(goal) })}</Text> : null}
            </View>
          </GlassCard>
        </Appear>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { paddingTop: 72, paddingHorizontal: spacing.xl, paddingBottom: 60, gap: spacing.md },
  modes: {
    flexDirection: 'row',
    padding: spacing.xs,
    marginTop: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  mode: { flex: 1, minHeight: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  modeOn: { backgroundColor: colors.accent },
  modeText: { color: colors.textMuted, fontSize: fontSizes.body, textAlign: 'center' },
  modeTextOn: { color: colors.onAccent, fontWeight: '600' },
  pick: { alignItems: 'center', gap: spacing.sm },
  label: { color: colors.textMuted, fontSize: fontSizes.body },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxl },
  time: { color: colors.text, fontSize: 48, fontWeight: '200', fontVariant: ['tabular-nums'], minWidth: 130, textAlign: 'center' },
  step: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.cardRaised,
    borderColor: colors.border,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm },
  section: { color: colors.text, fontSize: fontSizes.heading, fontWeight: '700', flexShrink: 1 },
  option: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  optionTime: { color: colors.textMuted, fontSize: 32, fontWeight: '300', fontVariant: ['tabular-nums'] },
  optionTimeOn: { color: colors.text },
  optionSide: { flex: 1, gap: 2 },
  optionText: { color: colors.textMuted, fontSize: fontSizes.body },
  goal: { color: colors.success, fontSize: fontSizes.small, fontWeight: '500' },
});
