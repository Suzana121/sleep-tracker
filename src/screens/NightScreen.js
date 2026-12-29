import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Text from '../components/AppText';
import Appear from '../components/Appear';
import GlassCard from '../components/GlassCard';
import PressableScale from '../components/PressableScale';
import ScreenHeader from '../components/ScreenHeader';
import SleepRing from '../components/SleepRing';
import QualityBattery from '../components/QualityBattery';
import SleepStages from '../components/SleepStages';
import StatTile from '../components/StatTile';
import { useAuth } from '../context/AuthContext';
import { useGoal } from '../context/GoalContext';
import { deleteNight, getNights } from '../services/sleepService';
import { qualityLabel } from '../data/quality';
import { tagLabel } from '../data/tags';
import { changeText } from '../utils/changeText';
import { addDays, dayOfWeek } from '../utils/dateMath';
import { formatNightDate } from '../utils/dates';
import { formatGoal, goalPercent } from '../utils/goal';
import { formatDuration, formatTime } from '../utils/sleepMath';
import { nightDetails } from '../utils/stats';
import { t } from '../i18n';
import { colors, fontSizes, radius, spacing } from '../theme';

// 25 -> '0:25 later than usual'. `more` and `less` are translation keys
function usualText(minutes, more, less) {
  if (minutes === 0) return t('night.asUsual');
  return t(minutes > 0 ? more : less, { duration: formatDuration(Math.abs(minutes)) });
}

function CompareRow({ label, text }) {
  return (
    <View style={styles.compareRow}>
      <Text style={styles.compareLabel}>{label}</Text>
      <Text style={styles.compareText}>{text}</Text>
    </View>
  );
}

// Everything about one night. Opens from a card in the history: /night/2026-12-21
export default function NightScreen() {
  const params = useLocalSearchParams();
  const { user } = useAuth();
  const { goal } = useGoal();
  const [nights, setNights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);

  // All the nights and not just this one, because it's compared to the others
  const loadNights = useCallback(async () => {
    setError(null);
    try {
      setNights(await getNights(user.uid));
    } catch (e) {
      console.log('Night load error:', e);
      setError(t('history.loadError'));
    } finally {
      setLoading(false);
    }
  }, [user.uid]);

  useFocusEffect(
    useCallback(() => {
      loadNights();
    }, [loadNights])
  );

  // Editing an old night with a random id saves it again under its date, so then it's found by the date
  const id = nights.some((n) => n.id === params.id) ? params.id : (params.date ?? params.id);
  const details = useMemo(() => nightDetails(nights, id), [nights, id]);

  // Opens over this screen, and saving comes back here
  function editNight() {
    router.push({ pathname: '/log-night', params: { date: details.night.date } });
  }

  function confirmDelete() {
    Alert.alert(t('history.deleteConfirm'), formatNightDate(details.night.date), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: removeNight },
    ]);
  }

  async function removeNight() {
    setDeleting(true);
    setError(null);
    try {
      await deleteNight(user.uid, id);
      router.dismissTo('/history'); // the list loads again when it opens
    } catch (e) {
      console.log('Delete error:', e);
      setError(t('history.deleteError'));
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // The nights didn't load, or this one was deleted in the meantime
  if (!details) {
    return (
      <View style={styles.screen}>
        <ScreenHeader title={t('night.title')} />
        <Text style={styles.message}>{error ?? t('night.notFound')}</Text>
        {error ? (
          <PressableScale style={styles.action} onPress={loadNights} accessibilityRole="button">
            <Text style={styles.actionText}>{t('dashboard.retry')}</Text>
          </PressableScale>
        ) : null}
      </View>
    );
  }

  const { night, minutes, changeMinutes, usual } = details;

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <ScreenHeader title={formatNightDate(night.date)} />
      <Text style={styles.between}>
        {t('log.nightBetween', {
          from: t('daysFrom')[dayOfWeek(addDays(night.date, -1))],
          to: t('daysTo')[dayOfWeek(night.date)],
        })}
      </Text>

      <Appear index={1}>
        <GlassCard style={styles.hero}>
          <SleepRing minutes={minutes} />
          <View style={styles.heroSide}>
            <View style={styles.rating}>
              <QualityBattery value={night.quality} />
              <Text style={styles.quality}>{qualityLabel(night.quality)}</Text>
            </View>
            <Text style={styles.goal}>{t('dashboard.ofGoal', { percent: goalPercent(minutes, goal), goal: formatGoal(goal) })}</Text>
            {changeMinutes !== null ? (
              <Text style={styles.change}>
                {changeText(changeMinutes)}
              </Text>
            ) : null}
          </View>
        </GlassCard>
      </Appear>

      <Appear index={2} style={styles.row}>
        <StatTile label={t('dashboard.bedTime')} value={formatTime(night.bedMin)} />
        <StatTile label={t('dashboard.wakeTime')} value={formatTime(night.wakeMin)} />
        {/* Only a watch or a phone knows this one */}
        {night.stages ? <StatTile label={t('night.awake')} value={formatDuration(night.stages.awake ?? 0)} /> : null}
      </Appear>

      {/* Only for a night that was measured: stages can't be known from its length */}
      {night.stages ? (
        <Appear index={3}>
          <SleepStages stages={night.stages} />
        </Appear>
      ) : null}

      {usual ? (
        <Appear index={4}>
          <GlassCard style={styles.card}>
            <Text style={styles.section}>{t('night.compareTitle')}</Text>
            <CompareRow
              label={t('dashboard.timeInBed')}
              text={usualText(usual.minutesDiff, 'night.longer', 'night.shorter')}
            />
            <CompareRow label={t('dashboard.bedTime')} text={usualText(usual.bedDiff, 'night.later', 'night.earlier')} />
          </GlassCard>
        </Appear>
      ) : null}

      <Appear index={5}>
        <GlassCard style={styles.card}>
          <Text style={styles.section}>{t('night.dayBefore')}</Text>
          {night.tags?.length > 0 ? (
            <View style={styles.tags}>
              {night.tags.map((tag) => (
                <Text key={tag} style={styles.tag}>{tagLabel(tag)}</Text>
              ))}
            </View>
          ) : (
            <Text style={styles.goal}>{t('night.noTags')}</Text>
          )}
        </GlassCard>
      </Appear>

      <Appear index={6} style={styles.row}>
        <PressableScale style={styles.action} onPress={editNight} disabled={deleting} accessibilityRole="button" accessibilityLabel={t('night.edit')}>
          <Ionicons name="create-outline" size={18} color={colors.primary} />
          <Text style={styles.actionText}>{t('night.edit')}</Text>
        </PressableScale>
        <PressableScale style={styles.action} onPress={confirmDelete} disabled={deleting} accessibilityRole="button" accessibilityLabel={t('common.delete')}>
          {deleting ? (
            <ActivityIndicator color={colors.warning} />
          ) : (
            <Ionicons name="trash-outline" size={18} color={colors.warning} />
          )}
          <Text style={[styles.actionText, styles.delete]}>{t('common.delete')}</Text>
        </PressableScale>
      </Appear>

      {error ? <Appear><Text style={styles.error}>{error}</Text></Appear> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  screen: { paddingTop: 72, paddingHorizontal: spacing.xl, paddingBottom: 60, gap: spacing.md },
  between: { color: colors.textMuted, fontSize: fontSizes.bodyLarge },
  message: { color: colors.textMuted, fontSize: fontSizes.bodyLarge, textAlign: 'center', marginTop: 40 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, borderRadius: radius.large },
  heroSide: { flex: 1, gap: 6 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  quality: { color: colors.text, fontSize: fontSizes.lead, fontWeight: '500', flexShrink: 1 }, // wraps on a narrow phone
  goal: { color: colors.textMuted, fontSize: fontSizes.small, lineHeight: 18 },
  change: { color: colors.textMuted, fontSize: fontSizes.small, fontWeight: '500', lineHeight: 18 },
  row: { flexDirection: 'row', gap: 10 },
  card: { gap: spacing.md },
  section: { color: colors.text, fontSize: fontSizes.lead, fontWeight: '500' },
  compareRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  compareLabel: { color: colors.textMuted, fontSize: fontSizes.body },
  compareText: { color: colors.text, fontSize: fontSizes.body, fontWeight: '500', flexShrink: 1 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    color: colors.onPrimary,
    backgroundColor: colors.primary,
    fontSize: fontSizes.small,
    fontWeight: '700',
    paddingVertical: spacing.xs,
    paddingHorizontal: 10,
    borderRadius: 12,
    overflow: 'hidden',
  },
  action: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 48,
    maxHeight: 48,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  actionText: { color: colors.primary, fontSize: fontSizes.bodyLarge, fontWeight: '500' },
  delete: { color: colors.warning },
  error: { color: colors.warning, fontSize: fontSizes.body, textAlign: 'center' },
});
