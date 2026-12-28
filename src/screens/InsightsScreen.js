import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Text from '../components/AppText';
import Appear from '../components/Appear';
import RegularityCard from '../components/RegularityCard';
import SleepPatterns from '../components/SleepPatterns';
import { useAuth } from '../context/AuthContext';
import { useTabBarLayout } from '../hooks/useTabBarLayout';
import { getNights } from '../services/sleepService';
import { sleepRegularity } from '../utils/regularity';
import { todayString } from '../utils/dates';
import { tagInsights, MIN_NIGHTS } from '../utils/insights';
import { formatDifference } from '../utils/changeText';
import { tagLabel } from '../data/tags';
import { qualityFace } from '../data/quality';
import { t } from '../i18n';
import { colors, fontSizes, spacing, radius } from '../theme';

// One tag with enough nights: how much longer or shorter you were in bed, and the quality on both sides
function InsightCard({ insight }) {
  const { minutesDiff, isSmall } = insight;
  let headline = t('insights.same');
  if (!isSmall) {
    const key = minutesDiff > 0 ? 'insights.longer' : 'insights.shorter';
    headline = t(key, { duration: formatDifference(Math.abs(minutesDiff)) });
  }

  return (
    <View style={styles.card}>
      <Text style={styles.tag}>{tagLabel(insight.tag)}</Text>
      <Text style={styles.headline}>{headline}</Text>
      <Text style={styles.compared}>{t('insights.compared')}</Text>
      <Text style={styles.detail}>
        {t('insights.quality', {
          with: qualityFace(insight.qualityWith),
          without: qualityFace(insight.qualityWithout),
        })}
      </Text>
      <Text style={styles.detail}>
        {t('insights.counts', { with: insight.nightsWith, without: insight.nightsWithout })}
      </Text>
    </View>
  );
}

// One tag that needs more nights: '2 more nights with it · 1 more without it'
function WaitingRow({ item }) {
  const parts = [];
  if (item.needWith > 0) parts.push(t('insights.needWith', { count: item.needWith }));
  if (item.needWithout > 0) parts.push(t('insights.needWithout', { count: item.needWithout }));
  return (
    <View style={styles.waitingRow}>
      <Text style={styles.waitingTag}>{tagLabel(item.tag)}</Text>
      <Text style={styles.waitingText}>{parts.join(' · ')}</Text>
    </View>
  );
}

export default function InsightsScreen() {
  const { user } = useAuth();
  const { space } = useTabBarLayout();
  const [nights, setNights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  async function loadNights() {
    setError(null);
    try {
      setNights(await getNights(user.uid));
    } catch (e) {
      console.log('Insights load error:', e);
      setError(t('insights.loadError'));
    } finally {
      setLoading(false);
    }
  }

  // Reload every time the tab opens, so a night saved in "Log" counts right away
  useFocusEffect(
    useCallback(() => {
      loadNights();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user.uid])
  );

  async function handleRefresh() {
    setRefreshing(true);
    await loadNights();
    setRefreshing(false);
  }

  // Recalculated only when the nights change
  const { ready, waiting } = useMemo(() => tagInsights(nights), [nights]);
  const regularity = useMemo(() => sleepRegularity(nights, todayString()), [nights]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={[styles.screen, { paddingBottom: space }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />}
    >
      <Appear style={styles.header}>
        <Text style={styles.title}>{t('insights.title')}</Text>
        {nights.length > 0 ? (
          <Text style={styles.sub}>{t('insights.subtitle', { count: nights.length })}</Text>
        ) : null}
      </Appear>

      {error ? (
        <Pressable onPress={handleRefresh}>
          <Text style={styles.error}>{error} {t('insights.retry')}</Text>
        </Pressable>
      ) : null}

      {!error ? (
        <Appear index={1}>
          <RegularityCard regularity={regularity} />
        </Appear>
      ) : null}

      {nights.length > 0 ? (
        <>
          <SleepPatterns nights={nights} />
          <Text style={[styles.section, styles.tagsTitle]}>{t('patterns.tagsTitle')}</Text>
        </>
      ) : null}

      {/* No insight yet: explain what it takes to get one */}
      {ready.length === 0 && !error ? (
        <Appear index={2} style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>{t('insights.emptyTitle')}</Text>
          <Text style={styles.emptyText}>{t('insights.emptyText', { count: MIN_NIGHTS })}</Text>
        </Appear>
      ) : null}

      {ready.map((insight, i) => (
        <Appear key={insight.tag} index={i + 2}>
          <InsightCard insight={insight} />
        </Appear>
      ))}

      {ready.length > 0 ? <Text style={styles.note}>{t('insights.note')}</Text> : null}

      {waiting.length > 0 && !error ? (
        <Appear index={ready.length + 1} style={styles.waiting}>
          <Text style={styles.section}>{t('insights.waitingTitle')}</Text>
          {waiting.map((item) => (
            <WaitingRow key={item.tag} item={item} />
          ))}
        </Appear>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  screen: { paddingTop: 80, paddingHorizontal: spacing.xl, gap: spacing.md },
  header: { gap: spacing.md },
  title: { color: colors.text, fontSize: fontSizes.title, fontWeight: '700' },
  sub: { color: colors.textMuted, fontSize: fontSizes.bodyLarge, marginBottom: spacing.sm },
  error: { color: colors.warning, fontSize: fontSizes.body },

  emptyBox: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: radius.card, padding: spacing.lg, gap: spacing.sm },
  emptyTitle: { color: colors.text, fontSize: fontSizes.heading, fontWeight: '700' },
  emptyText: { color: colors.textMuted, fontSize: fontSizes.bodyLarge, lineHeight: 22 },

  card: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: radius.card, padding: spacing.lg, gap: spacing.xs },
  tag: { color: colors.primary, fontSize: fontSizes.body, fontWeight: '500' },
  headline: { color: colors.text, fontSize: fontSizes.value, fontWeight: '500' },
  compared: { color: colors.textMuted, fontSize: fontSizes.small },
  detail: { color: colors.textFaint, fontSize: fontSizes.small, marginTop: spacing.xs },
  note: { color: colors.textFaint, fontSize: fontSizes.caption },

  waiting: { marginTop: spacing.md, gap: spacing.sm },
  section: { color: colors.text, fontSize: fontSizes.heading, fontWeight: '700' },
  tagsTitle: { marginTop: spacing.md },
  waitingRow: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    gap: spacing.xs,
  },
  waitingTag: { color: colors.text, fontSize: fontSizes.bodyLarge, fontWeight: '600' },
  waitingText: { color: colors.textMuted, fontSize: fontSizes.body },
});
