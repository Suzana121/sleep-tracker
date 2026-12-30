import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
// ScrollView של gesture-handler: ככה גרירה בשעון "מנצחת" את הגלילה
import { ScrollView } from 'react-native-gesture-handler';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Text from '../components/AppText';
import Appear from '../components/Appear';
import PressableScale from '../components/PressableScale';
import SleepClock from '../components/SleepClock';
import QualityPicker from '../components/QualityPicker';
import TagChips from '../components/TagChips';
import DateSwitcher from '../components/DateSwitcher';
import CalendarModal from '../components/CalendarModal';
import { sleepDuration } from '../utils/sleepMath';
import { todayString } from '../utils/dates';
import { getNights, saveNight } from '../services/sleepService';
import { healthApp, readSleep } from '../services/healthService';
import { healthNight, searchRange } from '../utils/healthNight';
import { useAuth } from '../context/AuthContext';
import { useTabBarLayout } from '../hooks/useTabBarLayout';
import { useHealth } from '../context/HealthContext';
import { t } from '../i18n';
import { colors, fontSizes, spacing, radius } from '../theme';

const WARN_LINE = 20; // the height of the line for a short night

const DEFAULTS = { bedMin: 23 * 60, wakeMin: 7 * 60, quality: 3, tags: [], stages: null };

// { '2026-12-21': night, ... }. If an old duplicate exists, the night saved under its date wins
function indexByDate(nights) {
  const byDate = {};
  for (const night of nights) {
    if (!byDate[night.date] || night.id === night.date) byDate[night.date] = night;
  }
  return byDate;
}

// Whether two saved copies of a night have the same details
const FIELDS = ['bedMin', 'wakeMin', 'quality', 'tags', 'stages'];
const details = (night) => night && JSON.stringify(FIELDS.map((field) => night[field] ?? null));

// Opened from a link there is no screen under the sheet, so it goes to the dashboard
function closeSheet() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

// The "Log" tab, and with `sheet`, a sheet that opens over the dashboard or a night and closes after saving
export default function LogScreen({ sheet = false }) {
  const { user } = useAuth(); // המשתמשת המחוברת
  const { space } = useTabBarLayout();
  const { fontScale } = useWindowDimensions(); // the text size picked in the phone's settings
  const { connected: healthConnected } = useHealth(); // picked before the dashboard, or in Settings
  const today = todayString();
  const [date, setDate] = useState(today); // הלילה שמסתיים בתאריך הזה
  const [bedMin, setBedMin] = useState(DEFAULTS.bedMin);
  const [wakeMin, setWakeMin] = useState(DEFAULTS.wakeMin);
  const [quality, setQuality] = useState(DEFAULTS.quality);
  const [tags, setTags] = useState(DEFAULTS.tags);
  const [stages, setStages] = useState(DEFAULTS.stages); // measured by a watch, or null
  const [importing, setImporting] = useState(false);
  const [importNote, setImportNote] = useState(null);
  const [timesPicked, setTimesPicked] = useState(false); // she moved the clock, so the health app must not change it
  const [visits, setVisits] = useState(0); // goes up every time the nights load, to look for new sleep again
  // The night on the screen now, for an import that finishes after she moved to another one
  const shownDate = useRef(date);
  useEffect(() => {
    shownDate.current = date;
  }, [date]);
  const [nightsByDate, setNightsByDate] = useState({}); // כל הלילות שכבר נרשמו
  const [loading, setLoading] = useState(true);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false); // then it isn't known which nights are logged

  // החלונית נפתחת על תאריך מסוים: /log-night?date=2026-12-20
  const params = useLocalSearchParams();
  const [handledRequest, setHandledRequest] = useState(null);

  const mounted = useRef(true); // false once this screen is closed
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const known = useRef({}); // the saved nights as this screen last saw them, by date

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
    setStages(source.stages ?? null);
    setImportNote(null);
    setTimesPicked(false);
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
          setLoadFailed(false);
          setVisits((count) => count + 1);
          // Fill the form only if the night on the screen isn't the one this screen knows: on the first load,
          // or when it was saved somewhere else (the tab stays open under the sheet). Otherwise saving here
          // would bring the old details back. By the date on the screen and not by today: after a failed load
          // she may already be on another night. A night that isn't logged keeps what she is changing
          const night = byDate[shownDate.current];
          if (night && details(night) !== details(known.current[shownDate.current])) fillForm(night);
          if (!night) setSaved(false); // deleted in the meantime: it can be saved again
          known.current = byDate;
        })
        .catch((e) => {
          console.log('Load error:', e);
          if (active) setLoadFailed(true);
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
    setStages(null); // measured for the old times, so they don't fit anymore
    setImportNote(null);
    setTimesPicked(true);
    setSaved(false);
  }

  // Fills the clock from the phone's health app by itself, for a night that isn't logged yet.
  // Nothing is saved until she taps "Save". Any change here (another date, moving the clock) cancels it
  const shouldFill = healthConnected && !loading && !loadFailed && !existing && !timesPicked;
  useEffect(() => {
    if (!shouldFill) return;
    let active = true;
    async function fill() {
      setImporting(true);
      try {
        const { from, to } = searchRange(date);
        const found = healthNight(await readSleep(from, to), date);
        if (!active) return;
        if (found) {
          setBedMin(found.bedMin);
          setWakeMin(found.wakeMin);
          setStages(found.stages);
          setSaved(false);
        }
        // Apple doesn't tell the app if reading isn't allowed, so on iPhone the message mentions that too
        const notFound = Platform.OS === 'ios' ? ['health.notFound', 'health.checkAccess'] : ['health.notFound'];
        setImportNote((found ? ['health.found'] : notFound).map((key) => t(key, { app: healthApp })).join(' '));
      } catch (e) {
        console.log('Health import error:', e);
        if (active) setImportNote(t(e.denied ? 'health.denied' : 'health.error', { app: healthApp }));
      } finally {
        if (active) setImporting(false);
      }
    }
    fill();
    return () => {
      active = false;
      setImporting(false);
    };
  }, [shouldFill, date, visits]);

  function changeQuality(next) {
    setQuality(next);
    setSaved(false);
  }

  // async: הפונקציה מחכה לתשובה מהשרת באמצע, בלי לתקוע את המסך
  async function handleSave() {
    setSaving(true);
    setError(null);
    const night = { date, bedMin, wakeMin, durationMin: duration, quality, tags, stages };
    try {
      await saveNight(user.uid, night);
      setNightsByDate((current) => ({ ...current, [date]: { id: date, ...night } }));
      known.current = { ...known.current, [date]: night };
      if (shownDate.current === date) setImportNote(null); // it asks to check and save
      if (shownDate.current === date) setSaved(true); // not if she moved to another night while it was saving
      // If she already closed the sheet while it was saving, closing again would close the screen under it
      if (sheet && mounted.current) closeSheet();
    } catch (e) {
      console.log('Save error:', e);
      setError(t('log.saveError'));
    } finally {
      setSaving(false); // רץ תמיד, גם אחרי הצלחה וגם אחרי שגיאה
    }
  }

  // התאריך שביקשו: עוברים אליו פעם אחת, אחרי שהלילות נטענו.
  // משנים state תוך כדי רינדור (ולא ב-useEffect), כמו שריאקט ממליצה לשינוי שנובע מ-props
  const requestedDate = /^\d{4}-\d{2}-\d{2}$/.test(params.date ?? '') && params.date <= today ? params.date : null;
  if (!loading && requestedDate && requestedDate !== handledRequest) {
    setHandledRequest(requestedDate);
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
    <ScrollView contentContainerStyle={[styles.screen, sheet ? styles.sheet : { paddingBottom: space }]}>
      <Appear style={styles.header}>
        <Text style={styles.title}>{t('log.title')}</Text>
        {sheet ? (
          <PressableScale to={0.9} style={styles.close} onPress={closeSheet} accessibilityRole="button" accessibilityLabel={t('common.cancel')}>
            <Ionicons name="close" size={22} color={colors.text} />
          </PressableScale>
        ) : null}
      </Appear>

      <Appear index={1}>
        <DateSwitcher
          date={date}
          maxDate={today}
          onChange={pickDate}
          onOpenCalendar={() => setCalendarOpen(true)}
        />
      </Appear>

      <Appear index={2}>
        <SleepClock bedMin={bedMin} wakeMin={wakeMin} logged={existing ? true : loadFailed ? null : false} onChange={changeTimes} />
      </Appear>

      {/* The line is always there, so a short night doesn't push the rest of the screen down */}
      <View style={{ minHeight: WARN_LINE * fontScale }}>
        {duration < 6 * 60 ? (
          <Appear>
            <Text style={styles.warn}>{t('log.shortWarning')}</Text>
          </Appear>
        ) : null}
      </View>

      <Appear index={3} style={styles.group}>
        <Text style={styles.section}>{t('log.howDidYouSleep')}</Text>
        <QualityPicker value={quality} onChange={changeQuality} label={t('log.howDidYouSleep')} />
      </Appear>

      <Appear index={4} style={styles.group}>
        <Text style={styles.section}>{t('log.yesterday')}</Text>
        <TagChips selected={tags} onToggle={toggleTag} />
      </Appear>

      <Appear index={5}>
        <PressableScale
          style={[styles.save, saving && styles.saveDisabled]}
          onPress={handleSave}
          disabled={saving || saved || importing}
        >
          {saving ? (
            <ActivityIndicator color={colors.onAccent} />
          ) : (
            <Appear key={saved ? 'saved' : 'save'}>
              <Text style={styles.saveText}>{saved ? t('log.saved') : existing ? t('log.update') : t('log.save')}</Text>
            </Appear>
          )}
        </PressableScale>
      </Appear>

      {/* About the health app. At the bottom and with a room of its own, so moving between nights moves nothing */}
      {healthConnected ? (
        <View style={styles.health}>
          {importing ? (
            <View style={styles.import}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={styles.note}>{t('health.looking', { app: healthApp })}</Text>
            </View>
          ) : null}
          {!importing && importNote ? <Appear key={importNote}><Text style={styles.note}>{importNote}</Text></Appear> : null}
        </View>
      ) : null}

      {error || loadFailed ? <Appear><Text style={styles.error}>{error ?? t('log.loadError')}</Text></Appear> : null}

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
  note: { color: colors.textMuted, fontSize: fontSizes.small, lineHeight: 19, flexShrink: 1, textAlign: 'center' },
  screen: { paddingTop: 80, paddingHorizontal: spacing.xl, gap: spacing.md },
  // On iPhone the sheet starts under the clock and icons; on Android it covers the whole screen
  sheet: { paddingTop: Platform.OS === 'ios' ? spacing.xxl : 60, paddingBottom: 48 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md, marginBottom: spacing.sm },
  title: { color: colors.text, fontSize: fontSizes.title, fontWeight: '700', flexShrink: 1 },
  close: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  warn: { color: colors.warning, fontSize: fontSizes.body, lineHeight: WARN_LINE, textAlign: 'center' },
  health: { minHeight: 57 }, // three lines of text
  group: { gap: spacing.md },
  section: { color: colors.text, fontSize: fontSizes.heading, fontWeight: '700', marginTop: spacing.md },
  import: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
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