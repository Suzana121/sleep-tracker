import { useEffect, useState } from 'react';
import { Linking, StyleSheet, Switch, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from './AppText';
import Appear from './Appear';
import PressableScale from './PressableScale';
import { askAlarmPermission, loadReminder, needsAlarmPermission, turnOffReminder, turnOnReminder } from '../services/reminderService';
import { addMinutes, formatTime } from '../utils/sleepMath';
import { HEADS_UP, REMINDER_STEP } from '../utils/reminder';
import { t } from '../i18n';
import { colors, fontSizes, spacing, radius } from '../theme';

// The bedtime reminder's controls, on its own screen: a switch, and − / + to move the time.
// `suggested` = half an hour before your usual bedtime, used until you pick a time yourself
// `bedtime` = your usual bedtime (or null), shown as a hint
export default function ReminderCard({ suggested, bedtime }) {
  const [enabled, setEnabled] = useState(false);
  // The time you saved or picked. null = none yet, so the card follows the suggestion,
  // which moves as you log nights. `minutes` is derived on every render, not copied into state
  const [picked, setPicked] = useState(null);
  const minutes = picked ?? suggested;
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState(false); // notifications are turned off for the app
  const [mayBeLate, setMayBeLate] = useState(false); // Android may hold it back while the phone is locked
  const [error, setError] = useState(null);

  // Read the saved setting from the phone once
  useEffect(() => {
    loadReminder()
      .then((saved) => {
        if (saved) {
          setEnabled(saved.enabled);
          setPicked(saved.minutes);
        }
      })
      .catch((e) => console.log('Reminder load error:', e))
      .finally(() => setLoaded(true));
    needsAlarmPermission()
      .then(setMayBeLate)
      .catch((e) => console.log('Alarm permission error:', e));
  }, []);

  async function allowOnTime() {
    setBusy(true);
    setError(null);
    try {
      setMayBeLate(!(await askAlarmPermission()));
    } catch (e) {
      console.log('Alarm permission error:', e);
      setError(t('reminder.error'));
    } finally {
      setBusy(false);
    }
  }

  // Schedule (or cancel) the notification, then show the new state
  async function apply(nextEnabled, nextMinutes) {
    setBusy(true);
    setError(null);
    setBlocked(false);
    try {
      if (nextEnabled) {
        const allowed = await turnOnReminder(nextMinutes);
        if (!allowed) {
          setBlocked(true);
          setEnabled(false);
          return;
        }
      } else {
        await turnOffReminder(nextMinutes);
      }
      setEnabled(nextEnabled);
      setPicked(nextMinutes);
    } catch (e) {
      console.log('Reminder error:', e);
      setError(t('reminder.error'));
    } finally {
      setBusy(false);
    }
  }

  function move(delta) {
    const next = addMinutes(minutes, delta);
    if (enabled) apply(true, next); // already on: move the scheduled notification too
    else setPicked(next);
  }

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={styles.titleBox}>
          <Text style={styles.title}>{t('reminder.title')}</Text>
          <Text style={styles.sub}>{enabled ? t('reminder.onText', { m: HEADS_UP }) : t('reminder.offText')}</Text>
        </View>
        <Switch
          value={enabled}
          onValueChange={(value) => apply(value, minutes)}
          disabled={busy || !loaded}
          trackColor={{ false: colors.cardRaised, true: colors.ringStart }}
          thumbColor={colors.text}
          accessibilityLabel={t('reminder.title')}
        />
      </View>

      <View style={styles.timeRow}>
        <PressableScale
          to={0.9}
          style={styles.step}
          onPress={() => move(-REMINDER_STEP)}
          disabled={busy}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t('reminder.earlier', { m: REMINDER_STEP })}
        >
          <Ionicons name="remove" size={22} color={colors.text} />
        </PressableScale>
        <Text style={[styles.time, !enabled && styles.timeOff]}>{formatTime(minutes)}</Text>
        <PressableScale
          to={0.9}
          style={styles.step}
          onPress={() => move(REMINDER_STEP)}
          disabled={busy}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t('reminder.later', { m: REMINDER_STEP })}
        >
          <Ionicons name="add" size={22} color={colors.text} />
        </PressableScale>
      </View>

      {bedtime !== null ? (
        <Text style={styles.hint}>{t('reminder.usualBedtime', { time: formatTime(bedtime) })}</Text>
      ) : null}

      {enabled && mayBeLate ? (
        <Appear>
          <PressableScale onPress={allowOnTime} disabled={busy} accessibilityRole="button">
            <Text style={styles.error}>{t('reminder.mayBeLate')}</Text>
          </PressableScale>
        </Appear>
      ) : null}
      {blocked ? (
        <Appear>
          <PressableScale onPress={() => Linking.openSettings()}>
            <Text style={styles.error}>{t('reminder.blocked')}</Text>
          </PressableScale>
        </Appear>
      ) : null}
      {error ? <Appear><Text style={styles.error}>{error}</Text></Appear> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.lg,
    gap: spacing.md,
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  titleBox: { flex: 1, gap: 2 },
  title: { color: colors.text, fontSize: fontSizes.lead, fontWeight: '500' },
  sub: { color: colors.textMuted, fontSize: fontSizes.small },
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xxl },
  step: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.cardRaised,
    borderColor: colors.border,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  time: { color: colors.text, fontSize: 36, fontWeight: '200', fontVariant: ['tabular-nums'], minWidth: 100, textAlign: 'center' },
  timeOff: { color: colors.textFaint },
  hint: { color: colors.textFaint, fontSize: fontSizes.caption, textAlign: 'center' },
  error: { color: colors.warning, fontSize: fontSizes.body },
});
