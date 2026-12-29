import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from 'react-native';
import Text from '../components/AppText';
import Appear from '../components/Appear';
import Animated from 'react-native-reanimated';
import { enter, leave, reflow } from '../motion';
import { router, useFocusEffect } from 'expo-router';
import QualityBattery from '../components/QualityBattery';
import SleepCard from '../components/SleepCard';
import { deleteNight, getNights } from '../services/sleepService';
import { formatDuration, sleepDuration } from '../utils/sleepMath';
import { formatNightDate } from '../utils/dates';
import { useAuth } from '../context/AuthContext';
import { useTabBarLayout } from '../hooks/useTabBarLayout';
import { t } from '../i18n';
import { colors, fontSizes, spacing } from '../theme';

const FIRST_CARDS = 6; // about one screen

export default function HistoryScreen() {
  const { user } = useAuth();
  const { space } = useTabBarLayout();
  const [nights, setNights] = useState([]);
  const [loading, setLoading] = useState(true); // טעינה ראשונה
  const [refreshing, setRefreshing] = useState(false); // משיכה למטה לרענון
  const [error, setError] = useState(null);

  async function loadNights() {
    setError(null);
    try {
      const data = await getNights(user.uid);
      setNights(data);
    } catch (e) {
      console.log('Load error:', e);
      setError(t('history.loadError'));
    } finally {
      setLoading(false);
    }
  }

  // כמו useEffect, אבל רץ בכל פעם שהטאב נפתח, ולא רק בפעם הראשונה.
  // ככה לילה שנשמר בטאב "רישום" מופיע כאן כשחוזרים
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

  function confirmDelete(night) {
    Alert.alert(t('history.deleteConfirm'), formatNightDate(night.date), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => removeNight(night.id) },
    ]);
  }

  async function removeNight(nightId) {
    try {
      await deleteNight(user.uid, nightId);
      // מעדכנים את הרשימה במקום, בלי לטעון הכל מחדש מהשרת
      setNights((current) => current.filter((n) => n.id !== nightId));
    } catch (e) {
      console.log('Delete error:', e);
      setError(t('history.deleteError'));
    }
  }

  // ערכים נגזרים
  const total = nights.reduce((sum, n) => sum + sleepDuration(n.bedMin, n.wakeMin), 0);
  const average = nights.length > 0 ? Math.round(total / nights.length) : 0;
  const qualityTotal = nights.reduce((sum, n) => sum + n.quality, 0);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <Animated.FlatList
      itemLayoutAnimation={reflow}
      data={nights}
      keyExtractor={(night) => night.id}
      renderItem={({ item, index }) => (
        // Only the first cards come in one by one; the ones you scroll to are just there
        <Animated.View entering={index < FIRST_CARDS ? enter(index + 1) : undefined} exiting={leave}>
          <SleepCard
            night={item}
            onPress={() => router.push({ pathname: '/night/[id]', params: { id: item.id, date: item.date } })}
            onLongPress={() => confirmDelete(item)}
          />
        </Animated.View>
      )}
      contentContainerStyle={[styles.list, { paddingBottom: space }]}
      refreshing={refreshing}
      onRefresh={handleRefresh}
      ListHeaderComponent={
        <Appear style={styles.header}>
          <Text style={styles.title}>{t('history.title')}</Text>
          <Text style={styles.sub}>
            {t('history.summary', {
              count: nights.length,
              average: formatDuration(average),
            })}
          </Text>
          {nights.length > 0 ? (
            <View style={styles.average}>
              <Text style={styles.sub}>{t('history.averageQuality')}</Text>
              <QualityBattery value={qualityTotal / nights.length} />
            </View>
          ) : null}
          <Text style={styles.hint}>{t('history.hint')}</Text>
          {error ? (
            <Pressable onPress={handleRefresh}>
              <Text style={styles.error}>{error} {t('history.retry')}</Text>
            </Pressable>
          ) : null}
        </Appear>
      }
      ListEmptyComponent={
        error ? null : <Text style={styles.empty}>{t('history.empty')}</Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { paddingTop: 80, paddingHorizontal: spacing.xl, gap: spacing.md },
  header: { marginBottom: spacing.sm, gap: spacing.xs },
  title: { color: colors.text, fontSize: fontSizes.title, fontWeight: '700' },
  sub: { color: colors.textMuted, fontSize: fontSizes.bodyLarge },
  average: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  hint: { color: colors.textFaint, fontSize: fontSizes.small },
  error: { color: colors.warning, fontSize: fontSizes.body, marginTop: 6 },
  empty: { color: colors.textMuted, fontSize: fontSizes.bodyLarge, textAlign: 'center', marginTop: 40 },
});