import React, { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

const supabase =
  SUPABASE_URL && SUPABASE_ANON_KEY
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

const TABS = {
  HOME: 'home',
  ADS: 'ads',
  OFFER: 'offer',
  REQUEST: 'request',
  ADMIN: 'admin',
};

const MY_OFFERS_STORAGE_KEY = 'tawseelat_my_offers_v1';
const MY_REQUESTS_STORAGE_KEY = 'tawseelat_my_requests_v1';

// ===== إعدادات اختيارية: ضع الروابط هنا (اتركها فارغة لإخفاء الزر) =====
const COMMUNITY_URL = ''; // رابط قناة واتساب أو تلجرام للمستجدات
const SUPPORT_WHATSAPP = ''; // رقم واتساب الدعم، مثل 0912345678
const SHARE_URL = typeof window !== 'undefined' ? `${window.location.origin}/?v=3` : '';

const FAQ_ITEMS = [
  {
    q: 'كيف أجد ترحيلاً أو توصيلة؟',
    a: 'ادخل صفحة «الإعلانات»، وابحث بمنطقة الانطلاق والوجهة، ثم اضغط «احجز مقعد» لتفتح محادثة واتساب جاهزة مع السائق.',
  },
  {
    q: 'كيف أنشر مشواري إذا كانت لدي عربة؟',
    a: 'من تبويب «أعرض» املأ الخانات واضغط «نشر». بعد النشر يظهر لك رمز الإدارة، احتفظ به.',
  },
  {
    q: 'ما الفرق بين التوصيلة والترحيل المنتظم؟',
    a: 'التوصيلة لمشوار واحد في وقت محدد، ويختفي إعلانها تلقائياً بعد الموعد. الترحيل المنتظم لمن يتحرك بنفس المسار يومياً أو في أيام الدراسة، ويبقى ظاهراً أسبوعاً أو أسبوعين أو شهراً، ويمكنك إضافة وقت للعودة.',
  },
  {
    q: 'هل أحتاج إلى حساب؟',
    a: 'لا. إعلاناتك تُحفظ على جهازك في «إعلاناتي» لتعدّلها أو تحذفها بسهولة.',
  },
  {
    q: 'غيّرت هاتفي أو مسحت بيانات المتصفح، كيف أدير إعلاني؟',
    a: 'ادخل «الإعلانات» ثم «إعلاناتي»، وأضف إعلانك باستخدام رمز الإدارة الذي ظهر لك عند النشر.',
  },
  {
    q: 'ضاع رمز الإدارة، ماذا أفعل؟',
    a: 'لا يمكن استرجاعه. سيختفي إعلانك تلقائياً عند انتهاء مدته، ويمكنك نشر إعلان جديد.',
  },
  {
    q: 'كم يبقى الإعلان ظاهراً؟',
    a: 'التوصيلة: عدد الساعات التي تحددها بعد وقت التحرك (من 1 إلى 24 ساعة). الترحيل المنتظم: 7 أو 14 أو 30 يوماً.',
  },
  {
    q: 'كيف يتم الدفع وتحديد السعر؟',
    a: 'السائق يحدد سعر المقعد (اختياري)، والاتفاق النهائي بينك وبينه. لا يوجد دفع داخل الموقع.',
  },
  {
    q: 'كيف أبلغ عن إعلان مشبوه أو مسيء؟',
    a: 'اضغط زر «إبلاغ» في بطاقة الإعلان وسنراجعه.',
  },
  {
    q: 'هل الموقع تابع للجامعة؟',
    a: 'لا. هو منصة طلابية مستقلة.',
  },
];

function LabelWithTip({ children, required = false, tip }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="tc-label-wrap">
      <div className="tc-label-head">
        <label className="tc-label" style={{ marginBottom: 0 }}>
          {children} {required && <span className="tc-req">*</span>}
        </label>
        {tip && (
          <button
            type="button"
            aria-label="شرح الحقل"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            style={{
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              border: '1px solid #9bb7b4',
              background: open ? '#0b555c' : '#ffffff',
              color: open ? '#ffffff' : '#0b555c',
              fontSize: '0.75rem',
              fontWeight: 800,
              lineHeight: 1,
              cursor: 'pointer',
              padding: 0,
              flexShrink: 0,
            }}
          >
            i
          </button>
        )}
      </div>
      {tip && open && (
        <div
          style={{
            marginTop: '6px',
            padding: '8px 10px',
            background: '#eef7f6',
            border: '1px solid #cfe3dd',
            borderRadius: '10px',
            fontSize: '0.82rem',
            fontWeight: 500,
            color: '#35595c',
            lineHeight: 1.7,
          }}
        >
          {tip}
        </div>
      )}
    </div>
  );
}

const AREA_GROUPS = [
  {
    label: 'نقاط الجامعة',
    areas: [
      'مجمع الوسط (السنتر) - البوابة الرئيسية',
      'مجمع الوسط - كلية الهندسة',
      'مجمع الوسط - شارع الجامعة',
      'مجمع شمبات (الزراعة / البيطرة)',
      'مجمع الطب والعلوم الصحية (القصر)',
      'كلية التربية - أم درمان',
    ],
  },
  {
    label: 'الخرطوم',
    areas: [
      'الخرطوم - السوق العربي',
      'الخرطوم - الرياض',
      'الخرطوم - العمارات',
      'الخرطوم - الصحافة',
      'الخرطوم - جبرة',
      'الخرطوم - الكلاكلة',
      'الخرطوم - شرق النيل',
      'الخرطوم - الأزهري',
      'الخرطوم - الطائف',
      'الخرطوم - أركويت',
      'الخرطوم - بري',
      'الخرطوم - السجانة',
    ],
  },
  {
    label: 'أم درمان',
    areas: [
      'أم درمان - السوق الشعبي',
      'أم درمان - الثورة',
      'أم درمان - الموردة',
      'أم درمان - المهندسين',
      'أم درمان - المنارة',
      'أم درمان - الجرافة',
      'أم درمان - الشهداء',
      'أم درمان - الملازمين',
      'أم درمان - الفتيحاب',
      'أم درمان - الدوحة',
      'أم درمان - العرضة',
    ],
  },
  {
    label: 'بحري',
    areas: [
      'بحري - المؤسسة',
      'بحري - الحلفايا / كافوري',
      'بحري - شمبات',
      'بحري - الكدرو',
      'بحري - الدروشاب',
      'بحري - السامراب',
      'بحري - دردوق',
      'بحري - الشعبية',
      'بحري - الصافية',
      'بحري - الأملاك',
    ],
  },
];

const POPULAR_AREAS = AREA_GROUPS.flatMap((g) => g.areas);

// فصل اسم المنطقة المختارة عن تفاصيل المكان: "الأزهري (مربع 1 جوار الرازي)"
function splitAreaValue(value) {
  const v = (value || '').trim();
  if (!v) return { name: '', detail: '' };
  if (POPULAR_AREAS.includes(v)) return { name: v, detail: '' };
  const sorted = [...POPULAR_AREAS].sort((a, b) => b.length - a.length);
  for (const p of sorted) {
    if (v.startsWith(p + ' (') && v.endsWith(')')) {
      return { name: p, detail: v.slice(p.length + 2, -1) };
    }
  }
  return { name: '', detail: '' };
}

// توحيد الكتابة العربية للبحث (الازهري = الأزهري، ة = ه، ى = ي)
function normalizeArabic(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

// مطابقة المسار؛ في الترحيل المنتظم (ذهاب وعودة) لا يهم الاتجاه
function routeMatches({ start, dest, stops }, startQ, destQ, anyDirection) {
  const s = normalizeArabic(start);
  const d = normalizeArabic(dest);
  const st = normalizeArabic(Array.isArray(stops) ? stops.join(' ') : '');
  const q1 = normalizeArabic(startQ);
  const q2 = normalizeArabic(destQ);
  const inStart = (q) => !q || s.includes(q) || st.includes(q);
  const inDest = (q) => !q || d.includes(q) || st.includes(q);
  if (inStart(q1) && inDest(q2)) return true;
  return Boolean(anyDirection) && inDest(q1) && inStart(q2);
}

function formatReturnTime(hhmm) {
  const m = /^(\d{2}):(\d{2})$/.exec(hhmm || '');
  if (!m) return '';
  return new Date(2000, 0, 1, Number(m[1]), Number(m[2])).toLocaleTimeString('ar', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

const WEEKDAYS = [
  { key: 'sun', label: 'الأحد' },
  { key: 'mon', label: 'الاثنين' },
  { key: 'tue', label: 'الثلاثاء' },
  { key: 'wed', label: 'الأربعاء' },
  { key: 'thu', label: 'الخميس' },
  { key: 'fri', label: 'الجمعة' },
  { key: 'sat', label: 'السبت' },
];

const RECURRENCE_CHOICES = [
  { value: 'once', label: 'توصيلة (مرة واحدة)' },
  { value: 'daily', label: 'ترحيل منتظم (يومياً)' },
  { value: 'weekdays', label: 'ترحيل منتظم (أيام محددة)' },
];

const OFFER_PUBLIC_COLUMNS = [
  'id',
  'driver_name',
  'whatsapp_number',
  'phone_number',
  'vehicle_type',
  'start_area',
  'destination_area',
  'intermediate_stops',
  'departure_time',
  'recurrence_type',
  'recurrence_days',
  'recurrence_group_id',
  'total_seats',
  'available_seats',
  'price_per_seat',
  'status',
  'expires_at',
  'created_at',
  'updated_at',
  'return_time',
  'notes',
].join(', ');

const REQUEST_PUBLIC_COLUMNS = [
  'id',
  'passenger_name',
  'whatsapp_number',
  'phone_number',
  'start_area',
  'destination_area',
  'preferred_time',
  'recurrence_type',
  'recurrence_days',
  'seats_needed',
  'notes',
  'status',
  'expires_at',
  'created_at',
].join(', ');

const APP_CSS = `
:root {
  --bg: #f3f6f6;
  --surface: #ffffff;
  --surface-soft: #f8fbfb;
  --primary: #0b555c;
  --primary-dark: #073e44;
  --primary-light: #e6f3f2;
  --accent: #d9822b;
  --accent-soft: #fef5e7;
  --text: #0f2629;
  --text-muted: #526b6e;
  --border: #dce7e6;
  --border-strong: #bdd1cf;
  --green: #15803d;
  --green-soft: #e6f7ed;
  --red: #b42318;
  --red-soft: #fef0f0;
  --violet: #5b21b6;
  --violet-soft: #f1ecfe;
  --sky: #0369a1;
  --sky-soft: #e6f4fc;
  --shadow-sm: 0 2px 8px rgba(11, 56, 62, 0.05);
  --shadow-md: 0 8px 24px rgba(11, 56, 62, 0.08);
  --radius-lg: 18px;
  --radius-md: 13px;
  --radius-sm: 10px;
}

* {
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}

body {
  margin: 0;
  background-color: var(--bg);
  color: var(--text);
  font-family: 'Cairo', system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
  direction: rtl;
}

.tc-app {
  min-height: 100vh;
  padding-bottom: 92px;
}

/* Header */
.tc-header {
  position: sticky;
  top: 0;
  z-index: 30;
  background: linear-gradient(135deg, #083f45 0%, #0d5c63 55%, #13736b 100%);
  color: #ffffff;
  box-shadow: 0 4px 18px rgba(8, 63, 69, 0.22);
}

.tc-header-inner {
  max-width: 920px;
  margin: 0 auto;
  padding: 13px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.tc-brand {
  display: flex;
  align-items: center;
  gap: 11px;
  cursor: pointer;
  user-select: none;
}

.tc-logo-box {
  width: 42px;
  height: 42px;
  border-radius: 13px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  backdrop-filter: blur(6px);
}

.tc-brand-title {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.01em;
}

.tc-brand-sub {
  margin: 2px 0 0;
  font-size: 0.76rem;
  color: #cbece8;
  font-weight: 600;
}

.tc-desktop-nav {
  display: none;
  align-items: center;
  gap: 6px;
}

.tc-nav-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 13px;
  border-radius: 11px;
  border: 1px solid transparent;
  background: rgba(255, 255, 255, 0.1);
  color: #eef9f8;
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.18s ease;
  white-space: nowrap;
}

.tc-nav-pill:hover {
  background: rgba(255, 255, 255, 0.2);
}

.tc-nav-pill.active {
  background: #ffffff;
  color: var(--primary-dark);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.12);
}

.tc-live-dot-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 11px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.28);
  font-family: inherit;
  font-size: 0.76rem;
  font-weight: 700;
  color: #e6fffb;
  cursor: pointer;
  transition: background 0.16s ease, transform 0.12s ease;
  white-space: nowrap;
}

.tc-live-dot-badge:hover {
  background: rgba(255, 255, 255, 0.26);
}

.tc-live-dot-badge:active {
  transform: scale(0.96);
}

.tc-pulse-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #4ade80;
  box-shadow: 0 0 0 3px rgba(74, 222, 128, 0.28);
}

/* Mobile Bottom Nav */
.tc-bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 40;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(12px);
  border-top: 1px solid var(--border);
  box-shadow: 0 -4px 20px rgba(11, 56, 62, 0.08);
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  padding: 6px 6px calc(6px + env(safe-area-inset-bottom, 0px));
}

.tc-bottom-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 6px 4px;
  border: none;
  background: transparent;
  color: var(--text-muted);
  font-family: inherit;
  font-size: 0.7rem;
  font-weight: 700;
  cursor: pointer;
  border-radius: 10px;
  position: relative;
  transition: color 0.15s ease, background 0.15s ease;
}

.tc-bottom-btn.active {
  color: var(--primary);
  background: var(--primary-light);
}

.tc-bottom-count {
  position: absolute;
  top: 2px;
  left: 16%;
  min-width: 17px;
  height: 17px;
  padding: 0 4px;
  border-radius: 999px;
  background: var(--accent);
  color: #ffffff;
  font-size: 0.65rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Container & Cards */
.tc-main {
  max-width: 920px;
  margin: 18px auto 0;
  padding: 0 14px;
  animation: tcFadeIn 0.22s ease;
}

@keyframes tcFadeIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

.tc-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 20px 18px;
  box-shadow: var(--shadow-sm);
  margin-bottom: 16px;
}

/* Hero with University of Khartoum Background Image (/uofk-bg.jpg) */
.tc-hero {
  position: relative;
  overflow: hidden;
  border-radius: 22px;
  padding: 26px 20px;
  margin-bottom: 18px;
  background-color: #09464d;
  background-image:
    linear-gradient(135deg, rgba(7, 56, 62, 0.80) 0%, rgba(13, 92, 99, 0.72) 55%, rgba(20, 122, 110, 0.78) 100%),
    url('/uofk-bg.jpg');
  background-size: cover;
  background-position: center;
  color: #ffffff;
  box-shadow: 0 12px 28px rgba(11, 79, 86, 0.22);
}

.tc-hero::before {
  content: '';
  position: absolute;
  top: -40px;
  left: -40px;
  width: 190px;
  height: 190px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0) 70%);
  pointer-events: none;
}

.tc-hero-kicker {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 11px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.24);
  font-size: 0.78rem;
  font-weight: 700;
  color: #e9fffc;
  margin-bottom: 10px;
}

.tc-hero-title {
  margin: 0 0 8px;
  font-size: 1.45rem;
  font-weight: 800;
  line-height: 1.35;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.22);
}

.tc-hero-desc {
  margin: 0 0 16px;
  font-size: 0.92rem;
  color: #e2f7f4;
  line-height: 1.7;
  max-width: 630px;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.18);
}

.tc-stats-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
}

.tc-stat-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 13px;
  border-radius: 12px;
  background: rgba(7, 45, 50, 0.52);
  border: 1px solid rgba(255, 255, 255, 0.34);
  backdrop-filter: blur(6px);
  font-family: inherit;
  font-size: 0.83rem;
  font-weight: 700;
  color: #ffffff;
  cursor: pointer;
  transition: background 0.16s ease, transform 0.12s ease, border-color 0.16s ease;
}

.tc-stat-chip:hover {
  background: rgba(255, 255, 255, 0.22);
  border-color: #ffffff;
}

.tc-stat-chip:active {
  transform: scale(0.97);
}

/* Home Action Cards */
.tc-actions-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
  margin-bottom: 16px;
}

.tc-action-tile {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 18px 16px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  text-align: right;
  font-family: inherit;
  cursor: pointer;
  box-shadow: var(--shadow-sm);
  transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease;
}

.tc-action-tile:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
  border-color: var(--primary);
}

.tc-action-tile.primary {
  background: linear-gradient(135deg, #f0faf8 0%, #ffffff 100%);
  border-color: #b7dcd8;
}

.tc-tile-icon {
  width: 50px;
  height: 50px;
  border-radius: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.tc-tile-body {
  flex: 1;
  min-width: 0;
}

.tc-tile-title {
  display: block;
  font-size: 1.03rem;
  font-weight: 800;
  color: var(--text);
  margin-bottom: 3px;
}

.tc-tile-sub {
  display: block;
  font-size: 0.84rem;
  color: var(--text-muted);
  line-height: 1.5;
}

.tc-tile-arrow {
  color: var(--primary);
  opacity: 0.7;
  flex-shrink: 0;
}

/* Comparison info cards */
.tc-info-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

.tc-info-mini {
  background: var(--surface-soft);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 14px;
  display: flex;
  gap: 11px;
  align-items: flex-start;
}

/* Headings & Text */
.tc-h2 {
  margin: 0 0 6px;
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--primary-dark);
  display: flex;
  align-items: center;
  gap: 8px;
}

.tc-h3 {
  margin: 0 0 8px;
  font-size: 0.98rem;
  font-weight: 800;
  color: var(--primary-dark);
}

.tc-muted {
  margin: 0 0 14px;
  font-size: 0.88rem;
  color: var(--text-muted);
  line-height: 1.65;
}

/* Forms & Inputs */
.tc-form-section {
  padding: 15px;
  border-radius: var(--radius-md);
  background: var(--surface-soft);
  border: 1px solid var(--border);
  margin-bottom: 14px;
}

.tc-form-section-title {
  font-size: 0.86rem;
  font-weight: 800;
  color: var(--primary);
  margin: 0 0 12px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.tc-grid-2 {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

.tc-field {
  margin-bottom: 12px;
}

.tc-field:last-child {
  margin-bottom: 0;
}

.tc-label-wrap {
  margin-bottom: 6px;
}

.tc-label-head {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.tc-label {
  display: block;
  margin-bottom: 6px;
  font-size: 0.86rem;
  font-weight: 700;
  color: #193b3f;
}

.tc-req {
  color: var(--red);
}

.tc-input {
  width: 100%;
  padding: 11px 13px;
  border-radius: 11px;
  border: 1.5px solid #cbdcdc;
  background: #ffffff;
  color: var(--text);
  font-family: inherit;
  font-size: 0.94rem;
  font-weight: 600;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.tc-input:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3.5px rgba(11, 85, 92, 0.13);
}

.tc-input-ltr {
  direction: ltr;
  text-align: left;
}

/* Segmented Controls & Chips */
.tc-segmented-4 {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
  padding: 5px;
  background: #e7f0ef;
  border-radius: 14px;
  margin-bottom: 16px;
}

.tc-seg-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 10px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: var(--text-muted);
  font-family: inherit;
  font-size: 0.86rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.18s ease;
  white-space: nowrap;
}

.tc-seg-btn.active {
  background: #ffffff;
  color: var(--primary-dark);
  box-shadow: 0 2px 8px rgba(11, 56, 62, 0.1);
}

.tc-seg-btn.mine-highlight {
  color: #9a5308;
}

.tc-seg-btn.mine-highlight.active {
  background: #ffffff;
  color: var(--primary);
}

.tc-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.tc-chip {
  padding: 8px 13px;
  border-radius: 999px;
  border: 1.5px solid #c5dad8;
  background: #ffffff;
  color: #1f4448;
  font-family: inherit;
  font-size: 0.83rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.tc-chip:hover {
  border-color: var(--primary);
}

.tc-chip.active {
  background: var(--primary);
  border-color: var(--primary);
  color: #ffffff;
  box-shadow: 0 3px 10px rgba(11, 85, 92, 0.22);
}

/* Buttons */
.tc-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 10px 15px;
  border-radius: 11px;
  border: 1px solid transparent;
  font-family: inherit;
  font-size: 0.88rem;
  font-weight: 700;
  cursor: pointer;
  text-decoration: none;
  transition: transform 0.12s ease, opacity 0.15s ease, background 0.15s ease;
}

.tc-btn:active {
  transform: scale(0.98);
}

.tc-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
  transform: none;
}

.tc-btn-primary {
  width: 100%;
  padding: 13px 18px;
  background: linear-gradient(135deg, #0b555c 0%, #12706b 100%);
  color: #ffffff;
  font-size: 0.96rem;
  box-shadow: 0 5px 14px rgba(11, 85, 92, 0.22);
}

.tc-btn-primary:hover:not(:disabled) {
  opacity: 0.95;
}

.tc-btn-soft {
  background: var(--primary-light);
  color: var(--primary-dark);
  border-color: #c3e1df;
}

.tc-btn-soft:hover:not(:disabled) {
  background: #d8ecea;
}

.tc-btn-wa {
  background: #16a34a;
  color: #ffffff;
  box-shadow: 0 3px 10px rgba(22, 163, 74, 0.22);
}

.tc-btn-wa:hover {
  background: #15803d;
}

.tc-btn-call {
  background: #0d5c63;
  color: #ffffff;
}

.tc-btn-call:hover {
  background: #09444a;
}

.tc-btn-warn {
  background: var(--accent-soft);
  color: #9a5308;
  border-color: #f3d2a4;
}

.tc-btn-danger {
  background: var(--red-soft);
  color: var(--red);
  border-color: #f4c2c2;
}

.tc-btn-ghost {
  background: #ffffff;
  color: var(--text-muted);
  border-color: var(--border-strong);
}

.tc-btn-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

/* Listing Cards */
.tc-listing {
  background: #ffffff;
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 16px;
  margin-bottom: 13px;
  box-shadow: var(--shadow-sm);
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.tc-listing:hover {
  border-color: #b7d5d2;
  box-shadow: var(--shadow-md);
}

.tc-listing-own {
  border: 1.5px solid #0d5c63;
  background: linear-gradient(180deg, #f5fbfb 0%, #ffffff 42%);
}

.tc-listing-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.tc-price-tag {
  font-size: 0.92rem;
  font-weight: 800;
  color: var(--primary-dark);
  background: var(--accent-soft);
  border: 1px solid #f5d8aa;
  padding: 4px 10px;
  border-radius: 10px;
}

.tc-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 700;
}

.tc-badge-own { background: #0b555c; color: #ffffff; }
.tc-badge-once { background: var(--sky-soft); color: var(--sky); }
.tc-badge-rec { background: var(--violet-soft); color: var(--violet); }
.tc-badge-ok { background: var(--green-soft); color: var(--green); }
.tc-badge-full { background: var(--red-soft); color: var(--red); }
.tc-badge-warn { background: var(--accent-soft); color: #9a5308; }
.tc-badge-neutral { background: #edf2f2; color: #385154; }

/* Route Timeline */
.tc-route-box {
  background: var(--surface-soft);
  border: 1px solid #e4efef;
  border-radius: 13px;
  padding: 12px 14px;
  margin-bottom: 12px;
}

.tc-route-point {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.96rem;
  font-weight: 800;
  color: var(--text);
}

.tc-dot-start {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--primary);
  box-shadow: 0 0 0 3px rgba(11, 85, 92, 0.18);
  flex-shrink: 0;
}

.tc-dot-end {
  width: 11px;
  height: 11px;
  border-radius: 3px;
  background: var(--accent);
  box-shadow: 0 0 0 3px rgba(217, 130, 43, 0.2);
  flex-shrink: 0;
}

.tc-route-line {
  width: 2px;
  min-height: 16px;
  margin: 3px 4.5px;
  border-right: 2px dashed #9cc0bc;
}

.tc-stops-wrap {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  margin: 6px 20px 6px 0;
}

.tc-stop-pill {
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--text-muted);
  background: #ffffff;
  border: 1px solid #d7e5e4;
  padding: 2px 8px;
  border-radius: 999px;
}

.tc-meta-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  font-size: 0.86rem;
  color: #2f4e52;
  margin-bottom: 12px;
}

.tc-meta-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.tc-notes-box {
  background: #fcfdfd;
  border-right: 3px solid var(--primary);
  padding: 8px 11px;
  border-radius: 8px;
  font-size: 0.85rem;
  color: var(--text-muted);
  margin-bottom: 12px;
}

.tc-listing-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 11px;
  border-top: 1px solid #ebf2f2;
}

/* Alerts & Code box */
.tc-alert {
  padding: 13px 15px;
  border-radius: 13px;
  font-size: 0.89rem;
  line-height: 1.65;
  margin-bottom: 14px;
}

.tc-alert-ok {
  background: var(--green-soft);
  border: 1px solid #96e0b3;
  color: #11532b;
}

.tc-alert-err {
  background: var(--red-soft);
  border: 1px solid #f4b8b8;
  color: #981b1b;
}

.tc-alert-info {
  background: var(--primary-light);
  border: 1px solid #bcdad7;
  color: var(--primary-dark);
}

.tc-code-box {
  margin-top: 10px;
  padding: 11px 13px;
  border-radius: 10px;
  background: #ffffff;
  border: 1.5px dashed #16a34a;
  font-family: monospace;
  font-size: 0.83rem;
  direction: ltr;
  text-align: left;
  word-break: break-all;
  color: var(--text);
}

/* Seat stepper */
.tc-seat-stepper {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: var(--surface-soft);
  border: 1px solid var(--border-strong);
  border-radius: 11px;
  padding: 4px;
}

.tc-step-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: none;
  background: #ffffff;
  color: var(--primary-dark);
  font-family: inherit;
  font-weight: 800;
  font-size: 1rem;
  cursor: pointer;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.tc-step-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* Empty & Skeleton */
.tc-empty {
  text-align: center;
  padding: 28px 16px;
  color: var(--text-muted);
}

.tc-empty-icon {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  background: var(--primary-light);
  color: var(--primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10px;
}

.tc-skeleton {
  height: 118px;
  border-radius: 15px;
  margin-bottom: 12px;
  background: linear-gradient(90deg, #edf3f3 25%, #f6fafa 50%, #edf3f3 75%);
  background-size: 200% 100%;
  animation: tcShimmer 1.3s infinite linear;
}

@keyframes tcShimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* Modal */
.tc-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 60;
  background: rgba(10, 32, 36, 0.52);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.tc-modal {
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  background: #ffffff;
  border-radius: 18px;
  padding: 20px 18px;
  box-shadow: 0 20px 48px rgba(10, 32, 36, 0.25);
  animation: tcFadeIn 0.18s ease;
}

/* Admin Stats */
.tc-admin-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 16px;
}

.tc-admin-stat {
  background: #ffffff;
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 13px 10px;
  text-align: center;
}

.tc-admin-stat-num {
  display: block;
  font-size: 1.35rem;
  font-weight: 800;
  color: var(--primary-dark);
}

.tc-admin-stat-label {
  font-size: 0.77rem;
  color: var(--text-muted);
  font-weight: 700;
}

@media (min-width: 560px) {
  .tc-segmented-4 {
    grid-template-columns: repeat(4, 1fr);
  }
}

@media (min-width: 720px) {
  .tc-app { padding-bottom: 44px; }
  .tc-desktop-nav { display: flex; }
  .tc-bottom-nav { display: none; }
  .tc-grid-2 { grid-template-columns: 1fr 1fr; }
  .tc-actions-grid { grid-template-columns: repeat(3, 1fr); }
  .tc-action-tile {
    flex-direction: column;
    align-items: flex-start;
    padding: 20px 18px;
  }
  .tc-tile-arrow { display: none; }
  .tc-info-grid { grid-template-columns: 1fr 1fr; }
  .tc-hero { padding: 34px 28px; }
  .tc-hero-title { font-size: 1.7rem; }
}
`;

function Icon({ name, size = 18 }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
  };

  switch (name) {
    case 'home':
      return (
        <svg {...common}>
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
        </svg>
      );
    case 'search':
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      );
    case 'ads':
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M7 9h10" />
          <path d="M7 13h7" />
          <path d="M7 17h4" />
        </svg>
      );
    case 'car':
      return (
        <svg {...common}>
          <path d="M5 17h14v-5l-2-5H7l-2 5v5Z" />
          <circle cx="7.5" cy="17.5" r="1.5" />
          <circle cx="16.5" cy="17.5" r="1.5" />
          <path d="M5 12h14" />
        </svg>
      );
    case 'hand':
      return (
        <svg {...common}>
          <circle cx="12" cy="7" r="3" />
          <path d="M5.5 21a6.5 6.5 0 0 1 13 0" />
        </svg>
      );
    case 'shield':
      return (
        <svg {...common}>
          <path d="M12 3 4 6v6c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6l-8-3Z" />
        </svg>
      );
    case 'clock':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case 'repeat':
      return (
        <svg {...common}>
          <path d="M17 2l4 4-4 4" />
          <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
          <path d="M7 22l-4-4 4-4" />
          <path d="M21 13v1a4 4 0 0 1-4 4H3" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg
          width={Math.max(size, 20)}
          height={Math.max(size, 20)}
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
        </svg>
      );
    case 'phone':
      return (
        <svg {...common}>
          <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.7 2.6a2 2 0 0 1-.5 2.1L8 9.7a16 16 0 0 0 6.3 6.3l1.3-1.3a2 2 0 0 1 2.1-.5c.8.4 1.7.6 2.6.7a2 2 0 0 1 1.7 2Z" />
        </svg>
      );
    case 'flag':
      return (
        <svg {...common}>
          <path d="M5 21V4" />
          <path d="M5 4h11l-2 4 2 4H5" />
        </svg>
      );
    case 'refresh':
      return (
        <svg {...common}>
          <path d="M21 12a9 9 0 1 1-2.6-6.4L21 8" />
          <path d="M21 3v5h-5" />
        </svg>
      );
    case 'chevronLeft':
      return (
        <svg {...common}>
          <path d="m15 18-6-6 6-6" />
        </svg>
      );
    case 'copy':
      return (
        <svg {...common}>
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      );
    case 'edit':
      return (
        <svg {...common}>
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" />
        </svg>
      );
    case 'check':
      return (
        <svg {...common}>
          <path d="M20 6 9 17l-5-5" />
        </svg>
      );
    case 'route':
      return (
        <svg {...common}>
          <circle cx="6" cy="19" r="3" />
          <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
          <circle cx="18" cy="5" r="3" />
        </svg>
      );
    case 'trash':
      return (
        <svg {...common}>
          <path d="M3 6h18" />
          <path d="M8 6V4h8v2" />
          <path d="M19 6l-1 14H6L5 6" />
        </svg>
      );
    case 'campus':
      return (
        <svg {...common}>
          <path d="M2 10 12 5l10 5-10 5-10-5Z" />
          <path d="M6 12v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" />
        </svg>
      );
    default:
      return null;
  }
}

function isRecurringType(type) {
  return type === 'daily' || type === 'weekdays';
}

function loadStorageList(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStorageList(key, list) {
  try {
    window.localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // تجاهل الخطأ إذا كان التخزين المحلي مقيداً
  }
}

function generateUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(
    16,
    20
  )}-${hex.slice(20)}`; }  function normalizeSudanNumber(raw) { if (!raw) return ''; let digits = String(raw).replace(/\D/g, ''); if (!digits) return ''; if (digits.startsWith('00249')) { digits = digits.slice(2); } else if (digits.startsWith('0')) { digits = '249' + digits.slice(1); } else if (digits.length === 9 && digits.startsWith('9')) { digits = '249' + digits; } return digits; }  function buildWhatsAppLink(rawPhone, message) { const num = normalizeSudanNumber(rawPhone); if (!num) return ''; const encoded = encodeURIComponent(message \vert{}\vert{} ''); return `https://wa.me/${num}${encoded ? `?text=${encoded}` : ''}`; }  function buildTelLink(rawPhone) { const num = normalizeSudanNumber(rawPhone); return num ? `tel:+${num}` : '';
}

function formatTimeAgo(iso) {
  if (!iso) return '';
  const diff = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diff)) return '';
  const ago = (n, one, two, few, many) =>
    n === 1 ? `قبل ${one}` : n === 2 ? `قبل ${two}` : `قبل ${n}${n <= 10 ? few : many}`;
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'الآن';
  if (min < 60) return ago(min, 'دقيقة', 'دقيقتين', 'دقائق', 'دقيقة');
  const h = Math.floor(min / 60);
  if (h < 24) return ago(h, 'ساعة', 'ساعتين', 'ساعات', 'ساعة');
  const d = Math.floor(h / 24);
  return ago(d, 'يوم', 'يومين', 'أيام', 'يوماً');
}

function formatDateTime(iso) {
  if (!iso) return 'غير محدد';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  try {
    return d.toLocaleString('ar-SD', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return d.toLocaleString('ar-EG', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}

function formatTimeOnly(iso) {
  if (!iso) return 'غير محدد';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  try {
    return d.toLocaleTimeString('ar-SD', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return d.toLocaleTimeString('ar-EG', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}

function toDatetimeLocalValue(dateObj) {
  const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
  if (Number.isNaN(d.getTime())) {
    return toDatetimeLocalValue(new Date(Date.now() + 60 * 60 * 1000));
  }
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad( d.getDate() )}T${pad(d.getHours())}:${pad(d.getMinutes())}`; }  function formatRecurrence(type, days) { if (type === 'daily') return 'يومياً'; if (type === 'weekdays') { const namesMap = Object.fromEntries(WEEKDAYS.map((w) => [w.key, w.label])); const labels = Array.isArray(days) && days.length > 0 ? days.map((k) => namesMap[k] \vert{}\vert{} k).join('، ') : 'أيام محددة'; return `أيام: ${labels}`;
  }
  return 'مرة واحدة';
}

function getEffectiveSortTimestamp(isoStr, recurrenceType) {
  const base = new Date(isoStr).getTime();
  if (Number.isNaN(base)) return Number.MAX_SAFE_INTEGER;
  const now = Date.now();
  if (!isRecurringType(recurrenceType) || base >= now) {
    return base;
  }
  const orig = new Date(base);
  const candidate = new Date(now);
  candidate.setHours(orig.getHours(), orig.getMinutes(), 0, 0);
  if (candidate.getTime() < now) {
    candidate.setDate(candidate.getDate() + 1);
  }
  return candidate.getTime();
}

function parseManageCode(rawCode) {
  const cleaned = String(rawCode || '').trim();
  const idx = cleaned.indexOf('_');
  if (idx === -1) return null;
  const itemId = cleaned.slice(0, idx).trim();
  const manageToken = cleaned.slice(idx + 1).trim();
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidPattern.test(itemId) || !manageToken) return null;
  return { itemId, manageToken };
}

function AreaInput({ label, value, onChange, placeholder }) {
  const parsed = splitAreaValue(value);
  const [customMode, setCustomMode] = useState(Boolean(value) && !parsed.name);

  useEffect(() => {
    const p = splitAreaValue(value);
    if (value && !p.name) {
      setCustomMode(true);
    } else if (p.name) {
      setCustomMode(false);
    }
  }, [value]);

  const handleSelect = (e) => {
    const val = e.target.value;
    if (val === '__custom__') {
      setCustomMode(true);
      onChange('');
    } else {
      setCustomMode(false);
      onChange(val && parsed.detail ? `${val} (${parsed.detail})` : val);
    }
  };

  const setDetail = (d) => {
    const clean = d.replace(/[()]/g, '');
    onChange(clean ? `${parsed.name} (${clean})` : parsed.name);
  };

  return (
    <div className="tc-field">
      <label className="tc-label">
        {label} <span className="tc-req">*</span>
      </label>
      <select
        value={customMode ? '__custom__' : parsed.name}
        onChange={handleSelect}
        className="tc-input"
      >
        <option value="">-- اختر المنطقة --</option>
        {AREA_GROUPS.map((g) => (
          <optgroup key={g.label} label={g.label}>
            {g.areas.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </optgroup>
        ))}
        <option value="__custom__">منطقة أخرى (كتابة يدوية)...</option>
      </select>
      {!customMode && parsed.name && (
        <div style={{ marginTop: '8px' }}>
          <input
            type="text"
            maxLength={50}
            value={parsed.detail}
            onChange={(e) => setDetail(e.target.value)}
            placeholder="تفاصيل المكان (اختياري): مثل مربع 1 جوار جامعة الرازي"
            className="tc-input"
          />
        </div>
      )}
      {customMode && (
        <div style={{ marginTop: '8px' }}>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder || 'اكتب اسم المنطقة أو البوابة أو الداخلية'}
            className="tc-input"
            required
          />
        </div>
      )}
    </div>
  );
}

function AreaLabel({ value }) {
  const { name, detail } = splitAreaValue(value);
  if (!name) return <span>{value}</span>;
  return (
    <span>
      <strong>{name}</strong>
      {detail && (
        <span style={{ display: 'block', fontSize: '0.8rem', color: '#526b6e', fontWeight: 500 }}>
          {detail}
        </span>
      )}
    </span>
  );
}

function RouteTimeline({ start, destination, stops = [] }) {
  return (
    <div className="tc-route-box">
      <div className="tc-route-point">
        <span className="tc-dot-start" />
        <AreaLabel value={start} />
      </div>
      <div className="tc-route-line" />
      {Array.isArray(stops) && stops.length > 0 && (
        <div className="tc-stops-wrap">
          <span style={{ fontSize: '0.75rem', color: '#526b6e', fontWeight: 700 }}>
            يمر بـ:
          </span>
          {stops.map((st, idx) => (
            <span key={`${st}-${idx}`} className="tc-stop-pill">
              {st}
            </span>
          ))}
        </div>
      )}
      <div className="tc-route-point">
        <span className="tc-dot-end" />
        <AreaLabel value={destination} />
      </div>
    </div>
  );
}

const HOME_CSS = `
.tc-hero2 {
  position: relative; overflow: hidden; border-radius: 24px; color: #ffffff;
  min-height: 210px; padding: 20px 18px 16px; margin-top: 4px;
  display: flex; flex-direction: column; justify-content: space-between; gap: 16px;
  background-image: url('/hero.jpg'), url("%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300' preserveAspectRatio='xMidYMid slice'%3E%3Cpath d='M-20 270 C 100 240 150 150 240 170 S 380 230 430 90' fill='none' stroke='%23b8f0dc' stroke-opacity='.4' stroke-width='3' stroke-dasharray='9 12' stroke-linecap='round'/%3E%3Cpath d='M0 -10 L2.5 -2.5 L10 0 L2.5 2.5 L0 10 L-2.5 2.5 L-10 0 L-2.5 -2.5 Z' transform='translate(50 50)' fill='%23f08a47' fill-opacity='0.85'/%3E%3Cpath d='M0 -8 L2.0 -2.0 L8 0 L2.0 2.0 L0 8 L-2.0 2.0 L-8 0 L-2.0 -2.0 Z' transform='translate(330 40)' fill='%23ffd28a' fill-opacity='0.85'/%3E%3Cpath d='M0 -6 L1.5 -1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5 -1.5 Z' transform='translate(190 90)' fill='%23ffffff' fill-opacity='0.6'/%3E%3Cpath d='M0 -9 L2.25 -2.25 L9 0 L2.25 2.25 L0 9 L-2.25 2.25 L-9 0 L-2.25 -2.25 Z' transform='translate(360 170)' fill='%23f08a47' fill-opacity='0.75'/%3E%3Cpath d='M0 -7 L1.75 -1.75 L7 0 L1.75 1.75 L0 7 L-1.75 1.75 L-7 0 L-1.75 -1.75 Z' transform='translate(70 200)' fill='%23ffd28a' fill-opacity='0.75'/%3E%3Cpath d='M0 -6 L1.5 -1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5 -1.5 Z' transform='translate(280 250)' fill='%23ffffff' fill-opacity='0.55'/%3E%3Ccircle cx='120' cy='140' r='2.5' fill='%23f08a47' fill-opacity='.6'/%3E%3Ccircle cx='250' cy='60' r='2' fill='%23ffffff' fill-opacity='.6'/%3E%3C/svg%3E"), linear-gradient(150deg, #1c8d76 0%, #0b555c 100%);
  background-size: cover, cover, cover;
  background-position: center, center, center;
  background-repeat: no-repeat, no-repeat, no-repeat;
  box-shadow: var(--shadow-md);
}
.tc-hero2::after {
  content: ''; position: absolute; top: 0; right: 0; bottom: 0; left: 0; pointer-events: none;
  background: linear-gradient(200deg, rgba(8, 64, 70, 0.55) 0%, rgba(8, 64, 70, 0) 62%);
}
.tc-hero2 > * { position: relative; z-index: 1; }
.tc-hero2-title { margin: 0; max-width: 80%; font-size: 1.4rem; font-weight: 800; line-height: 1.5; text-shadow: 0 2px 10px rgba(0, 0, 0, 0.35); }
.tc-hero2-search {
  display: flex; align-items: center; gap: 10px; width: 100%; border: 0; cursor: pointer;
  background: rgba(255, 255, 255, 0.95); color: #5b7377; border-radius: 999px;
  padding: 13px 16px; font: inherit; font-size: 0.95rem; text-align: right;
}
.tc-act-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 14px 0; }
.tc-act {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
  min-height: 112px;