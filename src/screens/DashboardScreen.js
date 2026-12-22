import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import Text from '../components/AppText';
import { Ionicons } from '@expo/vector-icons';
import StatTile from '../components/StatTile';
import GlassCard from '../components/GlassCard';
import MoonOrb from '../components/MoonOrb';
import SleepRing, { goalPercent } from '../components/SleepRing';
import WeekChart from '../components/WeekChart';
import SleepStages from '../components/SleepStages';
import ReminderCard from '../components/ReminderCard';
import { useAuth } from '../context/AuthContext';
import { getNights } from '../services/sleepService';
import { formatDuration, formatTime } from '../utils/sleepMath';
import { qualityLabel } from '../data/quality';
import { formatNightDate, todayString } from '../utils/dates';
import { dashboardStats } from '../utils/stats';
import { suggestedReminder, typicalBedtime } from '../utils/reminder';
import { t } from '../i18n';
import { colors, fontSizes, spacing, radius, TAB_BAR_SPACE } from '../theme';

// 'Good morning' / 'Good afternoon' / ... by the phone's clock
function greetingKey(hour) {
  if (hour >= 5 && hour < 12) return 'dashboard.greetingMorning';
  if (hour >= 12 && hour < 17) return 'dashboard.greetingAfternoon';
  if (hour >= 17 && hour < 22) return 'dashboard.greetingEvening';
  return 'dashboard.greetingNight';
}

// +20 -> '+20 min vs. the night before'
function changeHint(minutes) {
  if (minutes === null) return '';
  if (minutes === 0) return t('dashboard.sameAsBefore');
  const key = minutes > 0 ? 'dashboard.moreThanBefore' : 'dashboard.lessThanBefore';
  return t(key, { duration: formatDuration(Math.abs(minutes)) });
}

export default function DashboardScreen() {
  const { user, logout } = useAuth();
  const [nights, setNights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null); // היום שנבחר בגרף. null = הלילה האחרון

  const userName = user.email.split('@')[0];

  async function loadNights() {
    setError(null);
    try {
      setNights(await getNights(user.uid));
    } catch (e) {
      console.log('Dashboard load error:', e);
      setError(t('dashboard.loadError'));
    } finally {
      setLoading(false);
    }
  }

  // First load, as soon as the screen appears. useFocusEffect alone isn't enough: on the first
  // screen after the app opens or after logging in, Expo Router never reports it as focused,
  // so the spinner stayed until you visited another tab and came back
  useEffect(() => {
    let active = true; // false once the screen closes: then the answer is ignored
    getNights(user.uid)
      .then((data) => {
        if (active) setNights(data);
      })
      .catch((e) => {
        console.log('Dashboard load error:', e);
        if (active) setError(t('dashboard.loadError'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user.uid]);

  // Reload every time the tab opens, so a night saved in "Log" shows up here
  useFocusEffect(
    useCallback(() => {
      loadNights();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user.uid])
  );

  // All the numbers are derived from `nights`. useMemo recalculates them only when nights change
  const stats = useMemo(
    () => dashboardStats(nights, todayString(), selectedDate),
    [nights, selectedDate]
  );
  // The reminder suggests half an hour before your usual bedtime
  const bedtime = useMemo(() => typicalBedtime(nights), [nights]);
  const reminderTime = useMemo(() => suggestedReminder(nights), [nights]);

  // יום עם לילה: מציגים אותו למעלה. יום ריק: עוברים לרישום של אותו לילה
  // (at: כדי שלחיצה שנייה על אותו יום תעבוד גם אם בינתיים החלפת תאריך ברישום)
  function pressDay(day) {
    if (day.night) setSelectedDate(day.date);
    else router.navigate({ pathname: '/log', params: { date: day.date, at: String(Date.now()) } });
  }

  function confirmLogout() {
    Alert.alert(t('dashboard.logoutConfirm'), user.email, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('dashboard.logout'), style: 'destructive', onPress: logout },
    ]);
  }

  const header = (
    <View style={styles.top}>
      <Text style={styles.hello}>{t(greetingKey(new Date().getHours()), { name: userName })}</Text>
      {/* A round glass button; tapping it asks before logging out */}
      <Pressable
        onPress={confirmLogout}
        style={styles.account}
        accessibilityRole="button"
        accessibilityLabel={t('dashboard.logout')}
      >
        <Ionicons name="person-outline" size={20} color={colors.text} />
      </Pressable>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // No nights yet: invite her to log the first one
  if (!stats.night) {
    return (
      <View style={styles.screen}>
        {header}
        <View style={styles.emptyBox}>
          <MoonOrb size={150} />
          <Text style={styles.emptyTitle}>{t('dashboard.emptyTitle')}</Text>
          <Text style={styles.emptyText}>{error ?? t('dashboard.emptyText')}</Text>
          <Pressable style={styles.button} onPress={() => (error ? loadNights() : router.push('/log'))}>
            <Text style={styles.buttonText}>
              {error ? t('dashboard.retry') : t('dashboard.logFirst')}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const { night, isLatest, minutes, changeMinutes, week, weekAverage, weekNights } = stats;

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      {header}
      <Text style={styles.title}>{isLatest ? t('dashboard.title') : formatNightDate(night.date)}</Text>

      {/* The big card: a ring toward 8 hours, and how it compares to the night before */}
      <GlassCard style={styles.hero}>
        <SleepRing minutes={minutes} />
        <View style={styles.heroSide}>
          <Text style={styles.heroLabel}>{t('dashboard.sleepHours')}</Text>
          <Text style={styles.heroGoal}>{t('dashboard.ofGoal', { percent: goalPercent(minutes) })}</Text>
          {changeMinutes !== null ? (
            <Text style={[styles.heroChange, { color: changeMinutes < 0 ? colors.warning : colors.success }]}>
              {changeHint(changeMinutes)}
            </Text>
          ) : null}
        </View>
      </GlassCard>

      <View style={styles.row}>
        <StatTile label={t('dashboard.quality')} value={qualityLabel(night.quality)} />
        <StatTile label={t('dashboard.bedTime')} value={formatTime(night.bedMin)} />
        <StatTile label={t('dashboard.wakeTime')} value={formatTime(night.wakeMin)} />
      </View>

      <SleepStages minutes={minutes} />

      <GlassCard style={styles.week}>
        <View style={styles.weekHeader}>
          <Text style={styles.section}>{t('dashboard.lastSevenDays')}</Text>
          <Text style={styles.weekAvg}>
            {weekAverage === null
              ? ''
              : t('dashboard.weekSummary', { average: formatDuration(weekAverage), count: weekNights })}
          </Text>
        </View>
        <WeekChart days={week} selectedDate={night.date} onPressDay={pressDay} />
        <Text style={styles.weekHint}>{t('dashboard.weekHint')}</Text>
      </GlassCard>

      <ReminderCard suggested={reminderTime} bedtime={bedtime} />

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  screen: { flexGrow: 1, paddingTop: 80, paddingHorizontal: spacing.xl, paddingBottom: TAB_BAR_SPACE, gap: spacing.md },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hello: { color: colors.textMuted, fontSize: fontSizes.lead },
  account: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: colors.text, fontSize: fontSizes.title, fontWeight: '700', letterSpacing: -0.4, marginTop: -spacing.sm },
  hero: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, borderRadius: radius.large },
  heroSide: { flex: 1, gap: 6 },
  heroLabel: { color: colors.text, fontSize: fontSizes.lead, fontWeight: '500' },
  heroGoal: { color: colors.textMuted, fontSize: fontSizes.small, lineHeight: 18 },
  heroChange: { fontSize: fontSizes.small, fontWeight: '500', lineHeight: 18 },
  row: { flexDirection: 'row', gap: 10 },
  week: { gap: spacing.md },
  weekHeader: { gap: 2 },
  section: { color: colors.text, fontSize: fontSizes.lead, fontWeight: '500' },
  weekAvg: { color: colors.textMuted, fontSize: fontSizes.body },
  weekHint: { color: colors.textFaint, fontSize: fontSizes.caption },
  error: { color: colors.warning, fontSize: fontSizes.body },
  emptyBox: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10, paddingBottom: 80 },
  emptyTitle: { color: colors.text, fontSize: 24, fontWeight: '700', textAlign: 'center' },
  emptyText: { color: colors.textMuted, fontSize: fontSizes.bodyLarge, textAlign: 'center', maxWidth: 280 },
  button: {
    marginTop: spacing.md,
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    paddingVertical: 14,
    paddingHorizontal: spacing.xxl,
  },
  buttonText: { color: colors.onAccent, fontSize: fontSizes.lead, fontWeight: '500', textAlign: 'center' },
});
