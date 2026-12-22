import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
// ScrollView של gesture-handler: ככה גרירת ידית בשעון "מנצחת" את הגלילה
import { ScrollView } from 'react-native-gesture-handler';
import { useFocusEffect } from 'expo-router';
import Text from '../components/AppText';
import TimeStepper from '../components/TimeStepper';
import SleepClock, { BED_ICON, WAKE_ICON } from '../components/SleepClock';
import QualityPicker from '../components/QualityPicker';
import TagChips from '../components/TagChips';
import DateSwitcher from '../components/DateSwitcher';
import CalendarModal from '../components/CalendarModal';
import { sleepDuration } from '../utils/sleepMath';
import { todayString } from '../utils/dates';
import { getNights, saveNight } from '../services/sleepService';
import { useAuth } from '../context/AuthContext';
import { t } from '../i18n';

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

  function changeBedTime(minutes) {
    setBedMin(minutes);
    setSaved(false);
  }

  function changeWakeTime(minutes) {
    setWakeMin(minutes);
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

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#b9a8ff" />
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

      <SleepClock
        bedMin={bedMin}
        wakeMin={wakeMin}
        onChangeBed={changeBedTime}
        onChangeWake={changeWakeTime}
      />

      {/* הכפתורים לכיוון עדין: הגרירה מהירה, הכפתורים מדויקים */}
      <View style={styles.row}>
        <TimeStepper label={`${BED_ICON} ${t('log.bedTime')}`} minutes={bedMin} onChange={changeBedTime} />
        <TimeStepper label={`${WAKE_ICON} ${t('log.wakeTime')}`} minutes={wakeMin} onChange={changeWakeTime} />
      </View>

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
          <ActivityIndicator color="#1a0d08" />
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
  note: { color: '#b3aad6', fontSize: 13 },
  screen: { paddingTop: 80, paddingHorizontal: 20, paddingBottom: 40, gap: 12 },
  title: { color: '#efeaff', fontSize: 32, fontWeight: '800', marginBottom: 8 },
  row: { flexDirection: 'row', gap: 12 },
  warn: { color: '#ff7a59', fontSize: 14 },
  section: { color: '#efeaff', fontSize: 17, fontWeight: '700', marginTop: 12 },
  save: {
    marginTop: 20,
    backgroundColor: '#ff7a59',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveDisabled: { opacity: 0.6 },
  saveText: { color: '#1a0d08', fontSize: 17, fontWeight: '800' },
  error: { color: '#ff7a59', fontSize: 14, textAlign: 'center' },
});