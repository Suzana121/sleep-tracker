import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Text from '../components/AppText';
import Appear from '../components/Appear';
import GlassCard from '../components/GlassCard';
import GoodNightsCard from '../components/GoodNightsCard';
import IconCircle from '../components/IconCircle';
import InfoTip from '../components/InfoTip';
import RegularityCard from '../components/RegularityCard';
import TagInsightCard from '../components/TagInsightCard';
import { useAuth } from '../context/AuthContext';
import { useTabBarLayout } from '../hooks/useTabBarLayout';
import { getNights } from '../services/sleepService';
import { sleepRegularity } from '../utils/regularity';
import { todayString } from '../utils/dates';
import { goodNights, tagInsights } from '../utils/insights';
import { t } from '../i18n';
import { colors, fontSizes, spacing } from '../theme';

// The one thing to take from this screen: the tag with the biggest difference in how you wake up
function TopCard({ insights }) {
  const top = insights.find(({ result }) => result !== 'same');
  let icon = 'moon-outline';
  let title = t(insights.length > 0 ? 'insights.nothingTitle' : 'insights.earlyTitle');
  let text = t(insights.length > 0 ? 'insights.nothingText' : 'insights.earlyText');
  if (top) {
    icon = 'sparkles-outline';
    title = t(top.result === 'better' ? 'insights.topBetter' : 'insights.topWorse', {
      after: t(`insights.after.${top.tag}`),
    });
    text = t('insights.top');
  }
  return (
    <GlassCard style={styles.top}>
      <IconCircle icon={icon} color={colors.primary} />
      <View style={styles.topTexts}>
        <Text style={styles.topTitle}>{title}</Text>
        <Text style={styles.topText}>{text}</Text>
      </View>
    </GlassCard>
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
  const insights = useMemo(() => tagInsights(nights), [nights]);
  const good = useMemo(() => goodNights(nights), [nights]);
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

      {error ? null : (
        <>
          <Appear index={1}>
            <TopCard insights={insights} />
          </Appear>
          {nights.length > 0 ? (
            <Appear index={2}>
              <GoodNightsCard result={good} />
            </Appear>
          ) : null}
          {insights.length > 0 ? (
            <Appear index={3} style={styles.sectionRow}>
              <Text style={styles.section}>{t('insights.tagsTitle')}</Text>
              <InfoTip text={t('insights.note')} />
            </Appear>
          ) : null}
          {insights.map((insight, i) => (
            <Appear key={insight.tag} index={i + 4}>
              <TagInsightCard insight={insight} />
            </Appear>
          ))}
          <Appear index={insights.length + 4}>
            <RegularityCard regularity={regularity} />
          </Appear>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  screen: { paddingTop: 80, paddingHorizontal: spacing.xl, gap: spacing.md },
  header: { gap: 2, marginBottom: spacing.xs },
  title: { color: colors.text, fontSize: 24, fontWeight: '700' }, // smaller than on the other tabs
  sub: { color: colors.textMuted, fontSize: fontSizes.small },
  error: { color: colors.warning, fontSize: fontSizes.body },

  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.highlightCard, borderColor: colors.highlightBorder },
  topTexts: { flex: 1, gap: 2 },
  topTitle: { color: colors.text, fontSize: fontSizes.bodyLarge, fontWeight: '500' },
  topText: { color: colors.textMuted, fontSize: fontSizes.small, lineHeight: 19 },

  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xs },
  section: { color: colors.textMuted, fontSize: fontSizes.small },
});
