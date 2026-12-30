import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import Text from '../components/AppText';
import Appear from '../components/Appear';
import PressableScale from '../components/PressableScale';
import { Ionicons } from '@expo/vector-icons';
import StatTile from '../components/StatTile';
import GlassCard from '../components/GlassCard';
import IconCircle from '../components/IconCircle';
import InfoTip from '../components/InfoTip';
import MoonOrb from '../components/MoonOrb';
import SleepRing from '../components/SleepRing';
import WeekChart from '../components/WeekChart';
import SleepStages from '../components/SleepStages';
import LinkCard from '../components/LinkCard';
import ReminderLink from '../components/ReminderLink';
import { useAuth } from '../context/AuthContext';
import { useTabBarLayout } from '../hooks/useTabBarLayout';
import { useGoal } from '../context/GoalContext';
import { getNights } from '../services/sleepService';
import { formatGoal, goalPercent } from '../utils/goal';
import { formatDuration, formatTime } from '../utils/sleepMath';
import QualityBattery from '../components/QualityBattery';
import { formatNightDate, todayString } from '../utils/dates';
import { dashboardStats } from '../utils/stats';
import { changeText } from '../utils/changeText';
import { isDemo } from '../demo';
import { isRTL, t } from '../i18n';
import { colors, fontSizes, spacing, radius } from '../theme';

const ASK_FROM_HOUR = 4; // from here on, "last night" is the night that just ended

// 'Good morning' / 'Good afternoon' / ... by the phone's clock
function greetingKey(hour) {
  if (hour >= 5 && hour < 12) return 'dashboard.greetingMorning';
  if (hour >= 12 && hour < 17) return 'dashboard.greetingAfternoon';
  if (hour >= 17 && hour < 22) return 'dashboard.greetingEvening';
  return 'dashboard.greetingNight';
}

export default function DashboardScreen() {
  const { user, name } = useAuth();
  const { goal } = useGoal();
  const { space } = useTabBarLayout();
  const [nights, setNights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null); // היום שנבחר בגרף. null = הלילה האחרון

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

  // Reload every time the tab opens, and when the log sheet closes, so a night saved there shows up here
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

  // Opens over the dashboard, and saving comes back here
  function openLog(date) {
    router.push({ pathname: '/log-night', params: { date } });
  }

  // יום עם לילה: מציגים אותו למעלה. יום ריק: פותחים את הרישום של אותו לילה, ואחרי השמירה הוא יוצג למעלה
  function pressDay(day) {
    setSelectedDate(day.date);
    if (!day.night) openLog(day.date);
  }

  function logLastNight() {
    setSelectedDate(null); // so the new night is the one on the screen after saving
    openLog(todayString());
  }

  // The whole row opens the settings: a round picture with her first letter, the greeting and a gear
  const header = (
    <PressableScale
      style={styles.top}
      onPress={() => router.push('/settings')}
      to={0.98}
      accessibilityRole="button"
      accessibilityLabel={`${t(greetingKey(new Date().getHours()))} ${name}, ${t('settings.title')}`}
    >
      <View style={styles.avatar}>
        {name ? (
          <Text style={styles.initial} maxFontSizeMultiplier={1.2}>{Array.from(name)[0].toUpperCase()}</Text>
        ) : (
          <Ionicons name="person" size={22} color={colors.onPrimary} />
        )}
      </View>
      {/* The name on its own line, so it's big and never cut. Without a name the greeting takes its place */}
      <View style={styles.hello}>
        <Text style={name ? styles.greeting : styles.name}>{t(greetingKey(new Date().getHours()))}{name ? ',' : ''}</Text>
        {name ? <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit>{name}</Text> : null}
      </View>
      <Ionicons name="settings-outline" size={22} color={colors.textMuted} />
    </PressableScale>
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
      <View style={[styles.screen, { paddingBottom: space }]}>
        {header}
        <Appear style={styles.emptyBox}>
          <MoonOrb size={150} />
          <Text style={styles.emptyTitle}>{t('dashboard.emptyTitle')}</Text>
          <Text style={styles.emptyText}>{error ?? t('dashboard.emptyText')}</Text>
          <PressableScale style={styles.button} onPress={() => (error ? loadNights() : router.push('/log'))}>
            <Text style={styles.buttonText}>
              {error ? t('dashboard.retry') : t('dashboard.logFirst')}
            </Text>
          </PressableScale>
        </Appear>
      </View>
    );
  }

  const today = todayString();
  // Last night isn't logged yet: ask about it at the top. Not right after midnight, before she went to sleep
  const askAboutLastNight = new Date().getHours() >= ASK_FROM_HOUR && !nights.some((n) => n.date === today);
  const { night, minutes, changeMinutes, week, weekAverage, weekNights } = stats;

  return (
    <ScrollView contentContainerStyle={[styles.screen, { paddingBottom: space }]}>
      <Appear style={styles.header}>
      {header}
      {askAboutLastNight ? (
        <PressableScale onPress={logLastNight} accessibilityRole="button" accessibilityLabel={`${t('log.howDidYouSleep')} ${t('log.title')}`}>
          <GlassCard style={styles.ask}>
            <IconCircle icon="moon-outline" color={colors.primary} />
            <View style={styles.askTexts}>
              <Text style={styles.askTitle}>{t('log.howDidYouSleep')}</Text>
              <Text style={styles.askText}>{t('dashboard.askText')}</Text>
            </View>
            <View style={styles.askPlus}>
              <Ionicons name="add" size={24} color={colors.onAccent} />
            </View>
          </GlassCard>
        </PressableScale>
      ) : null}
      <Text style={styles.title}>{night.date === today ? t('dashboard.title') : formatNightDate(night.date)}</Text>
      </Appear>

      {/* The big card: a ring toward your goal, and under it how it compares to the night before. A tap edits the night */}
      <Appear index={1}>
        <PressableScale
          onPress={() => openLog(night.date)}
          accessibilityRole="button"
          accessibilityLabel={`${t('night.edit')}, ${t('dashboard.ringLabel', { duration: formatDuration(minutes), percent: goalPercent(minutes, goal), goal: formatGoal(goal) })}`}
        >
          <GlassCard style={styles.hero}>
            <SleepRing minutes={minutes} />
            <View style={styles.heroTexts}>
              <Text style={styles.heroLabel}>{t('dashboard.timeInBed')}</Text>
              <Text style={styles.heroGoal}>{t('dashboard.ofGoal', { percent: goalPercent(minutes, goal), goal: formatGoal(goal) })}</Text>
              {changeMinutes !== null ? (
                <Text style={styles.heroChange}>
                  {changeText(changeMinutes)}
                </Text>
              ) : null}
            </View>
            <Ionicons name="create-outline" size={20} color={colors.primary} style={styles.heroEdit} />
          </GlassCard>
        </PressableScale>
      </Appear>

      <Appear index={2} style={styles.row}>
        <StatTile label={t('dashboard.quality')}>
          <QualityBattery value={night.quality} large />
        </StatTile>
        <StatTile label={t('dashboard.bedTime')} value={formatTime(night.bedMin)} />
        <StatTile label={t('dashboard.wakeTime')} value={formatTime(night.wakeMin)} />
      </Appear>

      {/* Only for a night a watch or phone measured */}
      {night.stages ? (
        <Appear index={3}>
          <SleepStages stages={night.stages} />
        </Appear>
      ) : null}

      <Appear index={4}>
        <GlassCard style={styles.week}>
          <View style={styles.weekHeader}>
            <View style={styles.weekTitle}>
              <Text style={styles.section}>{t('dashboard.lastSevenDays')}</Text>
              <InfoTip text={t('dashboard.weekHint')} />
            </View>
            <Text style={styles.weekAvg}>
              {weekAverage === null
                ? ''
                : t('dashboard.weekSummary', { average: formatDuration(weekAverage), count: weekNights })}
            </Text>
          </View>
          <WeekChart days={week} selectedDate={night.date} onPressDay={pressDay} />
          <PressableScale style={styles.allHistory} onPress={() => router.navigate('/history')} accessibilityRole="button">
            <Text style={styles.allHistoryText}>{t('dashboard.allHistory')}</Text>
            <Ionicons name={isRTL() ? 'chevron-back' : 'chevron-forward'} size={16} color={colors.primary} />
          </PressableScale>
        </GlassCard>
      </Appear>

      <Appear index={5}>
        <LinkCard
          icon="time-outline"
          title={t('bestTimes.title')}
          text={t('bestTimes.subtitle')}
          onPress={() => router.push('/best-times')}
        />
      </Appear>
      {isDemo ? null : (
        <Appear index={6}>
          <ReminderLink />
        </Appear>
      )}

      {error ? <Appear><Text style={styles.error}>{error}</Text></Appear> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  screen: { flexGrow: 1, paddingTop: 80, paddingHorizontal: spacing.xl, gap: spacing.md },
  header: { gap: spacing.md },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  initial: { color: colors.onPrimary, fontSize: 24, fontWeight: '700', textAlign: 'center' },
  hello: { flex: 1 },
  greeting: { color: colors.textMuted, fontSize: fontSizes.lead, lineHeight: 20 },
  name: { color: colors.text, fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.4 },
  title: { color: colors.text, fontSize: 20, fontWeight: '700' }, // under the greeting, which is the big one
  hero: { alignItems: 'center', gap: spacing.md, borderRadius: radius.large },
  heroEdit: { position: 'absolute', top: spacing.lg, end: spacing.lg }, // in the corner, so it takes no room from the text
  // The same colors as the card that stands out on Insights
  ask: {
    marginBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.highlightCard,
    borderColor: colors.highlightBorder,
  },
  askTexts: { flex: 1, gap: 2 },
  askTitle: { color: colors.text, fontSize: fontSizes.heading, fontWeight: '700' },
  askText: { color: colors.textMuted, fontSize: fontSizes.small },
  askPlus: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  heroTexts: { alignItems: 'center', gap: spacing.xs },
  heroLabel: { color: colors.text, fontSize: fontSizes.heading, fontWeight: '700', textAlign: 'center' },
  heroGoal: { color: colors.textMuted, fontSize: fontSizes.body, fontWeight: '500', lineHeight: 20, textAlign: 'center' },
  // The same color for more and for less: it's information, not a grade
  heroChange: { color: colors.textMuted, fontSize: fontSizes.body, fontWeight: '500', lineHeight: 20, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 10 },
  week: { gap: spacing.md },
  weekHeader: { gap: 2 },
  weekTitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  section: { color: colors.text, fontSize: fontSizes.lead, fontWeight: '500' },
  weekAvg: { color: colors.textMuted, fontSize: fontSizes.body },
  allHistory: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.cardRaised,
  },
  allHistoryText: { color: colors.primary, fontSize: fontSizes.body, fontWeight: '500' },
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
