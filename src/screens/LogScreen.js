import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
// ScrollView של gesture-handler: ככה גרירה בשעון "מנצחת" את הגלילה
import { ScrollView } from 'react-native-gesture-handler';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import Text from '../components/AppText';
import SleepClock from '../components/SleepClock';
import QualityPicker from '../components/QualityPicker';
import TagChips from '../components/TagChips';
import DateSwitcher from '../components/DateSwitcher';
import CalendarModal from '../components/CalendarModal';
import { sleepDuration } from '../utils/sleepMath';
import { todayString } from '../utils/dates';
import { getNights, saveNight } from '../services/sleepService';
import { useAuth } from '../context/AuthContext';
import { t } from '../i18n';
import { colors, fontSizes, spacing, radius, TAB_BAR_SPACE } from '../theme';

const DEFAULTS = { bedMin: 23 * 60, wakeMin: 7 * 60, quality: 3, tags: [] };

// { '2026-12-21': night, ... }. If an old duplicate exists, the night saved under its date wins
function indexByDate(nights) {
  const byDate = {};
  for (const night of nights) {
    if (!byDate[night.date] || night.id === night.date) byDate[night.date] = night;
  }
  return byDate;
}

export default function LogScreen() {
  const { user } = useAuth(); // המשתמשת המחוברת
  const today = todayString();
  const [date, setDate] = useState(today); // הלילה שמסתיים בתאריך הזה
  const [bedMin, setBedMin] = useState(DEFAULTS.bedMin);
  const [wakeMin, setWakeMin] = useState(DEFAULTS.wakeMin);
  const [quality, setQuality] = useState(DEFAULTS.quality);
  const [tags, setTags] = useState(DEFAULTS.tags);
  const [nightsByDate, setNightsByDate] = useState({}); // כל הלילות שכבר נרשמו
  const [loading, setLoading] = useState(true);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // הדשבורד יכול לשלוח לכאן תאריך (לחיצה על יום ריק בגרף): /log?date=2026-12-20&at=...
  const params = useLocalSearchParams();
  const [handledRequest, setHandledRequest] = useState(null);

  // ref ולא state: זוכר אם כבר מילאנו את הטופס, בלי לגרום לרינדור נוסף
  const hasLoaded = useRef(false);

  // ערכים נגזרים
  const duration = sleepDuration(bedMin, wakeMin);
  const existing = nightsByDate[date];

  // ממלא את הטופס מלילה שכבר נשמר, או מאפס אותו אם אין לילה בתאריך
  function fillForm(night) {
    const source = night ?? DEFAULTS;
    setBedMin(source.bedMin);
    setWakeMin(source.wakeMin);
    setQuality(source.quality);
    setTags(source.tags);
    setSaved(false);
  }

  // רץ בכל פעם שהטאב נפתח, כדי שלילה שנמחק בהיסטוריה לא יופיע כאן כקיים
  useFocusEffect(
    useCallback(() => {
      let active = true;
      getNights(user.uid)
        .then((nights) => {
          if (!active) return;
          const byDate = indexByDate(nights);
          setNightsByDate(byDate);
          // רק בפעם הראשונה ממלאים את הטופס (עד אז מוצג ספינר, אז התאריך עדיין היום).
          // אחר כך לא דורסים מה שהמשתמשת באמצע לשנות
          if (!hasLoaded.current) {
            hasLoaded.current = true;
            fillForm(byDate[todayString()]);
          }
        })
        .catch((e) => {
          console.log('Load error:', e);
          if (active) setError(t('log.loadError'));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false; // הטאב נסגר לפני שהתשובה הגיעה: מתעלמים ממנה
      };
    }, [user.uid])
  );

  function pickDate(newDate) {
    setDate(newDate);
    fillForm(nightsByDate[newDate]);
    setCalendarOpen(false);
    setError(null);
  }

  function toggleTag(id) {
    setTags((current) =>
      current.includes(id) ? current.filter((t) => t !== id) : [...current, id]
    );
    setSaved(false);
  }

  // השעון משנה את שתי השעות ביחד (למשל כשמזיזים את כל הקשת)
  function changeTimes(bed, wake) {
    setBedMin(bed);
    setWakeMin(wake);
    setSaved(false);
  }

  function changeQuality(level) {
    setQuality(level);
    setSaved(false);
  }

  // async: הפונקציה מחכה לתשובה מהשרת באמצע, בלי לתקוע את המסך
  async function handleSave() {
    setSaving(true);
    setError(null);
    const night = { date, bedMin, wakeMin, durationMin: duration, quality, tags };
    try {
      await saveNight(user.uid, night);
      setNightsByDate((current) => ({ ...current, [date]: { id: date, ...night } }));
      setSaved(true);
    } catch (e) {
      console.log('Save error:', e);
      setError(t('log.saveError'));
    } finally {
      setSaving(false); // רץ תמיד, גם אחרי הצלחה וגם אחרי שגיאה
    }
  }

  // בקשה חדשה מהדשבורד: עוברים לתאריך שלה, אחרי שהלילות נטענו.
  // משנים state תוך כדי רינדור (ולא ב-useEffect), כמו שריאקט ממליצה לשינוי שנובע מ-props
  const request = `${params.date}@${params.at}`;
  const requestedDate = /^\d{4}-\d{2}-\d{2}$/.test(params.date ?? '') && params.date <= today ? params.date : null;
  if (!loading && requestedDate && request !== handledRequest) {
    setHandledRequest(request);
    pickDate(requestedDate);
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Text style={styles.title}>{t('log.title')}</Text>

      <DateSwitcher
        date={date}
        maxDate={today}
        onChange={pickDate}
        onOpenCalendar={() => setCalendarOpen(true)}
      />
      {existing && !saved ? <Text style={styles.note}>{t('log.alreadyLogged')}</Text> : null}

      <SleepClock bedMin={bedMin} wakeMin={wakeMin} onChange={changeTimes} />

      {duration < 6 * 60 ? (
        <Text style={styles.warn}>{t('log.shortWarning')}</Text>
      ) : null}

      <Text style={styles.section}>{t('log.howDidYouSleep')}</Text>
      <QualityPicker value={quality} onChange={changeQuality} />

      <Text style={styles.section}>{t('log.yesterday')}</Text>
      <TagChips selected={tags} onToggle={toggleTag} />

      <Pressable
        style={[styles.save, saving && styles.saveDisabled]}
        onPress={handleSave}
        disabled={saving || saved}
      >
        {saving ? (
          <ActivityIndicator color={colors.onAccent} />
        ) : (
          <Text style={styles.saveText}>{saved ? t('log.saved') : existing ? t('log.update') : t('log.save')}</Text>
        )}
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <CalendarModal
        visible={calendarOpen}
        selected={date}
        maxDate={today}
        loggedDates={new Set(Object.keys(nightsByDate))}
        onSelect={pickDate}
        onClose={() => setCalendarOpen(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  note: { color: colors.textMuted, fontSize: fontSizes.small },
  screen: { paddingTop: 80, paddingHorizontal: spacing.xl, paddingBottom: TAB_BAR_SPACE, gap: spacing.md },
  title: { color: colors.text, fontSize: fontSizes.title, fontWeight: '700', marginBottom: spacing.sm },
  warn: { color: colors.warning, fontSize: fontSizes.body },
  section: { color: colors.text, fontSize: fontSizes.heading, fontWeight: '700', marginTop: spacing.md },
  save: {
    marginTop: spacing.xl,
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  saveDisabled: { opacity: 0.6 },
  saveText: { color: colors.onAccent, fontSize: fontSizes.heading, fontWeight: '500' },
  error: { color: colors.warning, fontSize: fontSizes.body, textAlign: 'center' },
});