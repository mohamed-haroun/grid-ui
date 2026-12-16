<script lang="ts">
/**
 * AppSuite — nine complete app screens in one block.
 *
 *   <AppSuite kind="register" />       sign-up: strength meter, EG phone, terms
 *   <AppSuite kind="login" />          email-or-phone, caps-lock hint, remember me
 *   <AppSuite kind="multi-step" />     4-step onboarding wizard with review
 *   <AppSuite kind="upload" />         drag & drop, per-file progress/retry
 *   <AppSuite kind="payment" />        card / wallet / COD / bank transfer
 *   <AppSuite kind="settings-form" />  store settings form, slug check, save bar
 *   <AppSuite kind="dashboard" />      KPIs, keyboard-friendly bar chart, tasks
 *   <AppSuite kind="reports" />        report builder, preview, real CSV export
 *   <AppSuite kind="settings" />       tabbed settings: profile→danger zone
 *
 * Every kind: Arabic RTL by default, English LTR via `lang="en"`, mobile-first
 * layouts, full keyboard support (tabs/stepper/chart are arrow-key navigable,
 * every control is a real button/input), and loading / empty / error / success
 * states — drive them with the `state` prop, or let local interaction reach
 * them (validation errors, submit success, upload failures…).
 *
 * Data is fictional Egyptian demo data kept locally. Wire real work through
 * `onSubmit` (awaited; throw to surface the error banner) and the emits:
 * `submit` (typed payload per kind), `cancel`, `retry`, and `action`
 * (secondary intents: "forgot-password", "switch:login", "social:google",
 * "quick-action:<name>", "export:<format>", "revoke-session", …).
 * Note: auth/payment payloads include the entered secrets — send them only
 * over TLS to your own backend, never log them.
 */
export type AppSuiteKind =
  | "register" | "login" | "multi-step" | "upload" | "payment"
  | "settings-form" | "dashboard" | "reports" | "settings";

export type AppSuiteState = "ready" | "loading" | "empty" | "error" | "success";

export interface RegisterValues { name: string; email: string; phone: string; password: string; terms: boolean }
export interface LoginValues { identifier: string; password: string; remember: boolean }
export interface MultiStepValues {
  name: string; email: string; storeName: string; businessType: string; city: string;
  channels: string[]; teamSize: string; notifyWhatsApp: boolean; terms: boolean;
}
export interface UploadFileMeta { name: string; size: number; type: string; status: "done" | "error" | "uploading" }
export interface PaymentValues {
  method: "card" | "wallet" | "cod" | "transfer";
  total: number; currency: string; discountCode: string;
  cardLast4?: string; walletPhone?: string; walletProvider?: string; reference?: string;
}
export interface SettingsFormValues {
  storeName: string; slug: string; email: string; phone: string; city: string;
  currency: string; language: "ar" | "en"; timezone: string; bio: string;
  logoName: string; notifyOrders: boolean; notifyLowStock: boolean; publicStore: boolean;
}
export interface ReportRequest {
  type: string; preset: string; from: string; to: string;
  format: "csv" | "xlsx" | "pdf"; includeTotals: boolean; includeCancelled: boolean;
}
export type AppSuitePayload =
  | { kind: "register"; values: RegisterValues }
  | { kind: "login"; values: LoginValues }
  | { kind: "multi-step"; values: MultiStepValues }
  | { kind: "upload"; files: UploadFileMeta[] }
  | { kind: "payment"; values: PaymentValues }
  | { kind: "settings-form"; values: SettingsFormValues }
  | { kind: "dashboard"; period: string }
  | { kind: "reports"; values: ReportRequest }
  | { kind: "settings"; section: string; values: Record<string, unknown> };
</script>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from "vue";
import {
  AlertTriangle, ArrowLeft, ArrowRight, Banknote, BarChart3, Bell, Building2,
  CalendarDays, Check, CheckCircle2, ChevronLeft, ChevronRight, Copy,
  CreditCard, Download, Eye, EyeOff, FileSpreadsheet, FileText, Globe,
  Image as ImageIcon, Inbox, KeyRound, Landmark, LayoutDashboard, Lock,
  LogIn, Mail, Monitor, Package, Phone, Plus, Receipt, RefreshCw, RotateCcw,
  Search, Settings as SettingsIcon, ShieldCheck, ShoppingBag, SlidersHorizontal,
  Smartphone, Store, Trash2, TrendingDown, TrendingUp, UploadCloud, User,
  UserPlus, Users, Wallet, X, type LucideIcon,
} from "lucide-vue-next";
import GuiRoot from "./primitives/GuiRoot.vue";
import GuiCard from "./primitives/GuiCard.vue";
import GuiButton from "./primitives/GuiButton.vue";
import GuiField from "./primitives/GuiField.vue";
import GuiCheckbox from "./primitives/GuiCheckbox.vue";
import GuiSwitch from "./primitives/GuiSwitch.vue";
import GuiAvatar from "./primitives/GuiAvatar.vue";
import GuiIconButton from "./primitives/GuiIconButton.vue";
import GuiProgressBar from "./primitives/GuiProgressBar.vue";
import AsyncBoundary from "./primitives/AsyncBoundary.vue";
import SegmentedControl from "./primitives/SegmentedControl.vue";
import ToastStack from "./primitives/ToastStack.vue";
import StatusBadge from "./StatusBadge.vue";
import ErrorSummary, { type FieldError } from "./ErrorSummary.vue";
import {
  download, fmtDate, fmtMoney, fmtNum, fmtPct, isValidEgyptianPhone, toCsv,
  uid, useLang, useToasts, type GuiCommonProps, type StatusKey,
} from "../lib/utils";

const props = withDefaults(
  defineProps<GuiCommonProps & {
    kind?: AppSuiteKind;
    state?: AppSuiteState;
    title?: string;
    subtitle?: string;
    /** Payment kind: order subtotal before shipping/fees/discount. */
    amount?: number;
    currency?: string;
    /** Awaited on submit; throw to show the error banner and keep entries. */
    onSubmit?: (payload: AppSuitePayload) => void | Promise<void>;
  }>(),
  { kind: "register", state: "ready", amount: 4850, currency: "EGP" },
);
const emit = defineEmits<{
  submit: [payload: AppSuitePayload];
  cancel: [];
  retry: [];
  action: [name: string, detail?: unknown];
}>();
const { lang, dir, tr } = useLang(props);
const { toasts, push, dismiss } = useToasts();
const uidPrefix = useId().replace(/[^a-zA-Z0-9_-]/g, "");
const fid = (name: string) => `gui-app-${uidPrefix}-${name}`;

const META: Record<AppSuiteKind, { en: string; ar: string; subEn: string; subAr: string; icon: LucideIcon }> = {
  register: { en: "Create your account", ar: "اعمل حسابك", subEn: "Two minutes and your store is live.", subAr: "دقيقتين ومتجرك يبقى شغال.", icon: UserPlus },
  login: { en: "Welcome back", ar: "أهلًا بيك تاني", subEn: "Sign in to manage your store.", subAr: "سجّل دخولك عشان تدير متجرك.", icon: LogIn },
  "multi-step": { en: "Set up your store", ar: "جهّز متجرك", subEn: "Four short steps — you can go back any time.", subAr: "أربع خطوات صغيرين — وتقدر ترجع في أي وقت.", icon: Store },
  upload: { en: "Upload files", ar: "ارفع ملفات", subEn: "Product sheets, invoices, images — up to 10 MB each.", subAr: "ملفات منتجات وفواتير وصور — لحد 10 ميجا للملف.", icon: UploadCloud },
  payment: { en: "Checkout", ar: "إتمام الدفع", subEn: "Pay securely — your details never touch our servers.", subAr: "ادفع بأمان — بياناتك مش بتتخزن عندنا.", icon: CreditCard },
  "settings-form": { en: "Store settings", ar: "إعدادات المتجر", subEn: "Name, link, currency and notifications.", subAr: "الاسم والرابط والعملة والإشعارات.", icon: SlidersHorizontal },
  dashboard: { en: "Dashboard", ar: "لوحة المتابعة", subEn: "Sales, orders and what needs your attention.", subAr: "المبيعات والطلبات واللي محتاج انتباهك.", icon: LayoutDashboard },
  reports: { en: "Reports", ar: "التقارير", subEn: "Build a report, preview it, export it.", subAr: "ابنِ التقرير، عاينه، وصدّره.", icon: BarChart3 },
  settings: { en: "Settings", ar: "الإعدادات", subEn: "Profile, security, billing and team.", subAr: "الملف والأمان والفوترة والفريق.", icon: SettingsIcon },
};
const meta = computed(() => META[props.kind]);
const heading = computed(() => props.title ?? tr(meta.value.en, meta.value.ar));
const subheading = computed(() => props.subtitle ?? tr(meta.value.subEn, meta.value.subAr));
const isFormKind = computed(() =>
  ["register", "login", "multi-step", "upload", "payment"].includes(props.kind));

/* ------------------------------------------------------------ shared bits */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const busy = ref(false);
const bannerError = ref<string | null>(null);
const done = ref<{ title: string; hint: string } | null>(null);
const submitCount = ref(0);
const errors = ref<FieldError[]>([]);
const errorFor = (field: string) =>
  errors.value.find((e) => e.fieldId === fid(field))?.message;
const err = (field: string, labelEn: string, labelAr: string, msgEn: string, msgAr: string, section?: string) =>
  errors.value.push({ fieldId: fid(field), label: tr(labelEn, labelAr), message: tr(msgEn, msgAr), section });

async function runSubmit(payload: AppSuitePayload, success: { title: string; hint: string }, toast?: string) {
  busy.value = true;
  bannerError.value = null;
  try {
    await props.onSubmit?.(payload);
    emit("submit", payload);
    if (isFormKind.value) done.value = success;
    push({ title: toast ?? success.title, hint: isFormKind.value ? undefined : success.hint });
  } catch {
    bannerError.value = tr(
      "That didn't go through — your entries are still here. Check the connection and try again.",
      "العملية مكملتش — بياناتك لسه موجودة. اتأكد من الاتصال وحاول تاني.");
    push({ title: tr("Something failed", "حصلت مشكلة"), tone: "danger" });
  } finally {
    busy.value = false;
  }
}
function failValidation() {
  submitCount.value++;
}
const fmtBytes = (n: number) =>
  n < 1024 ? `${fmtNum(n, lang.value)} B`
  : n < 1024 ** 2 ? `${fmtNum(Math.round(n / 102.4) / 10, lang.value)} KB`
  : `${fmtNum(Math.round(n / 1024 ** 2 * 10) / 10, lang.value)} MB`;
const money = (v: number) => fmtMoney(v, lang.value, props.currency);
const passwordScore = (pw: string) =>
  Math.min(4, (pw.length >= 8 ? 1 : 0) + (pw.length >= 12 ? 1 : 0)
    + (/[A-Z]/.test(pw) && /[a-z]/.test(pw) ? 1 : 0) + (/\d/.test(pw) ? 1 : 0)
    + (/[^A-Za-z0-9]/.test(pw) ? 1 : 0) - (pw.length < 8 ? 1 : 0));
const scoreLabel = (s: number) => [
  tr("Too weak", "ضعيفة جدًا"), tr("Weak", "ضعيفة"), tr("Okay", "مقبولة"),
  tr("Strong", "قوية"), tr("Excellent", "ممتازة"),
][Math.max(0, s)];
const CITIES = [
  { ar: "القاهرة", en: "Cairo" }, { ar: "الجيزة", en: "Giza" },
  { ar: "الإسكندرية", en: "Alexandria" }, { ar: "المنصورة", en: "Mansoura" },
  { ar: "طنطا", en: "Tanta" }, { ar: "أسيوط", en: "Assiut" },
  { ar: "الزقازيق", en: "Zagazig" }, { ar: "بنها", en: "Benha" },
];
const cityName = (c: { ar: string; en: string }) => tr(c.en, c.ar);

/* Reset transient state when the host swaps kind/state. */
watch(() => props.kind, () => {
  errors.value = []; bannerError.value = null; done.value = null; busy.value = false;
});

/* ---------------------------------------------------------------- register */
const reg = ref<RegisterValues>({ name: "", email: "", phone: "", password: "", terms: false });
const regShowPw = ref(false);
const regScore = computed(() => passwordScore(reg.value.password));
function submitRegister() {
  errors.value = [];
  if (reg.value.name.trim().length < 3)
    err("reg-name", "Full name", "الاسم بالكامل", "Write your full name", "اكتب اسمك بالكامل");
  if (!EMAIL_RE.test(reg.value.email.trim()))
    err("reg-email", "Email", "البريد الإلكتروني", "Enter a valid email address", "ادخل بريد إلكتروني صحيح");
  if (!isValidEgyptianPhone(reg.value.phone))
    err("reg-phone", "Mobile", "رقم الموبايل", "Enter a valid Egyptian mobile (11 digits)", "ادخل رقم موبايل مصري صحيح (11 رقم)");
  if (reg.value.password.length < 8)
    err("reg-password", "Password", "كلمة المرور", "At least 8 characters", "8 حروف على الأقل");
  if (!reg.value.terms)
    err("reg-terms", "Terms", "الشروط", "Accept the terms to continue", "وافق على الشروط عشان تكمّل");
  if (errors.value.length) return failValidation();
  void runSubmit({ kind: "register", values: { ...reg.value } }, {
    title: tr(`Welcome, ${reg.value.name.trim().split(" ")[0]}!`, `أهلًا بيك يا ${reg.value.name.trim().split(" ")[0]}!`),
    hint: tr("We sent a confirmation link to your email and a code on WhatsApp.",
             "بعتنا رابط تأكيد على بريدك وكود على واتساب."),
  });
}

/* ------------------------------------------------------------------- login */
const login = ref<LoginValues>({ identifier: "", password: "", remember: true });
const loginShowPw = ref(false);
const capsLock = ref(false);
const loginAttempts = ref(0);
function submitLogin() {
  errors.value = [];
  const idv = login.value.identifier.trim();
  if (!EMAIL_RE.test(idv) && !isValidEgyptianPhone(idv))
    err("login-id", "Email or mobile", "البريد أو الموبايل",
        "Enter your email or Egyptian mobile number", "ادخل بريدك أو رقم موبايلك المصري");
  if (!login.value.password)
    err("login-password", "Password", "كلمة المرور", "Enter your password", "ادخل كلمة المرور");
  if (errors.value.length) return failValidation();
  loginAttempts.value++;
  void runSubmit({ kind: "login", values: { ...login.value } }, {
    title: tr("Signed in", "تم تسجيل الدخول"),
    hint: login.value.remember
      ? tr("We'll keep you signed in on this device.", "هنخليك مسجّل دخولك على الجهاز ده.")
      : tr("You'll be signed out when you close the tab.", "هيتسجّل خروجك لما تقفل التبويب."),
  });
}
const onCapsCheck = (e: KeyboardEvent) => { capsLock.value = !!e.getModifierState?.("CapsLock"); };

/* -------------------------------------------------------------- multi-step */
const ms = ref<MultiStepValues>({
  name: "", email: "", storeName: "", businessType: "retail", city: "",
  channels: ["store"], teamSize: "1-5", notifyWhatsApp: true, terms: false,
});
const msStep = ref(0);
const MS_STEPS = computed(() => [
  { en: "Account", ar: "الحساب" }, { en: "Store", ar: "المتجر" },
  { en: "Preferences", ar: "التفضيلات" }, { en: "Review", ar: "المراجعة" },
]);
const BUSINESS_TYPES = computed(() => [
  { value: "retail", label: tr("Retail store", "متجر تجزئة") },
  { value: "wholesale", label: tr("Wholesale", "جملة") },
  { value: "services", label: tr("Services", "خدمات") },
  { value: "restaurant", label: tr("Restaurant / café", "مطعم / كافيه") },
  { value: "clinic", label: tr("Clinic", "عيادة") },
  { value: "education", label: tr("Education centre", "مركز تعليمي") },
]);
const CHANNELS = computed(() => [
  { value: "store", label: tr("Online store", "المتجر الإلكتروني") },
  { value: "whatsapp", label: tr("WhatsApp orders", "طلبات واتساب") },
  { value: "instagram", label: tr("Instagram", "انستجرام") },
  { value: "branch", label: tr("Physical branch", "فرع على الأرض") },
]);
function validateStep(step: number): boolean {
  errors.value = [];
  if (step === 0) {
    if (ms.value.name.trim().length < 3)
      err("ms-name", "Your name", "اسمك", "Write your name", "اكتب اسمك", tr("Account", "الحساب"));
    if (!EMAIL_RE.test(ms.value.email.trim()))
      err("ms-email", "Email", "البريد الإلكتروني", "Enter a valid email address", "ادخل بريد إلكتروني صحيح", tr("Account", "الحساب"));
  } else if (step === 1) {
    if (ms.value.storeName.trim().length < 2)
      err("ms-store", "Store name", "اسم المتجر", "Give your store a name", "سمّي متجرك", tr("Store", "المتجر"));
    if (!ms.value.city)
      err("ms-city", "City", "المدينة", "Pick the city you ship from", "اختر المدينة اللي بتشحن منها", tr("Store", "المتجر"));
  } else if (step === 2) {
    if (!ms.value.channels.length)
      err("ms-channels", "Sales channels", "قنوات البيع", "Pick at least one channel", "اختر قناة واحدة على الأقل", tr("Preferences", "التفضيلات"));
  } else if (!ms.value.terms) {
    err("ms-terms", "Terms", "الشروط", "Accept the terms to finish", "وافق على الشروط عشان تخلّص", tr("Review", "المراجعة"));
  }
  if (errors.value.length) { failValidation(); return false; }
  return true;
}
function msGo(step: number) {
  if (step <= msStep.value) { msStep.value = step; errors.value = []; return; }
  for (let s = msStep.value; s < step; s++) {
    if (!validateStep(s)) { msStep.value = s; return; }
  }
  msStep.value = step;
}
function submitMultiStep() {
  for (let s = 0; s < 4; s++) if (!validateStep(s)) { msStep.value = s; return; }
  void runSubmit({ kind: "multi-step", values: { ...ms.value, channels: [...ms.value.channels] } }, {
    title: tr(`${ms.value.storeName} is ready`, `${ms.value.storeName} جاهز`),
    hint: tr("Add your first product and share your store link on WhatsApp.",
             "ضيف أول منتج وشارك رابط متجرك على واتساب."),
  });
}
const msReview = computed(() => [
  { step: 0, label: tr("Account", "الحساب"), value: `${ms.value.name} · ${ms.value.email}` },
  { step: 1, label: tr("Store", "المتجر"),
    value: `${ms.value.storeName} · ${BUSINESS_TYPES.value.find((b) => b.value === ms.value.businessType)?.label ?? ""} · ${ms.value.city}` },
  { step: 2, label: tr("Preferences", "التفضيلات"),
    value: `${ms.value.channels.map((c) => CHANNELS.value.find((x) => x.value === c)?.label ?? c).join("، ")} · ${tr("Team", "الفريق")} ${ms.value.teamSize}` },
]);

/* ------------------------------------------------------------------ upload */
interface UploadEntry extends UploadFileMeta { id: string; progress: number; error?: string }
const UPLOAD_MAX_BYTES = 10 * 1024 * 1024;
const UPLOAD_ACCEPT = [".pdf", ".png", ".jpg", ".jpeg", ".xlsx", ".csv"];
const files = ref<UploadEntry[]>([
  { id: uid(), name: "products-2026.xlsx", size: 248_000, type: "application/vnd.ms-excel", status: "done", progress: 100 },
  { id: uid(), name: "banner-ramadan.png", size: 3_400_000, type: "image/png", status: "error", progress: 62,
    error: undefined },
]);
const dragOver = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);
const uploadTimers = new Map<string, ReturnType<typeof setInterval>>();
const uploadDone = computed(() => files.value.filter((f) => f.status === "done"));
const uploadTotalSize = computed(() => files.value.reduce((s, f) => s + f.size, 0));
const uploadOverall = computed(() => files.value.length
  ? Math.round(files.value.reduce((s, f) => s + f.progress, 0) / files.value.length) : 0);
const fileIcon = (name: string): LucideIcon =>
  /\.(png|jpe?g)$/i.test(name) ? ImageIcon
  : /\.(xlsx|csv)$/i.test(name) ? FileSpreadsheet : FileText;

function simulateUpload(entry: UploadEntry) {
  clearInterval(uploadTimers.get(entry.id));
  entry.status = "uploading"; entry.error = undefined;
  const timer = setInterval(() => {
    entry.progress = Math.min(100, entry.progress + 7 + Math.round(Math.random() * 9));
    if (entry.progress >= 100) {
      clearInterval(timer); uploadTimers.delete(entry.id);
      entry.status = "done";
      push({ title: tr(`${entry.name} uploaded`, `اترفع ${entry.name}`) });
    }
  }, 140);
  uploadTimers.set(entry.id, timer);
}
function addFiles(list: FileList | File[]) {
  errors.value = [];
  for (const file of [...list]) {
    const ext = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
    if (!UPLOAD_ACCEPT.includes(ext)) {
      push({ title: tr(`${file.name}: type not supported`, `${file.name}: نوع الملف مش مدعوم`), tone: "danger",
             hint: tr("PDF, PNG, JPG, XLSX or CSV only.", "PDF أو PNG أو JPG أو XLSX أو CSV بس.") });
      continue;
    }
    if (file.size > UPLOAD_MAX_BYTES) {
      push({ title: tr(`${file.name} is over 10 MB`, `${file.name} أكبر من 10 ميجا`), tone: "danger" });
      continue;
    }
    if (files.value.length >= 8) {
      push({ title: tr("8 files max per batch", "8 ملفات بالكتير في المرة"), tone: "danger" });
      break;
    }
    const entry: UploadEntry = { id: uid(), name: file.name, size: file.size, type: file.type, status: "uploading", progress: 0 };
    files.value = [...files.value, entry];
    simulateUpload(entry);
  }
}
function onDrop(e: DragEvent) {
  dragOver.value = false;
  if (e.dataTransfer?.files.length) addFiles(e.dataTransfer.files);
}
function removeFile(entry: UploadEntry) {
  clearInterval(uploadTimers.get(entry.id)); uploadTimers.delete(entry.id);
  files.value = files.value.filter((f) => f.id !== entry.id);
  emit("action", "upload:remove", entry.name);
}
function retryFile(entry: UploadEntry) { entry.progress = 0; simulateUpload(entry); }
function submitUpload() {
  if (!uploadDone.value.length) {
    push({ title: tr("Upload at least one file first", "ارفع ملف واحد على الأقل الأول"), tone: "danger" });
    return;
  }
  void runSubmit(
    { kind: "upload", files: uploadDone.value.map(({ name, size, type, status }) => ({ name, size, type, status })) },
    { title: tr(`${uploadDone.value.length} file(s) saved`, `اتحفظ ${fmtNum(uploadDone.value.length, lang.value)} ملف`),
      hint: tr("They're in your library now, ready to attach to products.",
               "بقوا في مكتبتك دلوقتي، جاهزين يتربطوا بالمنتجات.") });
}
onBeforeUnmount(() => { uploadTimers.forEach(clearInterval); });

/* ----------------------------------------------------------------- payment */
type PayMethod = PaymentValues["method"];
const payMethod = ref<PayMethod>("card");
const card = ref({ number: "", expiry: "", cvc: "", name: "" });
const wallet = ref({ provider: "vodafone", phone: "" });
const discount = ref("");
const discountApplied = ref(false);
const discountError = ref<string | null>(null);
const PAY_METHODS = computed<Array<{ value: PayMethod; label: string; hint: string; icon: LucideIcon }>>(() => [
  { value: "card", label: tr("Card", "بطاقة"), hint: tr("Visa / Mastercard / Meeza", "فيزا / ماستركارد / ميزة"), icon: CreditCard },
  { value: "wallet", label: tr("Mobile wallet", "محفظة موبايل"), hint: tr("Vodafone Cash & others", "فودافون كاش وغيرها"), icon: Wallet },
  { value: "cod", label: tr("Cash on delivery", "كاش عند الاستلام"), hint: tr("+25 EGP fee", "رسوم +25 ج.م"), icon: Banknote },
  { value: "transfer", label: tr("Bank transfer", "تحويل بنكي"), hint: tr("1–2 business days", "يوم أو يومين عمل"), icon: Landmark },
]);
const shipping = computed(() => (props.amount >= 2000 ? 0 : 60));
const codFee = computed(() => (payMethod.value === "cod" ? 25 : 0));
const discountValue = computed(() => (discountApplied.value ? Math.round(props.amount * 0.1) : 0));
const payTotal = computed(() => props.amount + shipping.value + codFee.value - discountValue.value);
const orderLines = computed(() => [
  { label: tr("Order subtotal", "إجمالي الطلب"), value: money(props.amount) },
  { label: shipping.value === 0 ? tr("Shipping (included over 2,000)", "الشحن (مشمول فوق 2,000)") : tr("Shipping", "الشحن"),
    value: shipping.value === 0 ? tr("Included", "مشمول") : money(shipping.value) },
  ...(codFee.value ? [{ label: tr("Cash-on-delivery fee", "رسوم الدفع عند الاستلام"), value: money(codFee.value) }] : []),
  ...(discountValue.value ? [{ label: tr("Discount WELCOME10 (−10%)", "خصم WELCOME10 (−10٪)"), value: `−${money(discountValue.value)}` }] : []),
]);
function applyDiscount() {
  discountError.value = null;
  if (discount.value.trim().toUpperCase() === "WELCOME10") {
    discountApplied.value = true;
    push({ title: tr("10% discount applied", "اتطبق خصم 10٪") });
  } else {
    discountApplied.value = false;
    discountError.value = tr("That code isn't valid. Try WELCOME10.", "الكود ده مش صالح. جرّب WELCOME10.");
  }
}
const cardDigits = computed(() => card.value.number.replace(/\D/g, ""));
const cardBrand = computed(() =>
  /^4/.test(cardDigits.value) ? "Visa"
  : /^(5[1-5]|2[2-7])/.test(cardDigits.value) ? "Mastercard"
  : /^9/.test(cardDigits.value) ? "Meeza" : "");
function onCardNumber(e: Event) {
  const digits = (e.target as HTMLInputElement).value.replace(/\D/g, "").slice(0, 16);
  card.value.number = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}
function onExpiry(e: Event) {
  const digits = (e.target as HTMLInputElement).value.replace(/\D/g, "").slice(0, 4);
  card.value.expiry = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}
const luhnOk = (digits: string) => {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
  }
  return digits.length >= 15 && sum % 10 === 0;
};
const payReference = ref(`PAY-${Math.floor(100000 + Math.random() * 900000)}`);
async function copyText(text: string, label: string) {
  try { await navigator.clipboard.writeText(text); } catch { /* clipboard unavailable */ }
  push({ title: tr(`${label} copied`, `اتنسخ ${label}`) });
  emit("action", "payment:copy", text);
}
function submitPayment() {
  errors.value = [];
  if (payMethod.value === "card") {
    if (!luhnOk(cardDigits.value))
      err("pay-card", "Card number", "رقم البطاقة", "Check the card number (16 digits)", "راجع رقم البطاقة (16 رقم)");
    const [mm, yy] = card.value.expiry.split("/").map(Number);
    const now = new Date();
    if (!mm || mm < 1 || mm > 12 || !yy || 2000 + yy < now.getFullYear()
        || (2000 + yy === now.getFullYear() && mm < now.getMonth() + 1))
      err("pay-expiry", "Expiry", "تاريخ الانتهاء", "Enter a future MM/YY", "ادخل تاريخ صالح MM/YY");
    if (!/^\d{3,4}$/.test(card.value.cvc))
      err("pay-cvc", "CVC", "CVC", "3 digits on the back", "3 أرقام على ضهر البطاقة");
    if (card.value.name.trim().length < 3)
      err("pay-name", "Name on card", "الاسم على البطاقة", "Write the name as printed", "اكتب الاسم زي ما هو مطبوع");
  } else if (payMethod.value === "wallet") {
    if (!isValidEgyptianPhone(wallet.value.phone))
      err("pay-wallet-phone", "Wallet number", "رقم المحفظة",
          "Enter a valid Egyptian mobile (11 digits)", "ادخل رقم موبايل مصري صحيح (11 رقم)");
  }
  if (errors.value.length) return failValidation();
  const values: PaymentValues = {
    method: payMethod.value, total: payTotal.value, currency: props.currency,
    discountCode: discountApplied.value ? "WELCOME10" : "",
    ...(payMethod.value === "card" ? { cardLast4: cardDigits.value.slice(-4) } : {}),
    ...(payMethod.value === "wallet" ? { walletPhone: wallet.value.phone, walletProvider: wallet.value.provider } : {}),
    ...(payMethod.value === "transfer" ? { reference: payReference.value } : {}),
  };
  void runSubmit({ kind: "payment", values }, {
    title: payMethod.value === "cod"
      ? tr("Order placed — pay on delivery", "الطلب اتعمل — ادفع عند الاستلام")
      : payMethod.value === "transfer"
        ? tr("Waiting for your transfer", "مستنيين تحويلك")
        : tr(`Paid ${money(payTotal.value)}`, `اتدفع ${money(payTotal.value)}`),
    hint: tr(`Reference ${payReference.value}. Receipt sent to your email and WhatsApp.`,
             `المرجع ${payReference.value}. الإيصال اتبعت على بريدك وواتساب.`),
  });
}

/* ------------------------------------------------------------ settings-form */
const SF_DEFAULTS: SettingsFormValues = {
  storeName: "متجر النيل", slug: "nile-store", email: "hello@nile-store.example",
  phone: "0100 123 4567", city: "القاهرة", currency: "EGP", language: "ar",
  timezone: "Africa/Cairo", bio: "منتجات مصرية أصلية، شحن لكل المحافظات ودفع عند الاستلام.",
  logoName: "", notifyOrders: true, notifyLowStock: true, publicStore: true,
};
const sf = ref<SettingsFormValues>({ ...SF_DEFAULTS });
const sfSaved = ref<SettingsFormValues>({ ...SF_DEFAULTS });
const sfDirty = computed(() => JSON.stringify(sf.value) !== JSON.stringify(sfSaved.value));
const slugState = ref<"idle" | "checking" | "ok" | "taken">("idle");
let slugTimer: ReturnType<typeof setTimeout> | undefined;
const TAKEN_SLUGS = ["admin", "gridui", "demo", "test", "nile-store-2"];
watch(() => sf.value.slug, (slug) => {
  clearTimeout(slugTimer);
  if (!/^[a-z0-9-]{3,30}$/.test(slug)) { slugState.value = "idle"; return; }
  slugState.value = "checking";
  slugTimer = setTimeout(() => {
    slugState.value = TAKEN_SLUGS.includes(slug) ? "taken" : "ok";
  }, 500);
});
onBeforeUnmount(() => clearTimeout(slugTimer));
function onLogo(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (file) { sf.value.logoName = file.name; emit("action", "settings-form:logo", file.name); }
}
function submitSettingsForm() {
  errors.value = [];
  if (sf.value.storeName.trim().length < 2)
    err("sf-name", "Store name", "اسم المتجر", "Store name is required", "اسم المتجر مطلوب");
  if (!/^[a-z0-9-]{3,30}$/.test(sf.value.slug))
    err("sf-slug", "Store link", "رابط المتجر", "3–30 lowercase letters, numbers or dashes", "3–30 حرف صغير أو رقم أو شرطة");
  else if (slugState.value === "taken")
    err("sf-slug", "Store link", "رابط المتجر", "That link is taken — try another", "الرابط ده محجوز — جرّب غيره");
  if (!EMAIL_RE.test(sf.value.email.trim()))
    err("sf-email", "Contact email", "بريد التواصل", "Enter a valid email address", "ادخل بريد إلكتروني صحيح");
  if (!isValidEgyptianPhone(sf.value.phone))
    err("sf-phone", "WhatsApp number", "رقم واتساب", "Enter a valid Egyptian mobile (11 digits)", "ادخل رقم موبايل مصري صحيح (11 رقم)");
  if (sf.value.bio.length > 160)
    err("sf-bio", "Short bio", "نبذة قصيرة", "Keep it under 160 characters", "خليها أقل من 160 حرف");
  if (errors.value.length) return failValidation();
  void runSubmit({ kind: "settings-form", values: { ...sf.value } }, {
    title: tr("Settings saved", "اتحفظت الإعدادات"),
    hint: tr(`Your store is live at gridui.example/${sf.value.slug}`,
             `متجرك شغال على gridui.example/${sf.value.slug}`),
  }).then(() => { if (!bannerError.value) sfSaved.value = { ...sf.value }; });
}
function discardSettingsForm() {
  sf.value = { ...sfSaved.value };
  errors.value = [];
  emit("action", "settings-form:discard");
}

/* --------------------------------------------------------------- dashboard */
type DashPeriod = "today" | "week" | "month";
const dashPeriod = ref<DashPeriod>("week");
const dashBar = ref<number | null>(null);
interface DashData {
  kpis: Array<{ en: string; ar: string; value: string; delta: number; icon: LucideIcon }>;
  bars: Array<{ en: string; ar: string; value: number }>;
}
const DASH: Record<DashPeriod, DashData> = {
  today: {
    kpis: [
      { en: "Revenue today", ar: "إيراد النهارده", value: "12,480", delta: 8.2, icon: Banknote },
      { en: "Orders", ar: "الطلبات", value: "46", delta: 12.5, icon: ShoppingBag },
      { en: "New customers", ar: "عملاء جداد", value: "18", delta: -3.1, icon: Users },
      { en: "Conversion", ar: "نسبة التحويل", value: "3.4%", delta: 0.6, icon: TrendingUp },
    ],
    bars: [
      { en: "9am", ar: "9ص", value: 820 }, { en: "11am", ar: "11ص", value: 1640 },
      { en: "1pm", ar: "1م", value: 2310 }, { en: "3pm", ar: "3م", value: 1980 },
      { en: "5pm", ar: "5م", value: 2740 }, { en: "7pm", ar: "7م", value: 3120 },
      { en: "9pm", ar: "9م", value: 1870 },
    ],
  },
  week: {
    kpis: [
      { en: "Revenue this week", ar: "إيراد الأسبوع", value: "84,320", delta: 14.7, icon: Banknote },
      { en: "Orders", ar: "الطلبات", value: "312", delta: 9.3, icon: ShoppingBag },
      { en: "New customers", ar: "عملاء جداد", value: "121", delta: 22.0, icon: Users },
      { en: "Conversion", ar: "نسبة التحويل", value: "3.1%", delta: -0.2, icon: TrendingUp },
    ],
    bars: [
      { en: "Sat", ar: "السبت", value: 9840 }, { en: "Sun", ar: "الأحد", value: 11230 },
      { en: "Mon", ar: "الاثنين", value: 10410 }, { en: "Tue", ar: "الثلاثاء", value: 12180 },
      { en: "Wed", ar: "الأربعاء", value: 11960 }, { en: "Thu", ar: "الخميس", value: 14720 },
      { en: "Fri", ar: "الجمعة", value: 13980 },
    ],
  },
  month: {
    kpis: [
      { en: "Revenue this month", ar: "إيراد الشهر", value: "342,900", delta: 18.4, icon: Banknote },
      { en: "Orders", ar: "الطلبات", value: "1,284", delta: 11.8, icon: ShoppingBag },
      { en: "New customers", ar: "عملاء جداد", value: "486", delta: 27.5, icon: Users },
      { en: "Conversion", ar: "نسبة التحويل", value: "3.6%", delta: 0.9, icon: TrendingUp },
    ],
    bars: [
      { en: "Week 1", ar: "أسبوع 1", value: 71200 }, { en: "Week 2", ar: "أسبوع 2", value: 79850 },
      { en: "Week 3", ar: "أسبوع 3", value: 86400 }, { en: "Week 4", ar: "أسبوع 4", value: 105450 },
    ],
  },
};
const dash = computed(() => DASH[dashPeriod.value]);
const dashMax = computed(() => Math.max(...dash.value.bars.map((b) => b.value)));
const dashTotal = computed(() => dash.value.bars.reduce((s, b) => s + b.value, 0));
const dashOrders: Array<{ id: string; customer: string; customerEn: string; total: number; status: StatusKey }> = [
  { id: "ORD-1042", customer: "أحمد الشاذلي", customerEn: "Ahmed El-Shazly", total: 4850, status: "paid" },
  { id: "ORD-1041", customer: "سارة محمود", customerEn: "Sara Mahmoud", total: 1290, status: "pending" },
  { id: "ORD-1040", customer: "محمود عبد الرحمن", customerEn: "Mahmoud Abdelrahman", total: 12750, status: "processing" },
  { id: "ORD-1039", customer: "نورهان خالد", customerEn: "Nourhan Khaled", total: 640, status: "overdue" },
  { id: "ORD-1038", customer: "كريم سامي", customerEn: "Karim Samy", total: 3320, status: "shipped" },
];
const dashProducts = computed(() => [
  { name: tr("Bluetooth Headphones Plus", "سماعات بلوتوث بلس"), sold: 542, pct: 92 },
  { name: tr("Ethiopian Specialty Coffee 500g", "بن مختص إثيوبي 500جم"), sold: 860, pct: 100 },
  { name: tr("Royal Oud Perfume", "عطر عود ملكي"), sold: 411, pct: 70 },
  { name: tr("Summer Linen Shirt", "قميص كتان صيفي"), sold: 318, pct: 54 },
]);
const dashTasks = ref([
  { id: "t1", en: "Confirm 6 pending WhatsApp orders", ar: "أكّد 6 طلبات واتساب مستنية", done: false },
  { id: "t2", en: "Restock Bluetooth Headphones (8 left)", ar: "زوّد مخزون السماعات (باقي 8)", done: false },
  { id: "t3", en: "Reply to 3 customer reviews", ar: "رد على 3 تقييمات عملاء", done: true },
  { id: "t4", en: "Send Friday offer to repeat customers", ar: "ابعت عرض الجمعة للعملاء الدائمين", done: false },
]);
const dashTasksLeft = computed(() => dashTasks.value.filter((t) => !t.done).length);
function toggleTask(id: string) {
  const task = dashTasks.value.find((t) => t.id === id);
  if (!task) return;
  task.done = !task.done;
  emit("action", task.done ? "dashboard:task-done" : "dashboard:task-reopen", id);
  if (dashTasksLeft.value === 0)
    push({ title: tr("All caught up 🎉", "خلصت كل اللي عليك 🎉") });
}

/* ----------------------------------------------------------------- reports */
const report = ref<ReportRequest>({
  type: "sales", preset: "30d", from: "2026-11-17", to: "2026-12-16",
  format: "csv", includeTotals: true, includeCancelled: false,
});
const REPORT_TYPES = computed(() => [
  { value: "sales", label: tr("Sales by day", "المبيعات باليوم"), icon: TrendingUp },
  { value: "products", label: tr("Top products", "أعلى المنتجات"), icon: Package },
  { value: "customers", label: tr("Customers", "العملاء"), icon: Users },
  { value: "finance", label: tr("Payments & fees", "المدفوعات والرسوم"), icon: Receipt },
]);
const REPORT_PRESETS = computed(() => [
  { value: "7d", label: tr("Last 7 days", "آخر 7 أيام") },
  { value: "30d", label: tr("Last 30 days", "آخر 30 يوم") },
  { value: "quarter", label: tr("This quarter", "الربع ده") },
  { value: "custom", label: tr("Custom range", "فترة مخصصة") },
]);
interface ReportRow { name: string; nameEn: string; orders: number; revenue: number; note: string; noteEn: string }
const REPORT_ROWS: Record<string, ReportRow[]> = {
  sales: [
    { name: "السبت 13 ديسمبر", nameEn: "Sat 13 Dec", orders: 52, revenue: 13980, note: "ذروة مسائية", noteEn: "Evening peak" },
    { name: "الأحد 14 ديسمبر", nameEn: "Sun 14 Dec", orders: 44, revenue: 11230, note: "عادي", noteEn: "Normal" },
    { name: "الاثنين 15 ديسمبر", nameEn: "Mon 15 Dec", orders: 41, revenue: 10410, note: "عادي", noteEn: "Normal" },
    { name: "الثلاثاء 16 ديسمبر", nameEn: "Tue 16 Dec", orders: 47, revenue: 12180, note: "عرض واتساب", noteEn: "WhatsApp offer" },
  ],
  products: [
    { name: "بن مختص إثيوبي 500جم", nameEn: "Ethiopian Coffee 500g", orders: 860, revenue: 361200, note: "الأعلى مبيعًا", noteEn: "Best seller" },
    { name: "سماعات بلوتوث بلس", nameEn: "Bluetooth Headphones Plus", orders: 542, revenue: 1029258, note: "مخزون منخفض", noteEn: "Low stock" },
    { name: "عطر عود ملكي", nameEn: "Royal Oud Perfume", orders: 411, revenue: 678150, note: "عادي", noteEn: "Normal" },
    { name: "قميص كتان صيفي", nameEn: "Summer Linen Shirt", orders: 318, revenue: 238182, note: "موسمي", noteEn: "Seasonal" },
  ],
  customers: [
    { name: "القاهرة", nameEn: "Cairo", orders: 512, revenue: 148200, note: "أعلى مدينة", noteEn: "Top city" },
    { name: "الجيزة", nameEn: "Giza", orders: 388, revenue: 104600, note: "نمو سريع", noteEn: "Fast growing" },
    { name: "الإسكندرية", nameEn: "Alexandria", orders: 214, revenue: 58900, note: "عادي", noteEn: "Normal" },
    { name: "المنصورة", nameEn: "Mansoura", orders: 96, revenue: 24100, note: "جديدة", noteEn: "Emerging" },
  ],
  finance: [
    { name: "بطاقات (فيزا/ميزة)", nameEn: "Cards (Visa/Meeza)", orders: 640, revenue: 186400, note: "رسوم 2.5٪", noteEn: "2.5% fees" },
    { name: "محافظ موبايل", nameEn: "Mobile wallets", orders: 402, revenue: 98400, note: "رسوم 1.5٪", noteEn: "1.5% fees" },
    { name: "كاش عند الاستلام", nameEn: "Cash on delivery", orders: 242, revenue: 58100, note: "تحصيل مندوب", noteEn: "Courier collection" },
  ],
};
const reportQuery = ref("");
const reportRows = computed(() => {
  const q = reportQuery.value.trim().toLowerCase();
  const rows = REPORT_ROWS[report.value.type] ?? [];
  return q ? rows.filter((r) => `${r.name} ${r.nameEn}`.toLowerCase().includes(q)) : rows;
});
const reportTotals = computed(() => ({
  orders: reportRows.value.reduce((s, r) => s + r.orders, 0),
  revenue: reportRows.value.reduce((s, r) => s + r.revenue, 0),
}));
const reportProgress = ref<number | null>(null);
const generatedReports = ref<Array<{ id: string; name: string; format: string; at: Date }>>([]);
let reportTimer: ReturnType<typeof setInterval> | undefined;
onBeforeUnmount(() => clearInterval(reportTimer));
function generateReport() {
  errors.value = [];
  if (report.value.preset === "custom") {
    if (!report.value.from || !report.value.to || report.value.from > report.value.to)
      err("rep-from", "Date range", "الفترة", "Start date must be before end date", "تاريخ البداية لازم يكون قبل النهاية");
  }
  if (errors.value.length) return failValidation();
  reportProgress.value = 0;
  clearInterval(reportTimer);
  reportTimer = setInterval(() => {
    reportProgress.value = Math.min(100, (reportProgress.value ?? 0) + 11);
    if (reportProgress.value >= 100) {
      clearInterval(reportTimer);
      reportProgress.value = null;
      const typeLabel = REPORT_TYPES.value.find((t) => t.value === report.value.type)?.label ?? report.value.type;
      generatedReports.value = [
        { id: uid(), name: typeLabel, format: report.value.format.toUpperCase(), at: new Date() },
        ...generatedReports.value,
      ].slice(0, 5);
      void runSubmit({ kind: "reports", values: { ...report.value } }, {
        title: tr("Report ready", "التقرير جاهز"),
        hint: tr("Download it below, or generate another.", "نزّله من تحت، أو اعمل واحد تاني."),
      });
    }
  }, 110);
}
function downloadReport(format: string) {
  if (format.toLowerCase() !== "csv") {
    /* XLSX/PDF rendering belongs to the host backend — hand it over. */
    emit("action", `export:${format.toLowerCase()}`, { ...report.value });
    push({ title: tr(`${format} export requested`, `اتطلب تصدير ${format}`), tone: "info",
           hint: tr("Your backend generates this format; CSV downloads instantly here.",
                    "الخادم بتاعك بيولّد الصيغة دي؛ CSV بيتنزّل هنا على طول.") });
    return;
  }
  const rows = reportRows.value.map((r) => ({
    [tr("Name", "الاسم")]: tr(r.nameEn, r.name),
    [tr("Orders", "الطلبات")]: r.orders,
    [`${tr("Revenue", "الإيراد")} (${props.currency})`]: r.revenue,
    [tr("Note", "ملحوظة")]: tr(r.noteEn, r.note),
  }));
  if (report.value.includeTotals)
    rows.push({ [tr("Name", "الاسم")]: tr("Total", "الإجمالي"),
                [tr("Orders", "الطلبات")]: reportTotals.value.orders,
                [`${tr("Revenue", "الإيراد")} (${props.currency})`]: reportTotals.value.revenue,
                [tr("Note", "ملحوظة")]: "" });
  download(`gridui-report-${report.value.type}.csv`, toCsv(rows), "text/csv;charset=utf-8");
  emit("action", "export:csv", { ...report.value });
  push({ title: tr("CSV downloaded", "اتنزّل ملف CSV") });
}

/* ---------------------------------------------------------------- settings */
type SettingsTab = "profile" | "notifications" | "security" | "billing" | "team" | "danger";
const settingsTab = ref<SettingsTab>("profile");
const SETTINGS_TABS = computed<Array<{ value: SettingsTab; label: string; icon: LucideIcon }>>(() => [
  { value: "profile", label: tr("Profile", "الملف الشخصي"), icon: User },
  { value: "notifications", label: tr("Notifications", "الإشعارات"), icon: Bell },
  { value: "security", label: tr("Security", "الأمان"), icon: ShieldCheck },
  { value: "billing", label: tr("Billing", "الفوترة"), icon: Receipt },
  { value: "team", label: tr("Team", "الفريق"), icon: Users },
  { value: "danger", label: tr("Danger zone", "منطقة الخطر"), icon: AlertTriangle },
]);
const tabButtons = ref<HTMLButtonElement[]>([]);
function onTabKey(e: KeyboardEvent, i: number) {
  const rtl = dir.value === "rtl";
  let next: number | null = null;
  if (e.key === "ArrowRight") next = i + (rtl ? -1 : 1);
  else if (e.key === "ArrowLeft") next = i + (rtl ? 1 : -1);
  else if (e.key === "Home") next = 0;
  else if (e.key === "End") next = SETTINGS_TABS.value.length - 1;
  if (next === null) return;
  e.preventDefault();
  const idx = (next + SETTINGS_TABS.value.length) % SETTINGS_TABS.value.length;
  settingsTab.value = SETTINGS_TABS.value[idx].value;
  void nextTick(() => tabButtons.value[idx]?.focus());
}
const profile = ref({ name: "محمد هارون", email: "mohamed@example.com", phone: "0100 123 4567", role: "owner" });
const notif = ref({
  newOrderEmail: true, newOrderWhatsApp: true, lowStock: true,
  weeklyReport: false, marketing: false, payout: true,
});
const security = ref({ current: "", next: "", confirm: "", twoFactor: true });
const sessions = ref([
  { id: "s1", device: tr("This device — Chrome, Cairo", "الجهاز ده — كروم، القاهرة"), icon: Monitor, current: true },
  { id: "s2", device: tr("Android app — Giza", "تطبيق أندرويد — الجيزة"), icon: Smartphone, current: false },
  { id: "s3", device: tr("Safari — Alexandria", "سفاري — الإسكندرية"), icon: Monitor, current: false },
]);
const team = ref([
  { id: "m1", name: "محمد هارون", nameEn: "Mohamed Haroun", email: "mohamed@example.com", role: "owner" },
  { id: "m2", name: "سارة محمود", nameEn: "Sara Mahmoud", email: "sara@example.com", role: "admin" },
  { id: "m3", name: "كريم سامي", nameEn: "Karim Samy", email: "karim@example.com", role: "sales" },
]);
const inviteEmail = ref("");
const dangerConfirm = ref("");
const usage = computed(() => [
  { label: tr("Products", "المنتجات"), used: 342, limit: 500 },
  { label: tr("Orders this month", "طلبات الشهر"), used: 1284, limit: 2000 },
  { label: tr("Team seats", "مقاعد الفريق"), used: team.value.length, limit: 5 },
]);
const invoices = [
  { id: "INV-2026-12", date: "2026-12-01", amount: 499, status: "paid" as StatusKey },
  { id: "INV-2026-11", date: "2026-11-01", amount: 499, status: "paid" as StatusKey },
  { id: "INV-2026-10", date: "2026-10-01", amount: 399, status: "paid" as StatusKey },
];
function saveSettings(section: SettingsTab, values: Record<string, unknown>) {
  void runSubmit({ kind: "settings", section, values }, {
    title: tr("Saved", "اتحفظ"),
    hint: tr("Your changes are live.", "تعديلاتك بقت شغالة."),
  });
}
function submitProfile() {
  errors.value = [];
  if (profile.value.name.trim().length < 3)
    err("set-name", "Name", "الاسم", "Write your name", "اكتب اسمك");
  if (!EMAIL_RE.test(profile.value.email.trim()))
    err("set-email", "Email", "البريد الإلكتروني", "Enter a valid email address", "ادخل بريد إلكتروني صحيح");
  if (errors.value.length) return failValidation();
  saveSettings("profile", { ...profile.value });
}
function submitPassword() {
  errors.value = [];
  if (!security.value.current)
    err("set-current-pw", "Current password", "كلمة المرور الحالية", "Enter your current password", "ادخل كلمة المرور الحالية");
  if (security.value.next.length < 8)
    err("set-next-pw", "New password", "كلمة المرور الجديدة", "At least 8 characters", "8 حروف على الأقل");
  if (security.value.next !== security.value.confirm)
    err("set-confirm-pw", "Confirm password", "تأكيد كلمة المرور", "Passwords don't match", "كلمتين المرور مش زي بعض");
  if (errors.value.length) return failValidation();
  saveSettings("security", { twoFactor: security.value.twoFactor });
  security.value.current = ""; security.value.next = ""; security.value.confirm = "";
}
function inviteMember() {
  if (!EMAIL_RE.test(inviteEmail.value.trim())) {
    push({ title: tr("Enter a valid email to invite", "ادخل بريد صحيح للدعوة"), tone: "danger" });
    return;
  }
  team.value = [...team.value, {
    id: uid(), name: inviteEmail.value.split("@")[0], nameEn: inviteEmail.value.split("@")[0],
    email: inviteEmail.value.trim(), role: "sales",
  }];
  emit("action", "settings:invite", inviteEmail.value.trim());
  push({ title: tr(`Invite sent to ${inviteEmail.value.trim()}`, `اتتبعتت دعوة لـ ${inviteEmail.value.trim()}`) });
  inviteEmail.value = "";
}
const dangerReady = computed(() => ["DELETE", "حذف"].includes(dangerConfirm.value.trim()));
</script>

<template>
  <GuiRoot :lang="lang" :dir="dir" class="min-w-0 max-w-full" data-app-suite :data-kind="kind">
    <GuiCard class="min-w-0 overflow-hidden">
      <!-- header -->
      <div class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 px-4 pb-3 pt-4 sm:px-5">
        <span class="grid size-10 flex-none place-items-center rounded-xl"
          style="background: var(--gui-brand-soft); color: var(--gui-brand-strong)" aria-hidden="true">
          <component :is="meta.icon" :size="19" />
        </span>
        <div class="me-auto grid min-w-0 leading-tight">
          <h3 class="truncate text-base font-bold">{{ heading }}</h3>
          <p class="text-[13px] leading-relaxed gui-muted">{{ subheading }}</p>
        </div>
        <span v-if="kind === 'multi-step' && state === 'ready' && !done" class="gui-tag">
          {{ tr(`Step ${msStep + 1} of 4`, `خطوة ${fmtNum(msStep + 1, lang)} من ${fmtNum(4, lang)}`) }}
        </span>
        <SegmentedControl v-if="kind === 'dashboard' && state === 'ready'" v-model="dashPeriod"
          class="[&>button]:min-h-9! [&>button]:px-3! [&>button]:py-1! [&>button]:text-[13px]!"
          :label="tr('Period', 'الفترة')"
          :options="[
            { value: 'today', label: tr('Today', 'النهارده') },
            { value: 'week', label: tr('Week', 'الأسبوع') },
            { value: 'month', label: tr('Month', 'الشهر') },
          ]" />
      </div>

      <div class="grid min-w-0 gap-5 px-4 pb-5 sm:px-5">
        <!-- host-driven states -->
        <AsyncBoundary v-if="state === 'loading' || state === 'empty' || state === 'error'"
          :state="state" :lang="lang" retryable
          :empty-title="tr('Nothing here yet', 'لسه مفيش حاجة هنا')"
          :empty-hint="tr('When there is data, it will show up here.', 'أول ما يبقى فيه بيانات هتظهر هنا.')"
          @retry="emit('retry')">
          <template #emptyAction>
            <GuiButton size="sm" @click="emit('action', 'empty-action')">
              <Plus :size="15" aria-hidden="true" />{{ tr("Add the first one", "ضيف أول واحد") }}
            </GuiButton>
          </template>
        </AsyncBoundary>

        <!-- success (host-driven or after a form submit) -->
        <div v-else-if="state === 'success' || done" class="grid place-items-center gap-3 py-8 text-center" role="status">
          <span class="gui-pop grid size-16 place-items-center rounded-full"
            style="background: var(--gui-success-soft); color: var(--gui-success)">
            <CheckCircle2 :size="30" aria-hidden="true" />
          </span>
          <h4 class="text-lg font-extrabold">{{ done?.title ?? tr("All done", "خلصت على خير") }}</h4>
          <p class="max-w-sm text-sm leading-relaxed gui-muted">
            {{ done?.hint ?? tr("Everything went through successfully.", "كل حاجة تمت بنجاح.") }}
          </p>
          <div class="flex flex-wrap justify-center gap-2">
            <GuiButton variant="ghost" @click="done = null; emit('action', 'success:again')">
              <RotateCcw :size="15" aria-hidden="true" />{{ tr("Back to the form", "ارجع للنموذج") }}
            </GuiButton>
            <GuiButton @click="emit('action', 'success:continue')">
              {{ tr("Continue", "كمّل") }}
              <ArrowLeft v-if="dir === 'rtl'" :size="15" aria-hidden="true" />
              <ArrowRight v-else :size="15" aria-hidden="true" />
            </GuiButton>
          </div>
        </div>

        <template v-else>
          <p v-if="bannerError" role="alert" class="flex items-start gap-2 rounded-[.85rem] px-4 py-3 text-sm font-bold"
            style="background: var(--gui-danger-soft); color: var(--gui-danger)">
            <AlertTriangle :size="16" aria-hidden="true" class="mt-0.5 flex-none" />{{ bannerError }}
          </p>
          <ErrorSummary v-if="errors.length" :key="submitCount" :lang="lang" :errors="errors" auto-focus />

          <!-- ================================================= register -->
          <form v-if="kind === 'register'" class="mx-auto grid w-full max-w-md gap-4" novalidate @submit.prevent="submitRegister">
            <GuiField :label="tr('Full name', 'الاسم بالكامل')" required :html-for="fid('reg-name')" :error="errorFor('reg-name')">
              <span class="relative block">
                <User :size="16" aria-hidden="true" class="absolute top-1/2 -translate-y-1/2" style="inset-inline-start:.7rem;color:var(--gui-faint)" />
                <input :id="fid('reg-name')" v-model="reg.name" class="gui-input" autocomplete="name"
                  :aria-invalid="!!errorFor('reg-name')" style="padding-inline-start:2.3rem"
                  :placeholder="tr('e.g. Ahmed El-Shazly', 'مثال: أحمد الشاذلي')" />
              </span>
            </GuiField>
            <GuiField :label="tr('Email', 'البريد الإلكتروني')" required :html-for="fid('reg-email')" :error="errorFor('reg-email')">
              <span class="relative block">
                <Mail :size="16" aria-hidden="true" class="absolute top-1/2 -translate-y-1/2" style="inset-inline-start:.7rem;color:var(--gui-faint)" />
                <input :id="fid('reg-email')" v-model="reg.email" type="email" class="gui-input" autocomplete="email"
                  dir="ltr" :aria-invalid="!!errorFor('reg-email')"
                  :style="{ [dir === 'rtl' ? 'paddingInlineEnd' : 'paddingInlineStart']: '2.3rem', textAlign: dir === 'rtl' ? 'right' : 'left' }"
                  placeholder="you@store.com" />
              </span>
            </GuiField>
            <GuiField :label="tr('Mobile (WhatsApp)', 'رقم الموبايل (واتساب)')" required :html-for="fid('reg-phone')"
              :error="errorFor('reg-phone')"
              :hint="tr('We send order alerts here — Egyptian numbers only for now.', 'هنبعت تنبيهات الطلبات هنا — أرقام مصرية بس حاليًا.')">
              <span class="relative block">
                <Phone :size="16" aria-hidden="true" class="absolute top-1/2 -translate-y-1/2" style="inset-inline-start:.7rem;color:var(--gui-faint)" />
                <input :id="fid('reg-phone')" v-model="reg.phone" type="tel" inputmode="tel" class="gui-input"
                  autocomplete="tel" dir="ltr" :aria-invalid="!!errorFor('reg-phone')"
                  :style="{ [dir === 'rtl' ? 'paddingInlineEnd' : 'paddingInlineStart']: '2.3rem', textAlign: dir === 'rtl' ? 'right' : 'left' }"
                  placeholder="0100 123 4567" />
              </span>
            </GuiField>
            <GuiField :label="tr('Password', 'كلمة المرور')" required :html-for="fid('reg-password')" :error="errorFor('reg-password')">
              <span class="relative block">
                <Lock :size="16" aria-hidden="true" class="absolute top-1/2 -translate-y-1/2" style="inset-inline-start:.7rem;color:var(--gui-faint)" />
                <input :id="fid('reg-password')" v-model="reg.password" :type="regShowPw ? 'text' : 'password'"
                  class="gui-input" autocomplete="new-password" :aria-invalid="!!errorFor('reg-password')"
                  style="padding-inline-start:2.3rem;padding-inline-end:2.8rem"
                  :placeholder="tr('8+ characters', '8 حروف أو أكتر')" />
                <button type="button" class="gui-icon-btn absolute top-1/2 -translate-y-1/2"
                  style="inset-inline-end:.15rem"
                  :aria-label="regShowPw ? tr('Hide password', 'اخفي كلمة المرور') : tr('Show password', 'اعرض كلمة المرور')"
                  :aria-pressed="regShowPw" @click="regShowPw = !regShowPw">
                  <EyeOff v-if="regShowPw" :size="16" aria-hidden="true" />
                  <Eye v-else :size="16" aria-hidden="true" />
                </button>
              </span>
              <span v-if="reg.password" class="mt-1 flex items-center gap-2" aria-live="polite">
                <span class="flex flex-1 gap-1" aria-hidden="true">
                  <i v-for="i in 4" :key="i" class="h-1.5 flex-1 rounded-full"
                    :style="{ background: i <= regScore
                      ? (regScore <= 1 ? 'var(--gui-danger)' : regScore === 2 ? 'var(--gui-warning)' : 'var(--gui-success)')
                      : 'var(--gui-line)' }" />
                </span>
                <span class="text-xs font-bold gui-muted">{{ scoreLabel(regScore) }}</span>
              </span>
            </GuiField>
            <div :id="fid('reg-terms')" tabindex="-1" class="rounded-lg outline-none">
              <GuiCheckbox v-model="reg.terms" :aria-invalid="!!errorFor('reg-terms')"
                :label="tr('I agree to the terms and privacy policy', 'موافق على الشروط وسياسة الخصوصية')" />
              <p v-if="errorFor('reg-terms')" role="alert" class="px-1.5 text-[13px] font-semibold" style="color:var(--gui-danger)">
                {{ errorFor('reg-terms') }}
              </p>
            </div>
            <GuiButton type="submit" size="lg" :loading="busy" class="w-full">
              {{ busy ? tr("Creating your account…", "بنعمل حسابك…") : tr("Create account", "اعمل الحساب") }}
            </GuiButton>
            <div class="flex items-center gap-3" aria-hidden="true">
              <span class="h-px flex-1" style="background:var(--gui-line)" />
              <span class="text-xs font-bold gui-muted">{{ tr("or", "أو") }}</span>
              <span class="h-px flex-1" style="background:var(--gui-line)" />
            </div>
            <GuiButton variant="ghost" class="w-full" @click="emit('action', 'social:google')">
              <Globe :size="16" aria-hidden="true" />{{ tr("Continue with Google", "كمّل بحساب Google") }}
            </GuiButton>
            <p class="text-center text-sm gui-muted">
              {{ tr("Already have an account?", "عندك حساب أصلًا؟") }}
              <button type="button" class="min-h-11 px-1 font-extrabold" style="color:var(--gui-brand-strong)"
                @click="emit('action', 'switch:login')">{{ tr("Sign in", "سجّل دخولك") }}</button>
            </p>
          </form>

          <!-- ==================================================== login -->
          <form v-else-if="kind === 'login'" class="mx-auto grid w-full max-w-md gap-4" novalidate @submit.prevent="submitLogin">
            <GuiField :label="tr('Email or mobile', 'البريد أو رقم الموبايل')" required :html-for="fid('login-id')" :error="errorFor('login-id')">
              <span class="relative block">
                <Mail :size="16" aria-hidden="true" class="absolute top-1/2 -translate-y-1/2" style="inset-inline-start:.7rem;color:var(--gui-faint)" />
                <input :id="fid('login-id')" v-model="login.identifier" class="gui-input" autocomplete="username"
                  dir="ltr" :aria-invalid="!!errorFor('login-id')"
                  :style="{ [dir === 'rtl' ? 'paddingInlineEnd' : 'paddingInlineStart']: '2.3rem', textAlign: dir === 'rtl' ? 'right' : 'left' }"
                  :placeholder="tr('you@store.com or 0100…', 'you@store.com أو 0100…')" />
              </span>
            </GuiField>
            <GuiField :label="tr('Password', 'كلمة المرور')" required :html-for="fid('login-password')" :error="errorFor('login-password')">
              <span class="relative block">
                <Lock :size="16" aria-hidden="true" class="absolute top-1/2 -translate-y-1/2" style="inset-inline-start:.7rem;color:var(--gui-faint)" />
                <input :id="fid('login-password')" v-model="login.password" :type="loginShowPw ? 'text' : 'password'"
                  class="gui-input" autocomplete="current-password" :aria-invalid="!!errorFor('login-password')"
                  style="padding-inline-start:2.3rem;padding-inline-end:2.8rem"
                  :placeholder="tr('Your password', 'كلمة مرورك')"
                  @keydown="onCapsCheck" @keyup="onCapsCheck" />
                <button type="button" class="gui-icon-btn absolute top-1/2 -translate-y-1/2"
                  style="inset-inline-end:.15rem"
                  :aria-label="loginShowPw ? tr('Hide password', 'اخفي كلمة المرور') : tr('Show password', 'اعرض كلمة المرور')"
                  :aria-pressed="loginShowPw" @click="loginShowPw = !loginShowPw">
                  <EyeOff v-if="loginShowPw" :size="16" aria-hidden="true" />
                  <Eye v-else :size="16" aria-hidden="true" />
                </button>
              </span>
              <p v-if="capsLock" role="status" class="mt-1 flex items-center gap-1.5 text-[13px] font-bold" style="color:var(--gui-warning)">
                <AlertTriangle :size="14" aria-hidden="true" />{{ tr("Caps Lock is on", "زر Caps Lock شغال") }}
              </p>
            </GuiField>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <GuiCheckbox v-model="login.remember" :label="tr('Keep me signed in', 'خلّيني مسجّل دخولي')" />
              <button type="button" class="min-h-11 px-1 text-sm font-extrabold" style="color:var(--gui-brand-strong)"
                @click="emit('action', 'forgot-password')">{{ tr("Forgot password?", "نسيت كلمة المرور؟") }}</button>
            </div>
            <GuiButton type="submit" size="lg" :loading="busy" class="w-full">
              {{ busy ? tr("Signing in…", "بنسجّل دخولك…") : tr("Sign in", "سجّل الدخول") }}
            </GuiButton>
            <GuiButton variant="ghost" class="w-full" @click="emit('action', 'social:google')">
              <Globe :size="16" aria-hidden="true" />{{ tr("Continue with Google", "كمّل بحساب Google") }}
            </GuiButton>
            <p class="text-center text-sm gui-muted">
              {{ tr("New here?", "جديد هنا؟") }}
              <button type="button" class="min-h-11 px-1 font-extrabold" style="color:var(--gui-brand-strong)"
                @click="emit('action', 'switch:register')">{{ tr("Create an account", "اعمل حساب") }}</button>
            </p>
          </form>

          <!-- =============================================== multi-step -->
          <form v-else-if="kind === 'multi-step'" class="mx-auto grid w-full max-w-2xl gap-5" novalidate
            @submit.prevent="msStep < 3 ? msGo(msStep + 1) : submitMultiStep()">
            <div>
              <div class="flex items-center gap-1.5 sm:gap-2" role="list" :aria-label="tr('Setup steps', 'خطوات الإعداد')">
                <template v-for="(s, i) in MS_STEPS" :key="s.en">
                  <button type="button" role="listitem"
                    class="flex min-h-11 items-center gap-2 text-sm font-extrabold"
                    :style="{ color: msStep === i ? 'var(--gui-brand-strong)' : 'var(--gui-muted)' }"
                    :aria-current="msStep === i ? 'step' : undefined"
                    :aria-label="tr(`Step ${i + 1}: ${s.en}`, `خطوة ${fmtNum(i + 1, lang)}: ${s.ar}`)"
                    @click="msGo(i)">
                    <span class="grid size-7 flex-none place-items-center rounded-full text-xs"
                      :style="msStep > i
                        ? { background: 'var(--gui-success)', color: '#fff' }
                        : msStep === i
                          ? { background: 'var(--gui-brand)', color: 'var(--gui-brand-ink)' }
                          : { background: 'var(--gui-surface-2)', color: 'var(--gui-muted)' }">
                      <Check v-if="msStep > i" :size="14" aria-hidden="true" />
                      <template v-else>{{ fmtNum(i + 1, lang) }}</template>
                    </span>
                    <span class="hidden sm:inline">{{ tr(s.en, s.ar) }}</span>
                  </button>
                  <span v-if="i < 3" class="h-0.5 min-w-3 flex-1 rounded-full" aria-hidden="true"
                    :style="{ background: msStep > i ? 'var(--gui-success)' : 'var(--gui-line)' }" />
                </template>
              </div>
              <GuiProgressBar class="mt-3" :value="(msStep + 1) * 25"
                :label="tr(`Setup ${fmtPct((msStep + 1) * 25, lang)} complete`, `الإعداد اكتمل ${fmtPct((msStep + 1) * 25, lang)}`)" />
            </div>

            <section v-if="msStep === 0" class="grid gap-4 sm:grid-cols-2">
              <GuiField :label="tr('Your name', 'اسمك')" required :html-for="fid('ms-name')" :error="errorFor('ms-name')">
                <input :id="fid('ms-name')" v-model="ms.name" class="gui-input" autocomplete="name"
                  :aria-invalid="!!errorFor('ms-name')" :placeholder="tr('e.g. Sara Mahmoud', 'مثال: سارة محمود')" />
              </GuiField>
              <GuiField :label="tr('Email', 'البريد الإلكتروني')" required :html-for="fid('ms-email')" :error="errorFor('ms-email')">
                <input :id="fid('ms-email')" v-model="ms.email" type="email" class="gui-input" autocomplete="email"
                  dir="ltr" :aria-invalid="!!errorFor('ms-email')"
                  :style="{ textAlign: dir === 'rtl' ? 'right' : 'left' }" placeholder="you@store.com" />
              </GuiField>
            </section>

            <section v-else-if="msStep === 1" class="grid gap-4 sm:grid-cols-2">
              <GuiField :label="tr('Store name', 'اسم المتجر')" required :html-for="fid('ms-store')" :error="errorFor('ms-store')">
                <span class="relative block">
                  <Store :size="16" aria-hidden="true" class="absolute top-1/2 -translate-y-1/2" style="inset-inline-start:.7rem;color:var(--gui-faint)" />
                  <input :id="fid('ms-store')" v-model="ms.storeName" class="gui-input"
                    :aria-invalid="!!errorFor('ms-store')" style="padding-inline-start:2.3rem"
                    :placeholder="tr('e.g. Nile Store', 'مثال: متجر النيل')" />
                </span>
              </GuiField>
              <GuiField :label="tr('Business type', 'نوع النشاط')" :html-for="fid('ms-type')">
                <select :id="fid('ms-type')" v-model="ms.businessType" class="gui-input">
                  <option v-for="b in BUSINESS_TYPES" :key="b.value" :value="b.value">{{ b.label }}</option>
                </select>
              </GuiField>
              <GuiField :label="tr('City', 'المدينة')" required :html-for="fid('ms-city')" :error="errorFor('ms-city')"
                :hint="tr('Where you ship from — sets shipping fees.', 'المكان اللي بتشحن منه — بيحدد رسوم الشحن.')">
                <select :id="fid('ms-city')" v-model="ms.city" class="gui-input" :aria-invalid="!!errorFor('ms-city')">
                  <option value="">{{ tr("Choose a city…", "اختر المدينة…") }}</option>
                  <option v-for="c in CITIES" :key="c.en" :value="cityName(c)">{{ cityName(c) }}</option>
                </select>
              </GuiField>
            </section>

            <section v-else-if="msStep === 2" class="grid gap-4">
              <fieldset :id="fid('ms-channels')" tabindex="-1" class="grid gap-2 outline-none">
                <legend class="mb-1 text-sm font-bold">
                  {{ tr("Where do you sell?", "بتبيع فين؟") }}
                  <span style="color:var(--gui-danger)" aria-hidden="true"> *</span>
                </legend>
                <div class="grid gap-2 sm:grid-cols-2">
                  <label v-for="c in CHANNELS" :key="c.value"
                    class="gui-inset flex min-h-11 cursor-pointer items-center gap-2.5 px-3.5 py-2 text-sm font-semibold"
                    :style="ms.channels.includes(c.value)
                      ? { borderColor: 'var(--gui-brand)', background: 'var(--gui-brand-soft)' } : undefined">
                    <input v-model="ms.channels" type="checkbox" :value="c.value" class="gui-check" />
                    {{ c.label }}
                  </label>
                </div>
                <p v-if="errorFor('ms-channels')" role="alert" class="text-[13px] font-semibold" style="color:var(--gui-danger)">
                  {{ errorFor('ms-channels') }}
                </p>
              </fieldset>
              <div class="grid gap-4 sm:grid-cols-2">
                <GuiField :label="tr('Team size', 'حجم الفريق')" :html-for="fid('ms-team')">
                  <select :id="fid('ms-team')" v-model="ms.teamSize" class="gui-input">
                    <option value="1">{{ tr("Just me", "أنا بس") }}</option>
                    <option value="1-5">2–5</option>
                    <option value="6-20">6–20</option>
                    <option value="20+">20+</option>
                  </select>
                </GuiField>
                <div class="gui-inset px-4 py-2">
                  <GuiSwitch v-model="ms.notifyWhatsApp"
                    :label="tr('WhatsApp order alerts', 'تنبيهات طلبات واتساب')"
                    :hint="tr('A message for every new order', 'رسالة مع كل طلب جديد')" />
                </div>
              </div>
            </section>

            <section v-else class="grid gap-3">
              <div v-for="row in msReview" :key="row.step" class="gui-inset flex flex-wrap items-center gap-2 px-4 py-3">
                <div class="grid min-w-0 flex-1">
                  <span class="gui-eyebrow">{{ row.label }}</span>
                  <span class="break-words text-sm font-bold">{{ row.value }}</span>
                </div>
                <GuiButton variant="quiet" size="sm" @click="msGo(row.step)">{{ tr("Edit", "عدّل") }}</GuiButton>
              </div>
              <div :id="fid('ms-terms')" tabindex="-1" class="rounded-lg outline-none">
                <GuiCheckbox v-model="ms.terms" :aria-invalid="!!errorFor('ms-terms')"
                  :label="tr('I agree to the terms and privacy policy', 'موافق على الشروط وسياسة الخصوصية')" />
                <p v-if="errorFor('ms-terms')" role="alert" class="px-1.5 text-[13px] font-semibold" style="color:var(--gui-danger)">
                  {{ errorFor('ms-terms') }}
                </p>
              </div>
            </section>

            <footer class="flex flex-wrap items-center gap-2 border-t pt-4" style="border-color:var(--gui-line)">
              <GuiButton v-if="msStep > 0" variant="ghost" @click="msGo(msStep - 1)">
                <ChevronRight v-if="dir === 'rtl'" :size="15" aria-hidden="true" />
                <ChevronLeft v-else :size="15" aria-hidden="true" />
                {{ tr("Back", "رجوع") }}
              </GuiButton>
              <span class="ms-auto flex flex-wrap items-center gap-2">
                <GuiButton variant="quiet" @click="emit('cancel')">{{ tr("Cancel", "إلغاء") }}</GuiButton>
                <GuiButton v-if="msStep < 3" type="submit">
                  {{ tr("Continue", "كمّل") }}
                  <ChevronLeft v-if="dir === 'rtl'" :size="15" aria-hidden="true" />
                  <ChevronRight v-else :size="15" aria-hidden="true" />
                </GuiButton>
                <GuiButton v-else type="submit" :loading="busy">
                  <Check :size="15" aria-hidden="true" />
                  {{ busy ? tr("Setting up…", "بنجهّز…") : tr("Launch my store", "شغّل متجري") }}
                </GuiButton>
              </span>
            </footer>
          </form>

          <!-- =================================================== upload -->
          <div v-else-if="kind === 'upload'" class="mx-auto grid w-full max-w-2xl gap-4">
            <button type="button"
              class="grid place-items-center gap-2 rounded-[var(--gui-radius)] border-2 border-dashed px-4 py-8 text-center transition-colors"
              :style="dragOver
                ? { borderColor: 'var(--gui-brand)', background: 'var(--gui-brand-soft)' }
                : { borderColor: 'var(--gui-line-strong)', background: 'var(--gui-surface-2)' }"
              :aria-label="tr('Choose files to upload, or drop them here', 'اختر ملفات للرفع، أو اسحبها هنا')"
              @click="fileInput?.click()"
              @dragover.prevent="dragOver = true" @dragleave="dragOver = false" @drop.prevent="onDrop">
              <span class="grid size-14 place-items-center rounded-full"
                style="background:var(--gui-brand-soft);color:var(--gui-brand-strong)" aria-hidden="true">
                <UploadCloud :size="26" />
              </span>
              <span class="text-[15px] font-extrabold">
                {{ tr("Drag files here, or tap to choose", "اسحب الملفات هنا، أو اضغط عشان تختار") }}
              </span>
              <span class="text-[13px] gui-muted">
                {{ tr("PDF, PNG, JPG, XLSX, CSV — max 10 MB each, 8 files per batch",
                      "PDF وPNG وJPG وXLSX وCSV — 10 ميجا بالكتير للملف، 8 ملفات في المرة") }}
              </span>
            </button>
            <input ref="fileInput" type="file" multiple class="sr-only" tabindex="-1" aria-hidden="true"
              accept=".pdf,.png,.jpg,.jpeg,.xlsx,.csv"
              @change="addFiles(($event.target as HTMLInputElement).files ?? []); ($event.target as HTMLInputElement).value = ''" />

            <div v-if="files.length" class="grid gap-2">
              <div class="flex flex-wrap items-center gap-2 text-sm">
                <span class="font-extrabold">
                  {{ tr(`${files.length} file(s)`, `${fmtNum(files.length, lang)} ملف`) }}
                  <span class="gui-num font-semibold gui-muted">· {{ fmtBytes(uploadTotalSize) }}</span>
                </span>
                <span class="ms-auto flex items-center gap-2">
                  <span class="gui-num text-[13px] font-bold gui-muted" aria-live="polite">
                    {{ fmtPct(uploadOverall, lang) }}
                  </span>
                  <GuiButton variant="quiet" size="sm"
                    @click="files = files.filter((f) => f.status !== 'done'); emit('action', 'upload:clear-done')">
                    {{ tr("Clear finished", "امسح اللي خلص") }}
                  </GuiButton>
                </span>
              </div>
              <GuiProgressBar :value="uploadOverall" :label="tr('Overall upload progress', 'تقدّم الرفع الكلي')" />
              <ul class="grid gap-2" style="list-style:none;margin:0;padding:0">
                <li v-for="f in files" :key="f.id" class="gui-inset grid gap-2 px-3.5 py-3">
                  <div class="flex min-w-0 items-center gap-3">
                    <span class="grid size-10 flex-none place-items-center rounded-lg"
                      style="background:var(--gui-surface);color:var(--gui-brand-strong)" aria-hidden="true">
                      <component :is="fileIcon(f.name)" :size="18" />
                    </span>
                    <div class="grid min-w-0 flex-1 leading-tight">
                      <span class="truncate text-sm font-bold" dir="auto">{{ f.name }}</span>
                      <span class="gui-num text-xs gui-muted">{{ fmtBytes(f.size) }}</span>
                    </div>
                    <span v-if="f.status === 'done'" class="inline-flex items-center gap-1 text-[13px] font-extrabold" style="color:var(--gui-success)">
                      <CheckCircle2 :size="15" aria-hidden="true" />{{ tr("Done", "خلص") }}
                    </span>
                    <span v-else-if="f.status === 'error'" class="inline-flex items-center gap-1 text-[13px] font-extrabold" style="color:var(--gui-danger)">
                      <AlertTriangle :size="15" aria-hidden="true" />{{ tr("Failed", "فشل") }}
                    </span>
                    <span v-else class="gui-num text-[13px] font-extrabold gui-muted" aria-live="polite">
                      {{ fmtPct(f.progress, lang) }}
                    </span>
                    <GuiButton v-if="f.status === 'error'" variant="soft" size="sm" @click="retryFile(f)">
                      <RefreshCw :size="14" aria-hidden="true" />{{ tr("Retry", "حاول تاني") }}
                    </GuiButton>
                    <GuiIconButton :label="tr(`Remove ${f.name}`, `احذف ${f.name}`)" @click="removeFile(f)">
                      <Trash2 :size="16" aria-hidden="true" />
                    </GuiIconButton>
                  </div>
                  <GuiProgressBar v-if="f.status !== 'done'" :value="f.progress"
                    :tone="f.status === 'error' ? 'var(--gui-danger)' : undefined"
                    :label="tr(`Uploading ${f.name}`, `جاري رفع ${f.name}`)" />
                  <p v-if="f.status === 'error'" role="alert" class="text-[13px] font-semibold" style="color:var(--gui-danger)">
                    {{ tr("Connection dropped mid-upload. Retry — it resumes where it stopped.",
                          "الاتصال وقع في نص الرفع. حاول تاني — هيكمّل من حيث وقف.") }}
                  </p>
                </li>
              </ul>
            </div>
            <div v-else class="grid place-items-center gap-2 py-6 text-center">
              <Inbox :size="28" aria-hidden="true" style="color:var(--gui-faint)" />
              <p class="text-sm font-bold">{{ tr("No files yet", "لسه مفيش ملفات") }}</p>
              <p class="max-w-xs text-[13px] gui-muted">
                {{ tr("Add a product sheet or invoice to get started.", "ضيف ملف منتجات أو فاتورة عشان تبدأ.") }}
              </p>
            </div>

            <footer class="flex flex-wrap items-center gap-2 border-t pt-4" style="border-color:var(--gui-line)">
              <span class="text-[13px] gui-muted" aria-live="polite">
                {{ tr(`${uploadDone.length} ready to save`, `${fmtNum(uploadDone.length, lang)} جاهز للحفظ`) }}
              </span>
              <span class="ms-auto flex flex-wrap gap-2">
                <GuiButton variant="quiet" @click="emit('cancel')">{{ tr("Cancel", "إلغاء") }}</GuiButton>
                <GuiButton :loading="busy" :disabled="!uploadDone.length" @click="submitUpload">
                  {{ busy ? tr("Saving…", "بيتحفظ…") : tr("Save files", "احفظ الملفات") }}
                </GuiButton>
              </span>
            </footer>
          </div>

          <!-- ================================================== payment -->
          <form v-else-if="kind === 'payment'" class="grid gap-5 lg:grid-cols-[1fr_20rem]" novalidate @submit.prevent="submitPayment">
            <div class="grid min-w-0 content-start gap-4">
              <fieldset class="grid gap-2">
                <legend class="mb-1 text-sm font-bold">{{ tr("Payment method", "طريقة الدفع") }}</legend>
                <div class="grid grid-cols-2 gap-2" role="radiogroup" :aria-label="tr('Payment method', 'طريقة الدفع')">
                  <label v-for="m in PAY_METHODS" :key="m.value"
                    class="gui-inset grid min-h-11 cursor-pointer gap-0.5 px-3.5 py-3"
                    :style="payMethod === m.value
                      ? { borderColor: 'var(--gui-brand)', background: 'var(--gui-brand-soft)' } : undefined">
                    <span class="flex items-center gap-2">
                      <input v-model="payMethod" type="radio" :value="m.value" class="gui-check" />
                      <component :is="m.icon" :size="17" aria-hidden="true" style="color:var(--gui-brand-strong)" />
                      <span class="text-sm font-extrabold">{{ m.label }}</span>
                    </span>
                    <span class="ps-7 text-xs gui-muted">{{ m.hint }}</span>
                  </label>
                </div>
              </fieldset>

              <section v-if="payMethod === 'card'" class="grid gap-4 sm:grid-cols-2">
                <GuiField class="sm:col-span-2" :label="tr('Card number', 'رقم البطاقة')" required
                  :html-for="fid('pay-card')" :error="errorFor('pay-card')"
                  :hint="cardBrand ? cardBrand : tr('16 digits, no spaces needed', '16 رقم، من غير مسافات')">
                  <span class="relative block">
                    <CreditCard :size="16" aria-hidden="true" class="absolute top-1/2 -translate-y-1/2" style="inset-inline-start:.7rem;color:var(--gui-faint)" />
                    <input :id="fid('pay-card')" :value="card.number" class="gui-input gui-num" dir="ltr" inputmode="numeric"
                      autocomplete="cc-number" :aria-invalid="!!errorFor('pay-card')"
                      style="padding-inline-start:2.3rem;text-align:left;letter-spacing:.04em"
                      placeholder="4242 4242 4242 4242" @input="onCardNumber" />
                  </span>
                </GuiField>
                <GuiField :label="tr('Expiry (MM/YY)', 'تاريخ الانتهاء (MM/YY)')" required
                  :html-for="fid('pay-expiry')" :error="errorFor('pay-expiry')">
                  <input :id="fid('pay-expiry')" :value="card.expiry" class="gui-input gui-num" dir="ltr" inputmode="numeric"
                    autocomplete="cc-exp" :aria-invalid="!!errorFor('pay-expiry')" style="text-align:left"
                    placeholder="12/28" @input="onExpiry" />
                </GuiField>
                <GuiField label="CVC" required :html-for="fid('pay-cvc')" :error="errorFor('pay-cvc')"
                  :hint="tr('3 digits on the back', '3 أرقام على ضهر البطاقة')">
                  <input :id="fid('pay-cvc')" v-model="card.cvc" class="gui-input gui-num" dir="ltr" inputmode="numeric"
                    autocomplete="cc-csc" maxlength="4" :aria-invalid="!!errorFor('pay-cvc')" style="text-align:left"
                    placeholder="123" />
                </GuiField>
                <GuiField class="sm:col-span-2" :label="tr('Name on card', 'الاسم على البطاقة')" required
                  :html-for="fid('pay-name')" :error="errorFor('pay-name')">
                  <input :id="fid('pay-name')" v-model="card.name" class="gui-input" autocomplete="cc-name"
                    :aria-invalid="!!errorFor('pay-name')" :placeholder="tr('As printed on the card', 'زي ما هو مطبوع على البطاقة')" />
                </GuiField>
                <p class="flex items-center gap-1.5 text-[13px] gui-muted sm:col-span-2">
                  <ShieldCheck :size="15" aria-hidden="true" style="color:var(--gui-success)" />
                  {{ tr("Encrypted end-to-end. Try test card 4242 4242 4242 4242.",
                        "مشفر من الطرف للطرف. جرّب بطاقة الاختبار 4242 4242 4242 4242.") }}
                </p>
              </section>

              <section v-else-if="payMethod === 'wallet'" class="grid gap-4 sm:grid-cols-2">
                <GuiField :label="tr('Wallet provider', 'مزود المحفظة')" :html-for="fid('pay-provider')">
                  <select :id="fid('pay-provider')" v-model="wallet.provider" class="gui-input">
                    <option value="vodafone">{{ tr("Vodafone Cash", "فودافون كاش") }}</option>
                    <option value="orange">{{ tr("Orange Cash", "أورانج كاش") }}</option>
                    <option value="etisalat">{{ tr("e& money (Etisalat)", "e& money (اتصالات)") }}</option>
                    <option value="we">{{ tr("WE Pay", "وي باي") }}</option>
                  </select>
                </GuiField>
                <GuiField :label="tr('Wallet number', 'رقم المحفظة')" required
                  :html-for="fid('pay-wallet-phone')" :error="errorFor('pay-wallet-phone')"
                  :hint="tr('We send a confirmation request to this number.', 'هنبعت طلب تأكيد للرقم ده.')">
                  <input :id="fid('pay-wallet-phone')" v-model="wallet.phone" type="tel" inputmode="tel" class="gui-input"
                    autocomplete="tel" dir="ltr" :aria-invalid="!!errorFor('pay-wallet-phone')"
                    :style="{ textAlign: dir === 'rtl' ? 'right' : 'left' }" placeholder="0100 123 4567" />
                </GuiField>
              </section>

              <section v-else-if="payMethod === 'cod'" class="gui-inset grid gap-1.5 p-4">
                <p class="flex items-center gap-2 text-sm font-extrabold">
                  <Banknote :size="17" aria-hidden="true" style="color:var(--gui-brand-strong)" />
                  {{ tr("Pay the courier in cash", "ادفع للمندوب كاش") }}
                </p>
                <p class="text-sm leading-relaxed gui-muted">
                  {{ tr(`Have ${money(payTotal)} ready. A 25 EGP collection fee is included. Please keep your phone reachable on delivery day.`,
                        `جهّز ${money(payTotal)}. رسوم تحصيل 25 ج.م محسوبة. خلي موبايلك متاح يوم التوصيل.`) }}
                </p>
              </section>

              <section v-else class="gui-inset grid gap-2.5 p-4">
                <p class="flex items-center gap-2 text-sm font-extrabold">
                  <Landmark :size="17" aria-hidden="true" style="color:var(--gui-brand-strong)" />
                  {{ tr("Transfer to", "حوّل على") }}
                </p>
                <div v-for="row in [
                  { label: tr('Bank', 'البنك'), value: tr('National Bank of Egypt', 'البنك الأهلي المصري') },
                  { label: 'IBAN', value: 'EG38 0003 0001 2345 6789 0123 456' },
                  { label: tr('Reference', 'المرجع'), value: payReference },
                ]" :key="row.label" class="flex flex-wrap items-center gap-2 text-sm">
                  <span class="w-20 flex-none gui-muted">{{ row.label }}</span>
                  <span class="gui-num min-w-0 flex-1 break-all font-bold" dir="ltr" style="text-align:start">{{ row.value }}</span>
                  <GuiButton variant="quiet" size="sm" @click="copyText(row.value, row.label)">
                    <Copy :size="14" aria-hidden="true" />{{ tr("Copy", "انسخ") }}
                  </GuiButton>
                </div>
                <p class="text-[13px] leading-relaxed gui-muted">
                  {{ tr("Put the reference in the transfer note so we can match it fast.",
                        "حط المرجع في ملحوظة التحويل عشان نطابقه بسرعة.") }}
                </p>
              </section>
            </div>

            <aside class="gui-inset grid content-start gap-3 self-start p-5" :aria-label="tr('Order summary', 'ملخص الطلب')">
              <h4 class="font-extrabold">{{ tr("Order summary", "ملخص الطلب") }}</h4>
              <div class="flex gap-2">
                <label class="sr-only" :for="fid('pay-discount')">{{ tr("Discount code", "كود الخصم") }}</label>
                <input :id="fid('pay-discount')" v-model="discount" class="gui-input min-w-0 flex-1" dir="ltr"
                  :placeholder="tr('Discount code', 'كود الخصم')" :aria-invalid="!!discountError"
                  @keydown.enter.prevent="applyDiscount" />
                <GuiButton variant="ghost" :disabled="!discount.trim()" @click="applyDiscount">
                  {{ tr("Apply", "طبّق") }}
                </GuiButton>
              </div>
              <p v-if="discountError" role="alert" class="text-[13px] font-semibold" style="color:var(--gui-danger)">{{ discountError }}</p>
              <p v-else-if="discountApplied" role="status" class="flex items-center gap-1.5 text-[13px] font-bold" style="color:var(--gui-success)">
                <CheckCircle2 :size="14" aria-hidden="true" />{{ tr("WELCOME10 applied", "اتطبق WELCOME10") }}
              </p>
              <div v-for="line in orderLines" :key="line.label" class="flex items-baseline gap-2 text-sm">
                <span class="gui-muted">{{ line.label }}</span>
                <span aria-hidden="true" class="mx-1 flex-1 border-b border-dotted" style="border-color:var(--gui-line-strong)" />
                <span class="gui-num font-bold">{{ line.value }}</span>
              </div>
              <div class="flex items-baseline justify-between border-t pt-3 text-base font-extrabold" style="border-color:var(--gui-line)">
                <span>{{ tr("Total", "الإجمالي") }}</span>
                <span class="gui-num" aria-live="polite">{{ money(payTotal) }}</span>
              </div>
              <GuiButton type="submit" size="lg" :loading="busy" class="w-full">
                <Lock :size="15" aria-hidden="true" />
                {{ busy ? tr("Processing…", "بنعالج…")
                  : payMethod === 'cod' ? tr("Place order", "أكّد الطلب")
                  : payMethod === 'transfer' ? tr("I sent the transfer", "بعتّ التحويل")
                  : tr(`Pay ${money(payTotal)}`, `ادفع ${money(payTotal)}`) }}
              </GuiButton>
              <GuiButton variant="quiet" class="w-full" @click="emit('cancel')">{{ tr("Cancel", "إلغاء") }}</GuiButton>
            </aside>
          </form>

          <!-- ============================================ settings-form -->
          <form v-else-if="kind === 'settings-form'" class="grid gap-5" novalidate @submit.prevent="submitSettingsForm">
            <section class="grid gap-4">
              <h4 class="gui-eyebrow">{{ tr("Store identity", "هوية المتجر") }}</h4>
              <div class="flex flex-wrap items-center gap-3">
                <GuiAvatar :name="sf.storeName || '?'" :size="52" />
                <div class="grid min-w-0 flex-1">
                  <span class="truncate text-sm font-extrabold">{{ sf.storeName || tr("Your store", "متجرك") }}</span>
                  <span class="truncate text-[13px] gui-muted" dir="ltr" style="text-align:start">
                    gridui.example/{{ sf.slug || "…" }}
                  </span>
                  <span v-if="sf.logoName" class="truncate text-xs gui-muted">{{ sf.logoName }}</span>
                </div>
                <label class="gui-btn gui-btn-ghost gui-btn-sm cursor-pointer">
                  <UploadCloud :size="15" aria-hidden="true" />{{ tr("Upload logo", "ارفع شعار") }}
                  <input type="file" accept="image/*" class="sr-only" @change="onLogo" />
                </label>
              </div>
              <div class="grid gap-4 sm:grid-cols-2">
                <GuiField :label="tr('Store name', 'اسم المتجر')" required :html-for="fid('sf-name')" :error="errorFor('sf-name')">
                  <input :id="fid('sf-name')" v-model="sf.storeName" class="gui-input" :aria-invalid="!!errorFor('sf-name')" />
                </GuiField>
                <GuiField :label="tr('Store link', 'رابط المتجر')" required :html-for="fid('sf-slug')" :error="errorFor('sf-slug')">
                  <span class="flex" dir="ltr">
                    <span class="gui-inset grid flex-none place-items-center rounded-e-none px-2.5 text-[13px] font-bold gui-muted"
                      style="border-inline-end:0">gridui.example/</span>
                    <input :id="fid('sf-slug')" v-model="sf.slug" class="gui-input" style="border-start-start-radius:0;border-end-start-radius:0;text-align:left"
                      autocomplete="off" :aria-invalid="!!errorFor('sf-slug') || slugState === 'taken'"
                      placeholder="nile-store" />
                  </span>
                  <span v-if="slugState === 'checking'" role="status" class="mt-1 block text-[13px] gui-muted">
                    {{ tr("Checking availability…", "بنراجع التوفر…") }}
                  </span>
                  <span v-else-if="slugState === 'ok'" role="status" class="mt-1 flex items-center gap-1 text-[13px] font-bold" style="color:var(--gui-success)">
                    <CheckCircle2 :size="14" aria-hidden="true" />{{ tr("Available", "متاح") }}
                  </span>
                  <span v-else-if="slugState === 'taken'" role="alert" class="mt-1 block text-[13px] font-bold" style="color:var(--gui-danger)">
                    {{ tr("Taken — try adding your city, e.g. nile-store-cairo", "محجوز — جرّب تضيف مدينتك، زي nile-store-cairo") }}
                  </span>
                </GuiField>
                <GuiField :label="tr('Contact email', 'بريد التواصل')" required :html-for="fid('sf-email')" :error="errorFor('sf-email')">
                  <input :id="fid('sf-email')" v-model="sf.email" type="email" class="gui-input" dir="ltr"
                    :aria-invalid="!!errorFor('sf-email')"
                    :style="{ textAlign: dir === 'rtl' ? 'right' : 'left' }" />
                </GuiField>
                <GuiField :label="tr('WhatsApp number', 'رقم واتساب')" required :html-for="fid('sf-phone')" :error="errorFor('sf-phone')">
                  <input :id="fid('sf-phone')" v-model="sf.phone" type="tel" inputmode="tel" class="gui-input" dir="ltr"
                    :aria-invalid="!!errorFor('sf-phone')"
                    :style="{ textAlign: dir === 'rtl' ? 'right' : 'left' }" />
                </GuiField>
              </div>
              <GuiField :label="tr('Short bio', 'نبذة قصيرة')" :html-for="fid('sf-bio')" :error="errorFor('sf-bio')">
                <textarea :id="fid('sf-bio')" v-model="sf.bio" class="gui-input" rows="2" maxlength="200"
                  :aria-invalid="!!errorFor('sf-bio')"
                  :placeholder="tr('One line customers see on your store page…', 'سطر واحد العميل يشوفه على صفحة متجرك…')" />
                <span class="gui-num mt-1 block text-end text-xs gui-muted" aria-live="polite">
                  {{ fmtNum(sf.bio.length, lang) }}/{{ fmtNum(160, lang) }}
                </span>
              </GuiField>
            </section>

            <section class="grid gap-4 border-t pt-5" style="border-color:var(--gui-line)">
              <h4 class="gui-eyebrow">{{ tr("Region & language", "المنطقة واللغة") }}</h4>
              <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <GuiField :label="tr('City', 'المدينة')" :html-for="fid('sf-city')">
                  <select :id="fid('sf-city')" v-model="sf.city" class="gui-input">
                    <option v-for="c in CITIES" :key="c.en" :value="c.ar">{{ cityName(c) }}</option>
                  </select>
                </GuiField>
                <GuiField :label="tr('Currency', 'العملة')" :html-for="fid('sf-currency')">
                  <select :id="fid('sf-currency')" v-model="sf.currency" class="gui-input">
                    <option value="EGP">{{ tr("Egyptian pound (EGP)", "جنيه مصري (EGP)") }}</option>
                    <option value="SAR">{{ tr("Saudi riyal (SAR)", "ريال سعودي (SAR)") }}</option>
                    <option value="AED">{{ tr("UAE dirham (AED)", "درهم إماراتي (AED)") }}</option>
                    <option value="USD">{{ tr("US dollar (USD)", "دولار أمريكي (USD)") }}</option>
                  </select>
                </GuiField>
                <GuiField :label="tr('Timezone', 'المنطقة الزمنية')" :html-for="fid('sf-tz')">
                  <select :id="fid('sf-tz')" v-model="sf.timezone" class="gui-input">
                    <option value="Africa/Cairo">Africa/Cairo</option>
                    <option value="Asia/Riyadh">Asia/Riyadh</option>
                    <option value="Asia/Dubai">Asia/Dubai</option>
                    <option value="UTC">UTC</option>
                  </select>
                </GuiField>
                <div class="grid content-start gap-1.5">
                  <span class="text-sm font-bold">{{ tr("Store language", "لغة المتجر") }}</span>
                  <SegmentedControl v-model="sf.language" class="w-full [&>button]:flex-1"
                    :label="tr('Store language', 'لغة المتجر')"
                    :options="[{ value: 'ar', label: 'العربية' }, { value: 'en', label: 'English' }]" />
                </div>
              </div>
              <div class="grid gap-3 sm:grid-cols-3">
                <div class="gui-inset px-4 py-2">
                  <GuiSwitch v-model="sf.publicStore" :label="tr('Store is public', 'المتجر ظاهر للعملاء')"
                    :hint="tr('Off = maintenance mode', 'مقفول = وضع صيانة')" />
                </div>
                <div class="gui-inset px-4 py-2">
                  <GuiSwitch v-model="sf.notifyOrders" :label="tr('New-order alerts', 'تنبيهات الطلبات الجديدة')" />
                </div>
                <div class="gui-inset px-4 py-2">
                  <GuiSwitch v-model="sf.notifyLowStock" :label="tr('Low-stock alerts', 'تنبيهات نقص المخزون')" />
                </div>
              </div>
            </section>

            <footer class="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-2 border-t px-4 py-3 sm:-mx-5 sm:px-5"
              style="border-color:var(--gui-line);background:var(--gui-surface)">
              <span v-if="sfDirty" role="status" class="inline-flex items-center gap-1.5 text-sm font-bold" style="color:var(--gui-warning)">
                <span class="gui-dot gui-dot-pulse" style="background:currentColor" aria-hidden="true" />
                {{ tr("Unsaved changes", "فيه تعديلات لسه ما اتحفظتش") }}
              </span>
              <span v-else class="inline-flex items-center gap-1.5 text-sm font-semibold gui-muted">
                <CheckCircle2 :size="15" aria-hidden="true" style="color:var(--gui-success)" />
                {{ tr("All saved", "كله محفوظ") }}
              </span>
              <span class="ms-auto flex flex-wrap gap-2">
                <GuiButton variant="ghost" :disabled="!sfDirty" @click="discardSettingsForm">
                  {{ tr("Discard", "تجاهل") }}
                </GuiButton>
                <GuiButton type="submit" :loading="busy" :disabled="!sfDirty && !errors.length">
                  {{ busy ? tr("Saving…", "بيتحفظ…") : tr("Save settings", "احفظ الإعدادات") }}
                </GuiButton>
              </span>
            </footer>
          </form>

          <!-- ================================================ dashboard -->
          <div v-else-if="kind === 'dashboard'" class="grid gap-4">
            <dl class="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
              <div v-for="kpi in dash.kpis" :key="kpi.en" class="gui-inset grid gap-1 px-4 py-3.5">
                <dt class="flex items-center gap-1.5 text-xs font-bold gui-muted">
                  <component :is="kpi.icon" :size="14" aria-hidden="true" style="color:var(--gui-brand-strong)" />
                  {{ tr(kpi.en, kpi.ar) }}
                </dt>
                <dd class="flex flex-wrap items-baseline gap-x-2">
                  <span class="gui-num text-xl font-extrabold">{{ kpi.value }}</span>
                  <span class="inline-flex items-center gap-0.5 text-xs font-extrabold"
                    :style="{ color: kpi.delta >= 0 ? 'var(--gui-success)' : 'var(--gui-danger)' }">
                    <TrendingUp v-if="kpi.delta >= 0" :size="13" aria-hidden="true" />
                    <TrendingDown v-else :size="13" aria-hidden="true" />
                    <span class="gui-num">{{ fmtPct(Math.abs(kpi.delta), lang) }}</span>
                    <span class="sr-only">{{ kpi.delta >= 0 ? tr("up", "زيادة") : tr("down", "نقصان") }}</span>
                  </span>
                </dd>
              </div>
            </dl>

            <section class="gui-inset grid gap-3 p-4 sm:p-5" :aria-label="tr('Revenue chart', 'رسم الإيرادات')">
              <div class="flex flex-wrap items-baseline gap-2">
                <h4 class="font-extrabold">{{ tr("Revenue", "الإيرادات") }}</h4>
                <span class="gui-num text-sm font-bold gui-muted">{{ money(dashTotal) }}</span>
                <span class="ms-auto text-[13px] gui-muted" aria-live="polite">
                  <template v-if="dashBar !== null">
                    {{ tr(dash.bars[dashBar].en, dash.bars[dashBar].ar) }} ·
                    <span class="gui-num font-extrabold" style="color:var(--gui-brand-strong)">
                      {{ money(dash.bars[dashBar].value) }}
                    </span>
                  </template>
                  <template v-else>{{ tr("Tap or tab through the bars", "اضغط على الأعمدة أو تنقّل بينها بالكيبورد") }}</template>
                </span>
              </div>
              <div class="flex h-40 items-end gap-1.5 sm:gap-3" role="group"
                :aria-label="tr('Revenue per period — each bar is a button', 'الإيراد لكل فترة — كل عمود زر')">
                <button v-for="(bar, i) in dash.bars" :key="bar.en" type="button"
                  class="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5 rounded-lg px-0.5"
                  :aria-label="`${tr(bar.en, bar.ar)}: ${money(bar.value)}`"
                  :aria-pressed="dashBar === i"
                  @click="dashBar = dashBar === i ? null : i"
                  @focus="dashBar = i" @mouseenter="dashBar = i">
                  <span class="gui-num text-[11px] font-bold transition-opacity"
                    :style="{ opacity: dashBar === i ? 1 : 0, color: 'var(--gui-brand-strong)' }" aria-hidden="true">
                    {{ fmtNum(Math.round(bar.value / 100) / 10, lang) }}k
                  </span>
                  <span class="w-full max-w-14 rounded-t-lg transition-all"
                    :style="{
                      height: `${Math.max(6, (bar.value / dashMax) * 72)}%`,
                      background: dashBar === i
                        ? 'var(--gui-brand)'
                        : 'color-mix(in srgb, var(--gui-brand) 45%, var(--gui-surface-2))',
                    }" aria-hidden="true" />
                  <span class="max-w-full truncate text-[11px] font-bold gui-muted">{{ tr(bar.en, bar.ar) }}</span>
                </button>
              </div>
            </section>

            <div class="grid gap-4 lg:grid-cols-2">
              <section class="gui-inset grid content-start gap-2 p-4" :aria-label="tr('Latest orders', 'أحدث الطلبات')">
                <div class="flex items-center gap-2">
                  <h4 class="font-extrabold">{{ tr("Latest orders", "أحدث الطلبات") }}</h4>
                  <GuiButton variant="quiet" size="sm" class="ms-auto" @click="emit('action', 'dashboard:all-orders')">
                    {{ tr("View all", "شوف الكل") }}
                  </GuiButton>
                </div>
                <button v-for="o in dashOrders" :key="o.id" type="button"
                  class="flex min-h-11 w-full items-center gap-3 rounded-lg px-2 py-1.5 text-start transition-colors hover:bg-[var(--gui-surface)]"
                  @click="emit('action', 'dashboard:order', o.id)">
                  <GuiAvatar :name="tr(o.customerEn, o.customer)" :size="34" />
                  <span class="grid min-w-0 flex-1 leading-tight">
                    <span class="truncate text-sm font-bold">{{ tr(o.customerEn, o.customer) }}</span>
                    <span class="gui-num text-xs gui-muted">{{ o.id }}</span>
                  </span>
                  <span class="gui-num text-sm font-extrabold">{{ money(o.total) }}</span>
                  <StatusBadge :status="o.status" :lang="lang" size="sm" />
                </button>
              </section>

              <div class="grid content-start gap-4">
                <section class="gui-inset grid content-start gap-3 p-4" :aria-label="tr('Top products', 'أعلى المنتجات')">
                  <h4 class="font-extrabold">{{ tr("Top products", "أعلى المنتجات") }}</h4>
                  <div v-for="p in dashProducts" :key="p.name" class="grid gap-1">
                    <div class="flex items-baseline gap-2 text-sm">
                      <span class="min-w-0 flex-1 truncate font-semibold">{{ p.name }}</span>
                      <span class="gui-num text-xs font-bold gui-muted">
                        {{ fmtNum(p.sold, lang) }} {{ tr("sold", "اتباع") }}
                      </span>
                    </div>
                    <GuiProgressBar :value="p.pct" :label="p.name" />
                  </div>
                </section>

                <section class="gui-inset grid content-start gap-1.5 p-4" :aria-label="tr('Needs attention', 'محتاج انتباهك')">
                  <div class="flex items-center gap-2">
                    <h4 class="font-extrabold">{{ tr("Needs attention", "محتاج انتباهك") }}</h4>
                    <span v-if="dashTasksLeft" class="gui-tag">{{ fmtNum(dashTasksLeft, lang) }}</span>
                  </div>
                  <p v-if="!dashTasksLeft" class="flex items-center gap-2 py-2 text-sm font-bold" style="color:var(--gui-success)">
                    <CheckCircle2 :size="16" aria-hidden="true" />
                    {{ tr("All caught up — nothing pending.", "كله تمام — مفيش حاجة مستنية.") }}
                  </p>
                  <GuiCheckbox v-for="t in dashTasks" :key="t.id" :model-value="t.done"
                    :label="tr(t.en, t.ar)" @update:model-value="toggleTask(t.id)" />
                </section>
              </div>
            </div>

            <div class="flex flex-wrap gap-2">
              <GuiButton size="sm" @click="emit('action', 'quick-action:new-product')">
                <Plus :size="15" aria-hidden="true" />{{ tr("New product", "منتج جديد") }}
              </GuiButton>
              <GuiButton variant="ghost" size="sm" @click="emit('action', 'quick-action:new-order')">
                <ShoppingBag :size="15" aria-hidden="true" />{{ tr("New order", "طلب جديد") }}
              </GuiButton>
              <GuiButton variant="ghost" size="sm" @click="emit('action', 'quick-action:offer')">
                <TrendingUp :size="15" aria-hidden="true" />{{ tr("Send an offer", "ابعت عرض") }}
              </GuiButton>
            </div>
          </div>

          <!-- ================================================== reports -->
          <div v-else-if="kind === 'reports'" class="grid gap-4">
            <fieldset class="grid gap-2">
              <legend class="mb-1 text-sm font-bold">{{ tr("Report type", "نوع التقرير") }}</legend>
              <div class="grid grid-cols-2 gap-2 lg:grid-cols-4" role="radiogroup" :aria-label="tr('Report type', 'نوع التقرير')">
                <label v-for="t in REPORT_TYPES" :key="t.value"
                  class="gui-inset flex min-h-11 cursor-pointer items-center gap-2 px-3.5 py-3 text-sm font-extrabold"
                  :style="report.type === t.value
                    ? { borderColor: 'var(--gui-brand)', background: 'var(--gui-brand-soft)' } : undefined">
                  <input v-model="report.type" type="radio" :value="t.value" class="gui-check" />
                  <component :is="t.icon" :size="16" aria-hidden="true" style="color:var(--gui-brand-strong)" />
                  <span class="min-w-0">{{ t.label }}</span>
                </label>
              </div>
            </fieldset>

            <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <GuiField :label="tr('Period', 'الفترة')" :html-for="fid('rep-preset')">
                <select :id="fid('rep-preset')" v-model="report.preset" class="gui-input">
                  <option v-for="p in REPORT_PRESETS" :key="p.value" :value="p.value">{{ p.label }}</option>
                </select>
              </GuiField>
              <template v-if="report.preset === 'custom'">
                <GuiField :label="tr('From', 'من')" required :html-for="fid('rep-from')" :error="errorFor('rep-from')">
                  <input :id="fid('rep-from')" v-model="report.from" type="date" class="gui-input gui-num"
                    :aria-invalid="!!errorFor('rep-from')" />
                </GuiField>
                <GuiField :label="tr('To', 'إلى')" required :html-for="fid('rep-to')">
                  <input :id="fid('rep-to')" v-model="report.to" type="date" class="gui-input gui-num" />
                </GuiField>
              </template>
              <div class="grid content-start gap-1.5">
                <span class="text-sm font-bold">{{ tr("Format", "الصيغة") }}</span>
                <SegmentedControl v-model="report.format" class="w-full [&>button]:flex-1"
                  :label="tr('Export format', 'صيغة التصدير')"
                  :options="[
                    { value: 'csv', label: 'CSV' },
                    { value: 'xlsx', label: 'Excel' },
                    { value: 'pdf', label: 'PDF' },
                  ]" />
              </div>
              <div class="grid content-start gap-1">
                <GuiSwitch v-model="report.includeTotals" :label="tr('Include totals row', 'ضيف صف الإجمالي')" />
                <GuiSwitch v-model="report.includeCancelled" :label="tr('Include cancelled orders', 'ضيف الطلبات الملغية')" />
              </div>
            </div>

            <section class="grid gap-2" :aria-label="tr('Report preview', 'معاينة التقرير')">
              <div class="flex flex-wrap items-center gap-2">
                <h4 class="font-extrabold">{{ tr("Preview", "معاينة") }}</h4>
                <span class="text-[13px] gui-muted">
                  {{ tr(`${reportRows.length} row(s)`, `${fmtNum(reportRows.length, lang)} صف`) }}
                </span>
                <label class="relative ms-auto min-w-0 basis-full sm:basis-56">
                  <Search :size="15" aria-hidden="true" class="absolute top-1/2 -translate-y-1/2"
                    style="inset-inline-start:.65rem;color:var(--gui-faint)" />
                  <input v-model="reportQuery" type="search" class="gui-input min-h-10! py-1.5! text-sm!"
                    style="padding-inline-start:2.1rem"
                    :placeholder="tr('Filter preview…', 'فلتر المعاينة…')"
                    :aria-label="tr('Filter report preview', 'فلتر معاينة التقرير')"
                    @keydown.escape="reportQuery = ''" />
                </label>
              </div>
              <div v-if="reportRows.length" class="gui-inset gui-scroll overflow-x-auto">
                <table class="gui-table" style="min-width:34rem">
                  <thead>
                    <tr>
                      <th scope="col">{{ tr("Name", "الاسم") }}</th>
                      <th scope="col" style="text-align:end">{{ tr("Orders", "الطلبات") }}</th>
                      <th scope="col" style="text-align:end">{{ tr("Revenue", "الإيراد") }}</th>
                      <th scope="col">{{ tr("Note", "ملحوظة") }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="r in reportRows" :key="r.nameEn">
                      <td class="font-semibold">{{ tr(r.nameEn, r.name) }}</td>
                      <td class="gui-num" style="text-align:end">{{ fmtNum(r.orders, lang) }}</td>
                      <td class="gui-num font-bold" style="text-align:end">{{ money(r.revenue) }}</td>
                      <td class="gui-muted">{{ tr(r.noteEn, r.note) }}</td>
                    </tr>
                  </tbody>
                  <tfoot v-if="report.includeTotals">
                    <tr class="font-extrabold" style="background:var(--gui-surface-2)">
                      <td>{{ tr("Total", "الإجمالي") }}</td>
                      <td class="gui-num" style="text-align:end">{{ fmtNum(reportTotals.orders, lang) }}</td>
                      <td class="gui-num" style="text-align:end">{{ money(reportTotals.revenue) }}</td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>
              <div v-else class="gui-inset grid place-items-center gap-2 px-4 py-8 text-center">
                <Inbox :size="26" aria-hidden="true" style="color:var(--gui-faint)" />
                <p class="text-sm font-bold">{{ tr("No rows match your filter", "مفيش صفوف مطابقة للفلتر") }}</p>
                <GuiButton variant="ghost" size="sm" @click="reportQuery = ''">
                  {{ tr("Clear filter", "امسح الفلتر") }}
                </GuiButton>
              </div>
            </section>

            <div v-if="reportProgress !== null" class="grid gap-1.5" role="status" aria-live="polite">
              <span class="text-sm font-bold">
                {{ tr("Generating report…", "بنولّد التقرير…") }}
                <span class="gui-num">{{ fmtPct(reportProgress, lang) }}</span>
              </span>
              <GuiProgressBar :value="reportProgress" :label="tr('Generating report', 'توليد التقرير')" />
            </div>

            <section v-if="generatedReports.length" class="grid gap-2" :aria-label="tr('Generated reports', 'تقارير اتولدت')">
              <h4 class="font-extrabold">{{ tr("Generated", "اللي اتولد") }}</h4>
              <div v-for="g in generatedReports" :key="g.id" class="gui-inset flex flex-wrap items-center gap-3 px-4 py-2.5">
                <FileSpreadsheet :size="18" aria-hidden="true" style="color:var(--gui-brand-strong)" />
                <span class="grid min-w-0 flex-1 leading-tight">
                  <span class="truncate text-sm font-bold">{{ g.name }} · {{ g.format }}</span>
                  <span class="text-xs gui-muted">{{ fmtDate(g.at, lang, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) }}</span>
                </span>
                <GuiButton variant="soft" size="sm" @click="downloadReport(g.format)">
                  <Download :size="14" aria-hidden="true" />{{ tr("Download", "نزّل") }}
                </GuiButton>
              </div>
            </section>

            <footer class="flex flex-wrap items-center gap-2 border-t pt-4" style="border-color:var(--gui-line)">
              <span class="flex items-center gap-1.5 text-[13px] gui-muted">
                <CalendarDays :size="14" aria-hidden="true" />
                {{ report.preset === 'custom'
                  ? `${fmtDate(report.from, lang)} — ${fmtDate(report.to, lang)}`
                  : REPORT_PRESETS.find((p) => p.value === report.preset)?.label }}
              </span>
              <span class="ms-auto flex flex-wrap gap-2">
                <GuiButton variant="ghost" :disabled="!reportRows.length" @click="downloadReport('csv')">
                  <Download :size="15" aria-hidden="true" />CSV
                </GuiButton>
                <GuiButton :loading="reportProgress !== null || busy" :disabled="!reportRows.length" @click="generateReport">
                  <BarChart3 :size="15" aria-hidden="true" />
                  {{ reportProgress !== null ? tr("Generating…", "بنولّد…") : tr("Generate report", "ولّد التقرير") }}
                </GuiButton>
              </span>
            </footer>
          </div>

          <!-- ================================================= settings -->
          <div v-else class="grid gap-4 md:grid-cols-[13rem_1fr]">
            <div class="scrollbar-none -mx-1 flex gap-1 overflow-x-auto px-1 pb-1 md:mx-0 md:grid md:content-start md:overflow-visible md:px-0"
              role="tablist" aria-orientation="vertical" :aria-label="tr('Settings sections', 'أقسام الإعدادات')">
              <button v-for="(tab, i) in SETTINGS_TABS" :key="tab.value" ref="tabButtons" type="button" role="tab"
                class="flex min-h-11 flex-none items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-bold transition-colors md:w-full"
                :style="settingsTab === tab.value
                  ? { background: 'var(--gui-brand-soft)', color: 'var(--gui-brand-strong)' }
                  : tab.value === 'danger' ? { color: 'var(--gui-danger)' } : { color: 'var(--gui-muted)' }"
                :aria-selected="settingsTab === tab.value"
                :tabindex="settingsTab === tab.value ? 0 : -1"
                @click="settingsTab = tab.value" @keydown="onTabKey($event, i)">
                <component :is="tab.icon" :size="16" aria-hidden="true" />{{ tab.label }}
              </button>
            </div>

            <div class="min-w-0" role="tabpanel" :aria-label="SETTINGS_TABS.find((t) => t.value === settingsTab)?.label">
              <!-- profile -->
              <form v-if="settingsTab === 'profile'" class="grid gap-4" novalidate @submit.prevent="submitProfile">
                <div class="flex flex-wrap items-center gap-3">
                  <GuiAvatar :name="profile.name || '?'" :size="56" />
                  <div class="grid min-w-0 flex-1">
                    <span class="truncate font-extrabold">{{ profile.name }}</span>
                    <span class="truncate text-[13px] gui-muted" dir="ltr" style="text-align:start">{{ profile.email }}</span>
                  </div>
                  <span class="gui-tag">{{ tr("Owner", "المالك") }}</span>
                </div>
                <div class="grid gap-4 sm:grid-cols-2">
                  <GuiField :label="tr('Name', 'الاسم')" required :html-for="fid('set-name')" :error="errorFor('set-name')">
                    <input :id="fid('set-name')" v-model="profile.name" class="gui-input" autocomplete="name"
                      :aria-invalid="!!errorFor('set-name')" />
                  </GuiField>
                  <GuiField :label="tr('Email', 'البريد الإلكتروني')" required :html-for="fid('set-email')" :error="errorFor('set-email')">
                    <input :id="fid('set-email')" v-model="profile.email" type="email" class="gui-input" dir="ltr"
                      :aria-invalid="!!errorFor('set-email')"
                      :style="{ textAlign: dir === 'rtl' ? 'right' : 'left' }" />
                  </GuiField>
                  <GuiField :label="tr('Mobile (WhatsApp)', 'رقم الموبايل (واتساب)')" :html-for="fid('set-phone')">
                    <input :id="fid('set-phone')" v-model="profile.phone" type="tel" inputmode="tel" class="gui-input" dir="ltr"
                      :style="{ textAlign: dir === 'rtl' ? 'right' : 'left' }" />
                  </GuiField>
                </div>
                <div class="flex flex-wrap gap-2">
                  <GuiButton type="submit" :loading="busy">{{ tr("Save profile", "احفظ الملف") }}</GuiButton>
                  <GuiButton variant="quiet" @click="emit('cancel')">{{ tr("Cancel", "إلغاء") }}</GuiButton>
                </div>
              </form>

              <!-- notifications -->
              <div v-else-if="settingsTab === 'notifications'" class="grid gap-3">
                <div v-for="row in [
                  { key: 'newOrderWhatsApp', label: tr('New orders on WhatsApp', 'طلبات جديدة على واتساب'), hint: tr('Instant message per order', 'رسالة فورية مع كل طلب') },
                  { key: 'newOrderEmail', label: tr('New orders by email', 'طلبات جديدة بالبريد'), hint: tr('With the full order summary', 'مع ملخص الطلب كامل') },
                  { key: 'lowStock', label: tr('Low-stock alerts', 'تنبيهات نقص المخزون'), hint: tr('When a product drops under 10', 'لما منتج ينزل تحت 10') },
                  { key: 'payout', label: tr('Payout confirmations', 'تأكيدات التحويلات'), hint: tr('When money lands in your account', 'لما الفلوس توصل حسابك') },
                  { key: 'weeklyReport', label: tr('Weekly sales report', 'تقرير مبيعات أسبوعي'), hint: tr('Every Saturday morning', 'كل سبت الصبح') },
                  { key: 'marketing', label: tr('Product news & tips', 'أخبار ونصايح المنتج'), hint: tr('At most once a month', 'مرة في الشهر بالكتير') },
                ]" :key="row.key" class="gui-inset px-4 py-2">
                  <GuiSwitch :model-value="notif[row.key as keyof typeof notif]" :label="row.label" :hint="row.hint"
                    @update:model-value="notif[row.key as keyof typeof notif] = $event" />
                </div>
                <div>
                  <GuiButton :loading="busy" @click="saveSettings('notifications', { ...notif })">
                    {{ tr("Save notifications", "احفظ الإشعارات") }}
                  </GuiButton>
                </div>
              </div>

              <!-- security -->
              <div v-else-if="settingsTab === 'security'" class="grid gap-5">
                <form class="grid gap-4" novalidate @submit.prevent="submitPassword">
                  <h4 class="flex items-center gap-2 font-extrabold">
                    <KeyRound :size="16" aria-hidden="true" style="color:var(--gui-brand-strong)" />
                    {{ tr("Change password", "غيّر كلمة المرور") }}
                  </h4>
                  <div class="grid gap-4 sm:grid-cols-3">
                    <GuiField :label="tr('Current password', 'كلمة المرور الحالية')" required
                      :html-for="fid('set-current-pw')" :error="errorFor('set-current-pw')">
                      <input :id="fid('set-current-pw')" v-model="security.current" type="password" class="gui-input"
                        autocomplete="current-password" :aria-invalid="!!errorFor('set-current-pw')" />
                    </GuiField>
                    <GuiField :label="tr('New password', 'كلمة المرور الجديدة')" required
                      :html-for="fid('set-next-pw')" :error="errorFor('set-next-pw')">
                      <input :id="fid('set-next-pw')" v-model="security.next" type="password" class="gui-input"
                        autocomplete="new-password" :aria-invalid="!!errorFor('set-next-pw')" />
                    </GuiField>
                    <GuiField :label="tr('Confirm new password', 'تأكيد كلمة المرور')" required
                      :html-for="fid('set-confirm-pw')" :error="errorFor('set-confirm-pw')">
                      <input :id="fid('set-confirm-pw')" v-model="security.confirm" type="password" class="gui-input"
                        autocomplete="new-password" :aria-invalid="!!errorFor('set-confirm-pw')" />
                    </GuiField>
                  </div>
                  <div class="gui-inset px-4 py-2">
                    <GuiSwitch v-model="security.twoFactor"
                      :label="tr('Two-factor authentication', 'التحقق بخطوتين')"
                      :hint="tr('A WhatsApp code on every new sign-in', 'كود واتساب مع كل تسجيل دخول جديد')" />
                  </div>
                  <div>
                    <GuiButton type="submit" :loading="busy">{{ tr("Update security", "حدّث الأمان") }}</GuiButton>
                  </div>
                </form>
                <section class="grid gap-2" :aria-label="tr('Active sessions', 'الجلسات النشطة')">
                  <h4 class="font-extrabold">{{ tr("Active sessions", "الجلسات النشطة") }}</h4>
                  <div v-for="s in sessions" :key="s.id" class="gui-inset flex flex-wrap items-center gap-3 px-4 py-2.5">
                    <component :is="s.icon" :size="18" aria-hidden="true" style="color:var(--gui-brand-strong)" />
                    <span class="min-w-0 flex-1 truncate text-sm font-semibold">{{ s.device }}</span>
                    <span v-if="s.current" class="gui-tag">{{ tr("This device", "الجهاز ده") }}</span>
                    <GuiButton v-else variant="danger-soft" size="sm"
                      @click="sessions = sessions.filter((x) => x.id !== s.id); emit('action', 'revoke-session', s.id);
                              push({ title: tr('Session signed out', 'اتسجّل خروج الجلسة') })">
                      {{ tr("Sign out", "سجّل خروج") }}
                    </GuiButton>
                  </div>
                  <p v-if="sessions.length === 1" class="text-[13px] gui-muted">
                    {{ tr("Only this device is signed in.", "الجهاز ده بس اللي مسجّل دخوله.") }}
                  </p>
                </section>
              </div>

              <!-- billing -->
              <div v-else-if="settingsTab === 'billing'" class="grid gap-4">
                <div class="gui-inset flex flex-wrap items-center gap-3 p-4">
                  <span class="grid size-11 place-items-center rounded-xl"
                    style="background:var(--gui-brand-soft);color:var(--gui-brand-strong)" aria-hidden="true">
                    <Building2 :size="20" />
                  </span>
                  <div class="grid min-w-0 flex-1">
                    <span class="font-extrabold">{{ tr("Growth plan", "خطة النمو") }}</span>
                    <span class="text-[13px] gui-muted">
                      {{ tr("Renews 1 Jan 2027 · Visa •••• 4242", "بيتجدد 1 يناير 2027 · فيزا •••• 4242") }}
                    </span>
                  </div>
                  <span class="gui-num text-lg font-extrabold">{{ money(499) }}<span class="text-xs font-bold gui-muted">/{{ tr("mo", "شهر") }}</span></span>
                  <GuiButton variant="ghost" size="sm" @click="emit('action', 'billing:change-plan')">
                    {{ tr("Change plan", "غيّر الخطة") }}
                  </GuiButton>
                </div>
                <section class="grid gap-3" :aria-label="tr('Usage', 'الاستخدام')">
                  <h4 class="font-extrabold">{{ tr("Usage", "الاستخدام") }}</h4>
                  <div v-for="u in usage" :key="u.label" class="grid gap-1">
                    <div class="flex items-baseline gap-2 text-sm">
                      <span class="flex-1 font-semibold">{{ u.label }}</span>
                      <span class="gui-num text-xs font-bold gui-muted">
                        {{ fmtNum(u.used, lang) }} / {{ fmtNum(u.limit, lang) }}
                        ({{ fmtPct(Math.round((u.used / u.limit) * 100), lang) }})
                      </span>
                    </div>
                    <GuiProgressBar :value="(u.used / u.limit) * 100" :label="u.label"
                      :tone="u.used / u.limit > 0.85 ? 'var(--gui-warning)' : undefined" />
                  </div>
                </section>
                <section class="grid gap-2" :aria-label="tr('Invoices', 'الفواتير')">
                  <h4 class="font-extrabold">{{ tr("Invoices", "الفواتير") }}</h4>
                  <div v-for="inv in invoices" :key="inv.id" class="gui-inset flex flex-wrap items-center gap-3 px-4 py-2.5">
                    <Receipt :size="17" aria-hidden="true" style="color:var(--gui-brand-strong)" />
                    <span class="grid min-w-0 flex-1 leading-tight">
                      <span class="gui-num text-sm font-bold">{{ inv.id }}</span>
                      <span class="text-xs gui-muted">{{ fmtDate(inv.date, lang) }}</span>
                    </span>
                    <span class="gui-num text-sm font-extrabold">{{ money(inv.amount) }}</span>
                    <StatusBadge :status="inv.status" :lang="lang" size="sm" />
                    <GuiIconButton :label="tr(`Download ${inv.id}`, `نزّل ${inv.id}`)"
                      @click="emit('action', 'billing:invoice', inv.id)">
                      <Download :size="16" aria-hidden="true" />
                    </GuiIconButton>
                  </div>
                </section>
              </div>

              <!-- team -->
              <div v-else-if="settingsTab === 'team'" class="grid gap-4">
                <form class="flex flex-wrap gap-2" @submit.prevent="inviteMember">
                  <label class="sr-only" :for="fid('set-invite')">{{ tr("Invite by email", "ادعو بالبريد") }}</label>
                  <input :id="fid('set-invite')" v-model="inviteEmail" type="email" class="gui-input min-w-0 flex-1 basis-56"
                    dir="ltr" :style="{ textAlign: dir === 'rtl' ? 'right' : 'left' }"
                    :placeholder="tr('teammate@store.com', 'teammate@store.com')" />
                  <GuiButton type="submit">
                    <UserPlus :size="15" aria-hidden="true" />{{ tr("Send invite", "ابعت دعوة") }}
                  </GuiButton>
                </form>
                <div class="grid gap-2">
                  <div v-for="m in team" :key="m.id" class="gui-inset flex flex-wrap items-center gap-3 px-4 py-2.5">
                    <GuiAvatar :name="tr(m.nameEn, m.name)" :size="36" />
                    <span class="grid min-w-0 flex-1 leading-tight">
                      <span class="truncate text-sm font-bold">{{ tr(m.nameEn, m.name) }}</span>
                      <span class="truncate text-xs gui-muted" dir="ltr" style="text-align:start">{{ m.email }}</span>
                    </span>
                    <label class="sr-only" :for="fid(`role-${m.id}`)">{{ tr(`Role for ${m.email}`, `دور ${m.email}`) }}</label>
                    <select :id="fid(`role-${m.id}`)" v-model="m.role" class="gui-input w-auto! min-h-10! py-1.5! text-sm!"
                      :disabled="m.role === 'owner'"
                      @change="emit('action', 'settings:role', { id: m.id, role: m.role })">
                      <option value="owner">{{ tr("Owner", "مالك") }}</option>
                      <option value="admin">{{ tr("Admin", "مدير") }}</option>
                      <option value="sales">{{ tr("Sales", "مبيعات") }}</option>
                      <option value="warehouse">{{ tr("Warehouse", "مخزن") }}</option>
                    </select>
                    <GuiIconButton v-if="m.role !== 'owner'"
                      :label="tr(`Remove ${m.email}`, `احذف ${m.email}`)"
                      @click="team = team.filter((x) => x.id !== m.id); emit('action', 'settings:remove-member', m.id)">
                      <Trash2 :size="16" aria-hidden="true" />
                    </GuiIconButton>
                  </div>
                </div>
                <p class="text-[13px] gui-muted">
                  {{ tr(`${team.length} of 5 seats used on the Growth plan.`,
                        `${fmtNum(team.length, lang)} من ${fmtNum(5, lang)} مقاعد مستخدمة في خطة النمو.`) }}
                </p>
              </div>

              <!-- danger -->
              <div v-else class="grid gap-4 rounded-[var(--gui-radius)] border p-4 sm:p-5"
                style="border-color:color-mix(in srgb, var(--gui-danger) 45%, transparent);background:var(--gui-danger-soft)">
                <h4 class="flex items-center gap-2 font-extrabold" style="color:var(--gui-danger)">
                  <AlertTriangle :size="17" aria-hidden="true" />{{ tr("Delete this workspace", "احذف مساحة العمل دي") }}
                </h4>
                <p class="text-sm leading-relaxed">
                  {{ tr("This permanently deletes the store, products, orders and customer data. There is no undo. Type DELETE (or حذف) to confirm.",
                        "ده هيحذف المتجر والمنتجات والطلبات وبيانات العملاء نهائيًا. مفيش تراجع. اكتب DELETE (أو حذف) للتأكيد.") }}
                </p>
                <div class="flex flex-wrap gap-2">
                  <label class="sr-only" :for="fid('set-danger')">{{ tr("Type DELETE to confirm", "اكتب DELETE للتأكيد") }}</label>
                  <input :id="fid('set-danger')" v-model="dangerConfirm" class="gui-input min-w-0 flex-1 basis-48"
                    autocomplete="off" :placeholder="tr('DELETE', 'DELETE أو حذف')" />
                  <GuiButton variant="danger" :disabled="!dangerReady"
                    @click="emit('action', 'settings:delete-workspace');
                            push({ title: tr('Deletion requested', 'اتطلب الحذف'), tone: 'danger',
                                   hint: tr('Your backend must confirm before anything is erased.', 'الخادم لازم يأكد قبل ما أي حاجة تتمسح.') })">
                    <Trash2 :size="15" aria-hidden="true" />{{ tr("Delete workspace", "احذف مساحة العمل") }}
                  </GuiButton>
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>
    </GuiCard>
    <ToastStack :toasts="toasts" :lang="lang" @dismiss="dismiss" />
  </GuiRoot>
</template>
