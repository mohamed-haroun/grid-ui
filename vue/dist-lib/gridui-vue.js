import { computed as j, ref as U, watch as ge, onBeforeUnmount as Xe, defineComponent as Q, openBlock as l, createElementBlock as o, unref as e, renderSlot as ce, normalizeClass as le, createBlock as q, createCommentVNode as D, useId as Ce, createElementVNode as a, createTextVNode as R, toDisplayString as s, createVNode as p, useModel as ue, withDirectives as oe, mergeProps as Ze, vModelDynamic as ca, vModelText as fe, vModelSelect as et, watchEffect as va, vModelCheckbox as _t, mergeModels as ie, normalizeStyle as P, Fragment as O, renderList as N, withCtx as w, createSlots as ga, onMounted as Tt, nextTick as Ae, withModifiers as ye, resolveDynamicComponent as pe, withKeys as be, vShow as ma } from "vue";
import { Loader2 as Vt, AlertTriangle as Pe, Inbox as qt, RotateCcw as Ne, Check as Le, X as $e, XCircle as kt, Info as It, CheckCircle2 as Ie, Clock3 as Ft, PauseCircle as fa, CircleDashed as pa, Plus as Ke, Search as We, Columns3 as ha, Download as st, Eye as ba, ArrowUp as ya, ArrowDown as xa, ArrowUpDown as ka, MoreHorizontal as Rt, ChevronLeft as ut, ChevronRight as dt, CalendarRange as Pt, ChevronDown as tt, Star as St, Pin as Dt, Users as $a, Trash2 as it, FolderOpen as wa, Package as Ca, Flame as _a, Waves as Sa, Building2 as Da, Sun as za, Wallet as Aa, CheckCheck as Bt, UserRoundPlus as Ut, Tag as Ma, Archive as Ea, SendHorizonal as Ot, PencilLine as Ta, ShieldCheck as jt, PackageCheck as zt, Truck as Va, MessageSquareText as qa, Banknote as Ia, Phone as Lt, MessageCircle as Gt, Printer as Nt, Copy as Kt, Minus as Fa, AlertOctagon as Ra, ArrowUpRight as Pa, ArrowLeft as Ba, Paperclip as Ua, FileText as Wt, Table2 as Oa, FileSpreadsheet as ja, Braces as La, TrendingUp as Ga, TrendingDown as Na, CornerDownLeft as Ka, Sparkles as Wa, TriangleAlert as Ha, SearchX as Ya } from "lucide-vue-next";
function se(t) {
  const v = j(() => t.lang ?? t.locale ?? "ar"), i = j(() => t.dir ?? (v.value === "ar" ? "rtl" : "ltr"));
  return { lang: v, dir: i, tr: (c, r) => v.value === "ar" ? r : c };
}
const Um = (t, v) => v ?? (t === "ar" ? "rtl" : "ltr"), Be = (t, v, i) => t === "ar" ? i : v, Om = (...t) => t.filter(Boolean).join(" "), He = () => Math.random().toString(36).slice(2, 9), ee = (t, v = "ar") => new Intl.NumberFormat(v === "ar" ? "ar-EG" : "en-US").format(t), de = (t, v = "ar", i = "EGP", u = 0) => new Intl.NumberFormat(v === "ar" ? "ar-EG" : "en-US", {
  style: "currency",
  currency: i,
  minimumFractionDigits: u,
  maximumFractionDigits: u
}).format(t), Ye = (t, v = "ar", i) => new Intl.DateTimeFormat(
  v === "ar" ? "ar-EG" : "en-GB",
  i ?? { day: "numeric", month: "short", year: "numeric" }
).format(new Date(t));
function Ht(t, v = "ar") {
  const i = Math.round((Date.now() - new Date(t).getTime()) / 1e3), u = new Intl.RelativeTimeFormat(v === "ar" ? "ar-EG" : "en", { numeric: "auto" });
  return Math.abs(i) < 60 ? u.format(-i, "second") : Math.abs(i) < 3600 ? u.format(-Math.round(i / 60), "minute") : Math.abs(i) < 86400 ? u.format(-Math.round(i / 3600), "hour") : Math.abs(i) < 86400 * 30 ? u.format(-Math.round(i / 86400), "day") : Ye(t, v);
}
const Yt = (t) => t.trim().split(/\s+/).slice(0, 2).map((v) => v[0]).join("").toUpperCase(), Jt = (t) => {
  let v = 0;
  for (let i = 0; i < t.length; i++) v = (v * 31 + t.charCodeAt(i)) % 360;
  return v;
}, jm = (t, v = 12) => `color-mix(in srgb, ${t} ${v}%, transparent)`;
function nt(t, v, i = "text/plain;charset=utf-8") {
  const u = URL.createObjectURL(new Blob(["\uFEFF" + v], { type: i })), c = document.createElement("a");
  c.href = u, c.download = t, c.click(), setTimeout(() => URL.revokeObjectURL(u), 800);
}
const mt = (t) => {
  if (!t.length) return "";
  const v = Object.keys(t[0]), i = (u) => `"${String(u ?? "").replace(/"/g, '""')}"`;
  return [v.join(","), ...t.map((u) => v.map((c) => i(u[c])).join(","))].join(`
`);
};
function Lm(t) {
  const v = [];
  let i = [], u = "", c = !1;
  for (let r = 0; r < t.length; r++) {
    const n = t[r];
    c ? n === '"' && t[r + 1] === '"' ? (u += '"', r++) : n === '"' ? c = !1 : u += n : n === '"' ? c = !0 : n === "," || n === ";" ? (i.push(u), u = "") : n === `
` || n === "\r" ? (n === "\r" && t[r + 1] === `
` && r++, i.push(u), u = "", i.some((d) => d.trim() !== "") && v.push(i), i = []) : u += n;
  }
  return i.push(u), i.some((r) => r.trim() !== "") && v.push(i), v;
}
function Ja(t, v = 250) {
  const i = U(t.value);
  let u;
  return ge(t, (c) => {
    clearTimeout(u), u = setTimeout(() => i.value = c, v);
  }), Xe(() => clearTimeout(u)), i;
}
function Xt(t, v) {
  const i = U(null), u = (r) => {
    i.value && !i.value.contains(r.target) && v();
  }, c = (r) => {
    r.key === "Escape" && v();
  };
  return ge(t, (r) => {
    r ? (document.addEventListener("mousedown", u), document.addEventListener("keydown", c)) : (document.removeEventListener("mousedown", u), document.removeEventListener("keydown", c));
  }), Xe(() => {
    document.removeEventListener("mousedown", u), document.removeEventListener("keydown", c);
  }), i;
}
function Ee(t = 4200) {
  const v = U([]), i = (c) => v.value = v.value.filter((r) => r.id !== c);
  return { toasts: v, push: (c) => {
    const r = He();
    return v.value = [...v.value.slice(-3), { ...c, id: r }], setTimeout(() => i(r), t), r;
  }, dismiss: i };
}
const we = {
  active: { en: "Active", ar: "نشط", tone: "success" },
  paid: { en: "Paid", ar: "مدفوع", tone: "success" },
  approved: { en: "Approved", ar: "معتمد", tone: "success" },
  delivered: { en: "Delivered", ar: "تم التوصيل", tone: "success" },
  completed: { en: "Completed", ar: "مكتمل", tone: "success" },
  pending: { en: "Pending", ar: "قيد الانتظار", tone: "warning" },
  processing: { en: "Processing", ar: "قيد التنفيذ", tone: "info" },
  "in-review": { en: "In review", ar: "قيد المراجعة", tone: "warning" },
  partial: { en: "Partially paid", ar: "مدفوع جزئيًا", tone: "warning" },
  overdue: { en: "Overdue", ar: "متأخر", tone: "danger" },
  rejected: { en: "Rejected", ar: "مرفوض", tone: "danger" },
  failed: { en: "Failed", ar: "فشل", tone: "danger" },
  cancelled: { en: "Cancelled", ar: "ملغي", tone: "neutral" },
  draft: { en: "Draft", ar: "مسودة", tone: "neutral" },
  archived: { en: "Archived", ar: "مؤرشف", tone: "neutral" },
  new: { en: "New", ar: "جديد", tone: "brand" },
  shipped: { en: "Shipped", ar: "تم الشحن", tone: "info" }
}, Xa = {
  "010": { name: "Vodafone", ar: "فودافون", color: "#e60000" },
  "011": { name: "Etisalat", ar: "اتصالات", color: "#719500" },
  "012": { name: "Orange", ar: "أورانج", color: "#ff7900" },
  "015": { name: "WE", ar: "وي", color: "#5c2d91" }
};
function Je(t) {
  let v = t.replace(/[٠-٩]/g, (i) => String("٠١٢٣٤٥٦٧٨٩".indexOf(i))).replace(/\D/g, "");
  return v.startsWith("0020") ? v = v.slice(4) : v.startsWith("20") && v.length > 11 && (v = v.slice(2)), v.length === 10 && v.startsWith("1") && (v = `0${v}`), v.slice(0, 11);
}
const ft = (t) => /^01[0125]\d{8}$/.test(Je(t)), Qa = (t) => Xa[Je(t).slice(0, 3)] ?? null, Za = (t) => {
  const v = Je(t);
  return [v.slice(0, 4), v.slice(4, 7), v.slice(7)].filter(Boolean).join(" ");
}, Qe = (t) => `+20${Je(t).slice(1)}`, vt = [
  { code: "EGP", en: "Egyptian pound", ar: "جنيه مصري", symbol: "ج.م" },
  { code: "SAR", en: "Saudi riyal", ar: "ريال سعودي", symbol: "ر.س" },
  { code: "AED", en: "UAE dirham", ar: "درهم إماراتي", symbol: "د.إ" },
  { code: "KWD", en: "Kuwaiti dinar", ar: "دينار كويتي", symbol: "د.ك" },
  { code: "USD", en: "US dollar", ar: "دولار أمريكي", symbol: "$" }
];
function el(t) {
  const v = [
    "",
    "واحد",
    "اثنان",
    "ثلاثة",
    "أربعة",
    "خمسة",
    "ستة",
    "سبعة",
    "ثمانية",
    "تسعة",
    "عشرة",
    "أحد عشر",
    "اثنا عشر",
    "ثلاثة عشر",
    "أربعة عشر",
    "خمسة عشر",
    "ستة عشر",
    "سبعة عشر",
    "ثمانية عشر",
    "تسعة عشر"
  ], i = ["", "", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"], u = ["", "مائة", "مائتان", "ثلاثمائة", "أربعمائة", "خمسمائة", "ستمائة", "سبعمائة", "ثمانمائة", "تسعمائة"], c = (b) => {
    const C = [];
    b >= 100 && C.push(u[Math.floor(b / 100)]);
    const S = b % 100;
    if (S >= 20) {
      const $ = S % 10;
      C.push($ ? `${v[$]} و${i[Math.floor(S / 10)]}` : i[Math.floor(S / 10)]);
    } else S > 0 && C.push(v[S]);
    return C.join(" و");
  }, r = (b, C, S, $, E) => b === 1 ? C : b === 2 ? S : b >= 3 && b <= 10 ? `${c(b)} ${$}` : `${c(b)} ${E}`, n = Math.floor(Math.abs(t));
  if (n === 0) return "صفر";
  const d = [], f = Math.floor(n / 1e6), g = Math.floor(n % 1e6 / 1e3), y = n % 1e3;
  return f && d.push(r(f, "مليون", "مليونان", "ملايين", "مليونًا")), g && d.push(r(g, "ألف", "ألفان", "آلاف", "ألفًا")), y && d.push(c(y)), d.join(" و");
}
const tl = (t) => {
  const v = t.replace(/[٠-٩]/g, (u) => String("٠١٢٣٤٥٦٧٨٩".indexOf(u))).replace(/[٬,]/g, "").replace("٫", ".").replace(/[^\d.-]/g, "");
  if (!v || v === "-" || v === ".") return null;
  const i = Number(v);
  return Number.isFinite(i) ? i : null;
}, $t = [
  { id: "ORD-1042", customer: "أحمد الشاذلي", phone: "0100 123 4567", city: "القاهرة", total: 4850, status: "paid", date: "2026-12-15", items: 3, channel: "المتجر" },
  { id: "ORD-1041", customer: "سارة محمود", phone: "0111 987 6543", city: "الجيزة", total: 1290, status: "pending", date: "2026-12-15", items: 1, channel: "واتساب" },
  { id: "ORD-1040", customer: "محمود عبد الرحمن", phone: "0122 555 0184", city: "الإسكندرية", total: 12750, status: "processing", date: "2026-12-14", items: 8, channel: "المتجر" },
  { id: "ORD-1039", customer: "نورهان خالد", phone: "0155 321 7788", city: "المنصورة", total: 640, status: "overdue", date: "2026-12-12", items: 2, channel: "انستجرام" },
  { id: "ORD-1038", customer: "كريم سامي", phone: "0109 876 1122", city: "طنطا", total: 3320, status: "shipped", date: "2026-12-13", items: 4, channel: "المتجر" },
  { id: "ORD-1037", customer: "هبة الله مصطفى", phone: "0114 222 9900", city: "أسيوط", total: 2100, status: "partial", date: "2026-12-11", items: 2, channel: "واتساب" },
  { id: "ORD-1036", customer: "عمر فاروق", phone: "0127 654 3321", city: "القاهرة", total: 899, status: "delivered", date: "2026-12-10", items: 1, channel: "المتجر" },
  { id: "ORD-1035", customer: "ريم أشرف", phone: "0106 111 4455", city: "الزقازيق", total: 5640, status: "paid", date: "2026-12-10", items: 5, channel: "انستجرام" },
  { id: "ORD-1034", customer: "يوسف ناصر", phone: "0150 999 8877", city: "الإسماعيلية", total: 1750, status: "cancelled", date: "2026-12-09", items: 2, channel: "المتجر" },
  { id: "ORD-1033", customer: "منى حسان", phone: "0112 333 2211", city: "بنها", total: 980, status: "new", date: "2026-12-16", items: 1, channel: "واتساب" },
  { id: "ORD-1032", customer: "طارق عزيز", phone: "0103 777 6655", city: "الفيوم", total: 7410, status: "processing", date: "2026-12-14", items: 6, channel: "المتجر" },
  { id: "ORD-1031", customer: "دينا وليد", phone: "0128 444 1100", city: "بورسعيد", total: 2600, status: "paid", date: "2026-12-08", items: 3, channel: "انستجرام" }
], Oe = (t, v = "ar") => v === "ar" ? `${ee(t, v)}٪` : `${ee(t, v)}%`, At = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
let Re = 0;
function wt(t, v, i, u = {}) {
  let c = null;
  const r = (n) => {
    if (n.key === "Escape") {
      n.stopPropagation(), v();
      return;
    }
    if (n.key !== "Tab" || !i.value) return;
    const d = [...i.value.querySelectorAll(At)].filter((y) => y.offsetParent !== null || y === document.activeElement);
    if (!d.length) return;
    const f = d[0], g = d[d.length - 1];
    n.shiftKey && document.activeElement === f ? (n.preventDefault(), g.focus()) : !n.shiftKey && document.activeElement === g && (n.preventDefault(), f.focus());
  };
  ge(t, (n) => {
    var d;
    n ? (c = document.activeElement, Re++, document.body.style.overflow = "hidden", document.addEventListener("keydown", r, !0), requestAnimationFrame(() => {
      var g, y;
      const f = (u.initialFocus ? (g = i.value) == null ? void 0 : g.querySelector(u.initialFocus) : null) ?? ((y = i.value) == null ? void 0 : y.querySelector(At)) ?? i.value;
      f == null || f.focus();
    })) : (Re = Math.max(0, Re - 1), Re || (document.body.style.overflow = ""), document.removeEventListener("keydown", r, !0), (d = c == null ? void 0 : c.focus) == null || d.call(c), c = null);
  }), Xe(() => {
    document.removeEventListener("keydown", r, !0), (typeof t == "function" ? t() : t.value) && (Re = Math.max(0, Re - 1), Re || (document.body.style.overflow = ""));
  });
}
function Qt(t, v = 300) {
  if (!t) return !1;
  const i = t.getBoundingClientRect();
  return window.innerHeight - i.bottom < v && i.top > v;
}
const al = ["lang", "dir"], ne = /* @__PURE__ */ Q({
  __name: "GuiRoot",
  props: {
    lang: {},
    locale: {},
    dir: {}
  },
  setup(t) {
    const v = t, { lang: i, dir: u } = se(v);
    return (c, r) => (l(), o("div", {
      class: "gui-root",
      lang: e(i),
      dir: e(u)
    }, [
      ce(c.$slots, "default")
    ], 8, al));
  }
}), ll = ["type", "disabled", "aria-busy", "data-loading"], Z = /* @__PURE__ */ Q({
  __name: "GuiButton",
  props: {
    variant: { default: "primary" },
    size: {},
    loading: { type: Boolean },
    disabled: { type: Boolean },
    type: { default: "button" }
  },
  setup(t) {
    return (v, i) => (l(), o("button", {
      type: t.type,
      disabled: t.disabled || t.loading,
      "aria-busy": t.loading || void 0,
      "data-loading": t.loading || void 0,
      class: le(["gui-btn", `gui-btn-${t.variant}`, t.size && `gui-btn-${t.size}`])
    }, [
      t.loading ? (l(), q(e(Vt), {
        key: 0,
        class: "gui-spin",
        size: 16,
        "aria-hidden": "true"
      })) : D("", !0),
      ce(v.$slots, "default")
    ], 10, ll));
  }
}), nl = ["aria-label", "title", "disabled"], Ue = /* @__PURE__ */ Q({
  __name: "GuiIconButton",
  props: {
    label: {},
    disabled: { type: Boolean }
  },
  setup(t) {
    return (v, i) => (l(), o("button", {
      type: "button",
      class: "gui-icon-btn",
      "aria-label": t.label,
      title: t.label,
      disabled: t.disabled
    }, [
      ce(v.$slots, "default")
    ], 8, nl));
  }
}), sl = (t, v) => {
  const i = t.__vccOpts || t;
  for (const [u, c] of v)
    i[u] = c;
  return i;
}, il = {}, ol = { class: "gui-card" };
function rl(t, v) {
  return l(), o("section", ol, [
    ce(t.$slots, "default")
  ]);
}
const Me = /* @__PURE__ */ sl(il, [["render", rl]]), ul = { class: "grid min-w-0 content-start gap-1.5 [&>*]:min-w-0" }, dl = ["for"], cl = {
  key: 0,
  style: { color: "var(--gui-danger)" },
  "aria-hidden": "true"
}, vl = {
  key: 1,
  class: "sr-only"
}, gl = ["id"], ml = ["id"], xe = /* @__PURE__ */ Q({
  __name: "GuiField",
  props: {
    label: {},
    hint: {},
    error: {},
    required: { type: Boolean },
    htmlFor: {}
  },
  setup(t) {
    const v = Ce();
    return (i, u) => (l(), o("div", ul, [
      a("label", {
        for: t.htmlFor,
        class: "text-sm font-bold leading-snug"
      }, [
        R(s(t.label), 1),
        t.required ? (l(), o("span", cl, " *")) : D("", !0),
        t.required ? (l(), o("span", vl, "(required)")) : D("", !0)
      ], 8, dl),
      ce(i.$slots, "default", {
        describedBy: t.error || t.hint ? e(v) : void 0,
        invalid: !!t.error
      }),
      t.error ? (l(), o("p", {
        key: 0,
        id: e(v),
        role: "alert",
        class: "flex items-start gap-1.5 text-[13px] font-semibold leading-relaxed",
        style: { color: "var(--gui-danger)" }
      }, [
        p(e(Pe), {
          size: 14,
          "aria-hidden": "true",
          class: "mt-0.5 flex-none"
        }),
        R(s(t.error), 1)
      ], 8, gl)) : t.hint ? (l(), o("p", {
        key: 1,
        id: e(v),
        class: "text-[13px] leading-relaxed gui-muted"
      }, s(t.hint), 9, ml)) : D("", !0)
    ]));
  }
}), fl = /* @__PURE__ */ Q({
  inheritAttrs: !1,
  __name: "GuiInput",
  props: {
    modelValue: { default: "" },
    modelModifiers: {}
  },
  emits: ["update:modelValue"],
  setup(t) {
    const v = ue(t, "modelValue");
    return (i, u) => oe((l(), o("input", Ze(i.$attrs, {
      "onUpdate:modelValue": u[0] || (u[0] = (c) => v.value = c),
      class: "gui-input"
    }), null, 16)), [
      [ca, v.value]
    ]);
  }
}), Gm = /* @__PURE__ */ Q({
  inheritAttrs: !1,
  __name: "GuiTextarea",
  props: {
    modelValue: { default: "" },
    modelModifiers: {}
  },
  emits: ["update:modelValue"],
  setup(t) {
    const v = ue(t, "modelValue");
    return (i, u) => oe((l(), o("textarea", Ze(i.$attrs, {
      "onUpdate:modelValue": u[0] || (u[0] = (c) => v.value = c),
      class: "gui-input"
    }), null, 16)), [
      [fe, v.value]
    ]);
  }
}), Nm = /* @__PURE__ */ Q({
  inheritAttrs: !1,
  __name: "GuiSelect",
  props: {
    modelValue: { default: "" },
    modelModifiers: {}
  },
  emits: ["update:modelValue"],
  setup(t) {
    const v = ue(t, "modelValue");
    return (i, u) => oe((l(), o("select", Ze(i.$attrs, {
      "onUpdate:modelValue": u[0] || (u[0] = (c) => v.value = c),
      class: "gui-input"
    }), [
      ce(i.$slots, "default")
    ], 16)), [
      [et, v.value]
    ]);
  }
}), pl = ["disabled"], hl = { class: "grid" }, bl = {
  key: 0,
  class: "text-xs font-normal gui-muted"
}, yl = ["disabled"], De = /* @__PURE__ */ Q({
  inheritAttrs: !1,
  __name: "GuiCheckbox",
  props: /* @__PURE__ */ ie({
    label: {},
    hint: {},
    indeterminate: { type: Boolean },
    disabled: { type: Boolean }
  }, {
    modelValue: { type: Boolean, default: !1 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const v = t, i = ue(t, "modelValue"), u = U(null);
    return va(() => {
      u.value && (u.value.indeterminate = !!v.indeterminate);
    }), (c, r) => t.label ? (l(), o("label", {
      key: 0,
      class: le([
        "flex min-h-11 items-center gap-2.5 rounded-lg px-1.5 py-1 text-sm font-semibold transition-colors",
        t.disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:bg-[var(--gui-surface-2)]"
      ])
    }, [
      oe(a("input", Ze({
        ref_key: "box",
        ref: u
      }, c.$attrs, {
        "onUpdate:modelValue": r[0] || (r[0] = (n) => i.value = n),
        type: "checkbox",
        class: "gui-check",
        disabled: t.disabled
      }), null, 16, pl), [
        [_t, i.value]
      ]),
      a("span", hl, [
        a("span", null, s(t.label), 1),
        t.hint ? (l(), o("span", bl, s(t.hint), 1)) : D("", !0)
      ])
    ], 2)) : (l(), o("label", {
      key: 1,
      class: le([
        "grid size-11 place-items-center rounded-lg transition-colors",
        t.disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:bg-[var(--gui-surface-2)]"
      ])
    }, [
      oe(a("input", Ze({
        ref_key: "box",
        ref: u
      }, c.$attrs, {
        "onUpdate:modelValue": r[1] || (r[1] = (n) => i.value = n),
        type: "checkbox",
        class: "gui-check",
        disabled: t.disabled
      }), null, 16, yl), [
        [_t, i.value]
      ])
    ], 2));
  }
}), xl = ["aria-checked", "disabled"], kl = { class: "grid" }, $l = { class: "text-sm font-semibold" }, wl = {
  key: 0,
  class: "text-xs gui-muted"
}, Cl = ["aria-checked"], _l = ["aria-checked", "disabled"], Sl = ["aria-checked"], pt = /* @__PURE__ */ Q({
  __name: "GuiSwitch",
  props: /* @__PURE__ */ ie({
    label: {},
    hint: {},
    disabled: { type: Boolean }
  }, {
    modelValue: { type: Boolean, default: !1 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const v = ue(t, "modelValue");
    return (i, u) => t.label ? (l(), o("button", {
      key: 0,
      type: "button",
      role: "switch",
      "aria-checked": v.value,
      disabled: t.disabled,
      class: "flex min-h-11 w-full items-center justify-between gap-3 text-start disabled:cursor-not-allowed disabled:opacity-50",
      onClick: u[0] || (u[0] = (c) => v.value = !v.value)
    }, [
      a("span", kl, [
        a("span", $l, s(t.label), 1),
        t.hint ? (l(), o("span", wl, s(t.hint), 1)) : D("", !0)
      ]),
      a("span", {
        class: "gui-switch",
        "aria-checked": v.value,
        "aria-hidden": "true"
      }, null, 8, Cl)
    ], 8, xl)) : (l(), o("button", {
      key: 1,
      type: "button",
      role: "switch",
      "aria-checked": v.value,
      disabled: t.disabled,
      class: "inline-flex min-h-11 items-center disabled:cursor-not-allowed disabled:opacity-50",
      onClick: u[1] || (u[1] = (c) => v.value = !v.value)
    }, [
      a("span", {
        class: "gui-switch",
        "aria-checked": v.value,
        "aria-hidden": "true"
      }, null, 8, Sl)
    ], 8, _l));
  }
}), _e = /* @__PURE__ */ Q({
  __name: "GuiAvatar",
  props: {
    name: {},
    size: { default: 36 }
  },
  setup(t) {
    const v = t, i = j(() => Jt(v.name));
    return (u, c) => (l(), o("span", {
      "aria-hidden": "true",
      class: "gui-avatar",
      style: P({
        width: `${t.size}px`,
        height: `${t.size}px`,
        fontSize: `${t.size * 0.32}px`,
        letterSpacing: 0,
        background: `linear-gradient(135deg,hsl(${i.value} 52% 36%),hsl(${(i.value + 45) % 360} 55% 28%))`
      })
    }, s(e(Yt)(t.name)), 5));
  }
}), Dl = ["aria-label", "title"], zl = { dir: "ltr" }, Al = /* @__PURE__ */ Q({
  __name: "GuiAvatarStack",
  props: {
    names: {},
    size: { default: 30 },
    max: { default: 4 }
  },
  setup(t) {
    const v = t, i = j(() => v.names.slice(0, v.max)), u = j(() => v.names.length - i.value.length);
    return (c, r) => (l(), o("span", {
      class: "gui-avatar-stack inline-flex items-center",
      role: "img",
      "aria-label": t.names.join("، "),
      title: t.names.join("، ")
    }, [
      (l(!0), o(O, null, N(i.value, (n, d) => (l(), o("span", {
        key: n + d,
        style: P({ marginInlineStart: d ? `${-t.size * 0.32}px` : 0, zIndex: i.value.length - d, position: "relative" })
      }, [
        p(_e, {
          name: n,
          size: t.size
        }, null, 8, ["name", "size"])
      ], 4))), 128)),
      u.value > 0 ? (l(), o("span", {
        key: 0,
        class: "gui-avatar",
        style: P({ width: `${t.size}px`, height: `${t.size}px`, fontSize: `${t.size * 0.32}px`, marginInlineStart: `${-t.size * 0.32}px`, position: "relative", zIndex: 0, background: "var(--gui-surface-2)", color: "var(--gui-muted)", border: "1.5px solid var(--gui-line)" })
      }, [
        a("span", zl, "+" + s(u.value), 1)
      ], 4)) : D("", !0)
    ], 8, Dl));
  }
}), Ml = ["aria-valuenow", "aria-label"], ct = /* @__PURE__ */ Q({
  __name: "GuiProgressBar",
  props: {
    value: {},
    label: {},
    tone: {}
  },
  setup(t) {
    const v = t, i = j(() => Math.max(0, Math.min(100, v.value)));
    return (u, c) => (l(), o("div", {
      class: "gui-progress",
      role: "progressbar",
      "aria-valuenow": Math.round(i.value),
      "aria-valuemin": "0",
      "aria-valuemax": "100",
      "aria-label": t.label
    }, [
      a("i", {
        style: P({ width: `${i.value}%`, background: t.tone })
      }, null, 4)
    ], 8, Ml));
  }
}), Km = /* @__PURE__ */ Q({
  __name: "GuiSpinner",
  props: {
    size: { default: 16 }
  },
  setup(t) {
    return (v, i) => (l(), q(e(Vt), {
      class: "gui-spin",
      size: t.size,
      "aria-hidden": "true"
    }, null, 8, ["size"]));
  }
}), El = ["aria-label"], Tl = { class: "grid min-w-0 flex-1 gap-1.5" }, Vl = /* @__PURE__ */ Q({
  __name: "LoadingState",
  props: {
    lang: { default: "ar" },
    rows: { default: 4 },
    label: {}
  },
  setup(t) {
    return (v, i) => (l(), o("div", {
      "aria-busy": "true",
      role: "status",
      "aria-label": t.label ?? e(Be)(t.lang, "Loading…", "جاري التحميل…"),
      class: "grid gap-2.5 p-1"
    }, [
      (l(!0), o(O, null, N(t.rows, (u) => (l(), o("div", {
        key: u,
        class: "flex items-center gap-3",
        style: P({ opacity: 1 - (u - 1) * 0.16 })
      }, [
        i[0] || (i[0] = a("div", {
          class: "gui-skeleton",
          style: { width: "36px", height: "36px", "border-radius": "50%" }
        }, null, -1)),
        a("div", Tl, [
          a("div", {
            class: "gui-skeleton",
            style: P({ height: "13px", width: `${62 - (u - 1) * 7}%` })
          }, null, 4),
          a("div", {
            class: "gui-skeleton",
            style: P({ height: "11px", width: `${38 - (u - 1) * 4}%` })
          }, null, 4)
        ]),
        i[1] || (i[1] = a("div", {
          class: "gui-skeleton hidden sm:block",
          style: { height: "22px", width: "72px", "border-radius": "999px" }
        }, null, -1))
      ], 4))), 128))
    ], 8, El));
  }
}), ql = { class: "text-base font-extrabold" }, Il = {
  key: 0,
  class: "max-w-sm text-sm gui-muted"
}, Fl = {
  key: 1,
  class: "mt-2"
}, Rl = /* @__PURE__ */ Q({
  __name: "EmptyState",
  props: {
    lang: { default: "ar" },
    title: {},
    hint: {},
    compact: { type: Boolean }
  },
  setup(t) {
    return (v, i) => (l(), o("div", {
      class: le(["grid place-items-center gap-2 px-4 text-center", t.compact ? "py-6" : "py-9"])
    }, [
      a("span", {
        class: "gui-pop grid place-items-center rounded-full",
        style: P([{ width: t.compact ? "48px" : "56px", height: t.compact ? "48px" : "56px" }, { background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)" }])
      }, [
        ce(v.$slots, "icon", {}, () => [
          p(e(qt), {
            size: 28,
            "aria-hidden": "true"
          })
        ])
      ], 4),
      a("p", ql, s(t.title ?? e(Be)(t.lang, "Nothing here yet", "لسه مفيش حاجة هنا")), 1),
      t.hint ? (l(), o("p", Il, s(t.hint), 1)) : D("", !0),
      v.$slots.action ? (l(), o("div", Fl, [
        ce(v.$slots, "action")
      ])) : D("", !0)
    ], 2));
  }
}), Pl = { class: "text-base font-extrabold" }, Bl = { class: "max-w-sm text-sm gui-muted" }, Ul = /* @__PURE__ */ Q({
  __name: "ErrorState",
  props: {
    lang: { default: "ar" },
    title: {},
    message: {},
    retryable: { type: Boolean },
    compact: { type: Boolean }
  },
  emits: ["retry"],
  setup(t) {
    return (v, i) => (l(), o("div", {
      role: "alert",
      class: le(["grid place-items-center gap-2 px-4 text-center", t.compact ? "py-6" : "py-9"])
    }, [
      a("span", {
        class: "gui-pop grid place-items-center rounded-full",
        style: P({ width: t.compact ? "48px" : "56px", height: t.compact ? "48px" : "56px", background: "var(--gui-danger-soft)", color: "var(--gui-danger)" })
      }, [
        p(e(Pe), {
          size: 28,
          "aria-hidden": "true"
        })
      ], 4),
      a("p", Pl, s(t.title ?? e(Be)(t.lang, "Something went wrong", "حصلت مشكلة")), 1),
      a("p", Bl, s(t.message ?? e(Be)(t.lang, "We couldn't load this. Check your connection and try again.", "معرفناش نحمّل البيانات. اتأكد من الاتصال وحاول تاني.")), 1),
      t.retryable ? (l(), q(Z, {
        key: 0,
        variant: "ghost",
        size: "sm",
        class: "mt-2",
        onClick: i[0] || (i[0] = (u) => v.$emit("retry"))
      }, {
        default: w(() => [
          p(e(Ne), {
            size: 15,
            "aria-hidden": "true"
          }),
          R(s(e(Be)(t.lang, "Try again", "حاول تاني")), 1)
        ]),
        _: 1
      })) : D("", !0)
    ], 2));
  }
}), Zt = /* @__PURE__ */ Q({
  __name: "AsyncBoundary",
  props: {
    state: {},
    lang: { default: "ar" },
    emptyTitle: {},
    emptyHint: {},
    retryable: { type: Boolean }
  },
  emits: ["retry"],
  setup(t) {
    return (v, i) => t.state === "loading" ? (l(), q(Vl, {
      key: 0,
      lang: t.lang
    }, null, 8, ["lang"])) : t.state === "error" ? (l(), q(Ul, {
      key: 1,
      lang: t.lang,
      retryable: t.retryable,
      onRetry: i[0] || (i[0] = (u) => v.$emit("retry"))
    }, null, 8, ["lang", "retryable"])) : t.state === "empty" ? (l(), q(Rl, {
      key: 2,
      lang: t.lang,
      title: t.emptyTitle,
      hint: t.emptyHint
    }, ga({ _: 2 }, [
      v.$slots.emptyAction ? {
        name: "action",
        fn: w(() => [
          ce(v.$slots, "emptyAction")
        ]),
        key: "0"
      } : void 0
    ]), 1032, ["lang", "title", "hint"])) : ce(v.$slots, "default", {}, void 0, void 0, 3);
  }
}), Ol = ["aria-label"], je = /* @__PURE__ */ Q({
  __name: "GuiDropdown",
  props: {
    align: { default: "end" },
    label: {}
  },
  setup(t) {
    const v = t, i = U(!1), u = U(null), c = U(null), r = U({}), n = (A = !1) => {
      var T;
      i.value = !1, A && ((T = d()) == null || T.focus());
    }, d = () => {
      var A;
      return ((A = u.value) == null ? void 0 : A.querySelector("button,a,[tabindex]")) ?? null;
    };
    function f() {
      const A = d();
      A && (A.setAttribute("aria-haspopup", "menu"), A.setAttribute("aria-expanded", String(i.value)), v.label && !A.getAttribute("aria-label") && A.setAttribute("aria-label", v.label));
    }
    async function g() {
      var G;
      await Ae();
      const A = (G = u.value) == null ? void 0 : G.getBoundingClientRect(), T = c.value;
      if (!A || !T) return;
      const h = getComputedStyle(u.value).direction === "rtl", m = T.offsetWidth, k = T.offsetHeight;
      let z = v.align === "end" !== h ? A.right - m : A.left;
      z = Math.max(8, Math.min(z, window.innerWidth - m - 8));
      let F = A.bottom + 6;
      F + k > window.innerHeight - 8 && A.top - k - 6 > 8 && (F = A.top - k - 6), r.value = { position: "fixed", top: `${F}px`, left: `${z}px`, maxHeight: "min(20rem, calc(100dvh - 1rem))", maxWidth: "calc(100vw - 1rem)" };
    }
    const y = () => {
      var A;
      return [...((A = c.value) == null ? void 0 : A.querySelectorAll("[role='menuitem']:not([disabled])")) ?? []];
    };
    async function b(A = null) {
      var T;
      i.value = !0, await g(), A && ((T = y()[A === "first" ? 0 : y().length - 1]) == null || T.focus());
    }
    function C(A) {
      A.target.closest("[disabled]") || (i.value ? n() : b());
    }
    function S(A) {
      A.key === "ArrowDown" ? (A.preventDefault(), b("first")) : A.key === "ArrowUp" && (A.preventDefault(), b("last"));
    }
    function $(A) {
      var m, k, x, z;
      const T = y(), h = T.indexOf(document.activeElement);
      A.key === "Escape" ? (A.preventDefault(), n(!0)) : A.key === "Tab" ? n() : A.key === "ArrowDown" ? (A.preventDefault(), (m = T[(h + 1) % T.length]) == null || m.focus()) : A.key === "ArrowUp" ? (A.preventDefault(), (k = T[(h - 1 + T.length) % T.length]) == null || k.focus()) : A.key === "Home" ? (A.preventDefault(), (x = T[0]) == null || x.focus()) : A.key === "End" && (A.preventDefault(), (z = T[T.length - 1]) == null || z.focus());
    }
    const E = (A) => {
      var h, m;
      const T = A.target;
      i.value && !((h = u.value) != null && h.contains(T)) && !((m = c.value) != null && m.contains(T)) && n();
    }, W = (A) => {
      i.value && c.value && A.target instanceof Node && !c.value.contains(A.target) && g();
    };
    return ge(i, (A) => {
      f(), A ? (document.addEventListener("mousedown", E), document.addEventListener("scroll", W, !0), window.addEventListener("resize", g)) : (document.removeEventListener("mousedown", E), document.removeEventListener("scroll", W, !0), window.removeEventListener("resize", g));
    }), Tt(f), Xe(() => {
      document.removeEventListener("mousedown", E), document.removeEventListener("scroll", W, !0), window.removeEventListener("resize", g);
    }), (A, T) => (l(), o("div", {
      ref_key: "wrap",
      ref: u,
      class: "relative inline-block",
      onKeydown: S
    }, [
      a("span", {
        class: "inline-flex",
        onClick: C
      }, [
        ce(A.$slots, "trigger", { open: i.value })
      ]),
      i.value ? (l(), o("div", {
        key: 0,
        ref_key: "menu",
        ref: c,
        role: "menu",
        class: "gui-menu gui-scroll gui-root",
        "aria-label": t.label,
        style: P(r.value),
        onKeydown: $
      }, [
        ce(A.$slots, "default", {
          close: () => n(!0)
        })
      ], 44, Ol)) : D("", !0)
    ], 544));
  }
}), jl = ["data-danger", "disabled"], Ll = { class: "min-w-0 flex-1" }, Gl = {
  key: 0,
  class: "text-[13px] gui-faint"
}, ke = /* @__PURE__ */ Q({
  __name: "GuiMenuItem",
  props: {
    danger: { type: Boolean },
    checked: { type: Boolean },
    hint: {},
    disabled: { type: Boolean }
  },
  setup(t) {
    return (v, i) => (l(), o("button", {
      type: "button",
      role: "menuitem",
      class: "gui-menu-item",
      "data-danger": t.danger || void 0,
      disabled: t.disabled
    }, [
      ce(v.$slots, "icon"),
      a("span", Ll, [
        ce(v.$slots, "default")
      ]),
      t.hint ? (l(), o("span", Gl, s(t.hint), 1)) : D("", !0),
      t.checked ? (l(), q(e(Le), {
        key: 1,
        size: 16,
        style: { color: "var(--gui-brand)" },
        "aria-hidden": "true"
      })) : D("", !0)
    ], 8, jl));
  }
}), Nl = ["aria-labelledby", "aria-describedby"], Kl = {
  key: 0,
  class: "flex items-start gap-3 px-5 pt-5 sm:px-6 sm:pt-6"
}, Wl = { class: "min-w-0 flex-1" }, Hl = ["id"], Yl = ["id"], Jl = { class: "px-5 py-5 sm:px-6" }, Xl = {
  key: 1,
  class: "flex flex-wrap justify-end gap-2 px-5 pb-5 sm:px-6 sm:pb-6"
}, ht = /* @__PURE__ */ Q({
  __name: "GuiModal",
  props: {
    open: { type: Boolean },
    lang: { default: "ar" },
    title: {},
    description: {},
    width: { default: 480 }
  },
  emits: ["close"],
  setup(t, { emit: v }) {
    const i = t, u = v, c = Ce(), r = Ce(), n = U(null);
    return wt(() => i.open, () => u("close"), n), (d, f) => t.open ? (l(), q(ne, {
      key: 0,
      lang: t.lang
    }, {
      default: w(() => [
        a("div", {
          class: "gui-overlay",
          onMousedown: f[1] || (f[1] = ye((g) => u("close"), ["self"]))
        }, [
          a("div", {
            ref_key: "root",
            ref: n,
            role: "dialog",
            "aria-modal": "true",
            tabindex: "-1",
            "aria-labelledby": t.title ? e(c) : void 0,
            "aria-describedby": t.description ? e(r) : void 0,
            class: "gui-modal gui-scroll",
            style: P({ maxWidth: `${t.width}px` })
          }, [
            t.title || t.description ? (l(), o("header", Kl, [
              a("div", Wl, [
                t.title ? (l(), o("h2", {
                  key: 0,
                  id: e(c),
                  class: "text-lg font-extrabold"
                }, s(t.title), 9, Hl)) : D("", !0),
                t.description ? (l(), o("p", {
                  key: 1,
                  id: e(r),
                  class: "mt-1 text-sm gui-muted"
                }, s(t.description), 9, Yl)) : D("", !0)
              ]),
              p(Ue, {
                label: e(Be)(t.lang, "Close", "إغلاق"),
                onClick: f[0] || (f[0] = (g) => u("close"))
              }, {
                default: w(() => [
                  p(e($e), {
                    size: 18,
                    "aria-hidden": "true"
                  })
                ]),
                _: 1
              }, 8, ["label"])
            ])) : D("", !0),
            a("div", Jl, [
              ce(d.$slots, "default")
            ]),
            d.$slots.footer ? (l(), o("footer", Xl, [
              ce(d.$slots, "footer")
            ])) : D("", !0)
          ], 12, Nl)
        ], 32)
      ]),
      _: 3
    }, 8, ["lang"])) : D("", !0);
  }
}), Ql = ["aria-label"], Zl = /* @__PURE__ */ Q({
  __name: "GuiDrawer",
  props: {
    open: { type: Boolean },
    lang: { default: "ar" },
    label: {}
  },
  emits: ["close"],
  setup(t, { emit: v }) {
    const i = t, u = v, c = U(null);
    return wt(() => i.open, () => u("close"), c), (r, n) => t.open ? (l(), q(ne, {
      key: 0,
      lang: t.lang
    }, {
      default: w(() => [
        a("div", {
          class: "gui-drawer-wrap",
          onMousedown: n[0] || (n[0] = ye((d) => u("close"), ["self"]))
        }, [
          a("aside", {
            ref_key: "root",
            ref: c,
            class: "gui-drawer gui-scroll",
            role: "dialog",
            "aria-modal": "true",
            tabindex: "-1",
            "aria-label": t.label
          }, [
            ce(r.$slots, "default")
          ], 8, Ql)
        ], 32)
      ]),
      _: 3
    }, 8, ["lang"])) : D("", !0);
  }
}), en = {
  class: "pointer-events-none fixed z-[90] grid w-[min(24rem,calc(100vw-2rem))] gap-2",
  style: { "inset-inline-start": "1rem", bottom: "max(1.25rem,env(safe-area-inset-bottom))" },
  "aria-live": "polite"
}, tn = { class: "min-w-0 flex-1" }, an = { class: "text-sm font-extrabold" }, ln = {
  key: 0,
  class: "text-[13px] leading-relaxed gui-muted"
}, nn = ["onClick"], sn = ["aria-label", "onClick"], Te = /* @__PURE__ */ Q({
  __name: "ToastStack",
  props: {
    toasts: {},
    lang: { default: "ar" }
  },
  emits: ["dismiss"],
  setup(t, { emit: v }) {
    const i = v, u = (r) => r === "danger" ? kt : r === "info" ? It : Ie, c = (r) => r === "danger" ? "var(--gui-danger)" : r === "info" ? "var(--gui-info)" : "var(--gui-success)";
    return (r, n) => (l(), q(ne, { lang: t.lang }, {
      default: w(() => [
        a("div", en, [
          (l(!0), o(O, null, N(t.toasts, (d) => (l(), o("div", {
            key: d.id,
            class: "gui-toast-in pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5",
            style: { background: "var(--gui-surface)", "border-color": "var(--gui-line)", "box-shadow": "var(--gui-shadow-lg)" },
            role: "status"
          }, [
            (l(), q(pe(u(d.tone)), {
              size: 19,
              style: P({ color: c(d.tone) }),
              "aria-hidden": "true",
              class: "mt-0.5 flex-none"
            }, null, 8, ["style"])),
            a("div", tn, [
              a("p", an, s(d.title), 1),
              d.hint ? (l(), o("p", ln, s(d.hint), 1)) : D("", !0),
              d.action ? (l(), o("button", {
                key: 1,
                type: "button",
                class: "mt-1 inline-flex min-h-10 items-center text-[13px] font-extrabold",
                style: { color: "var(--gui-brand-strong)" },
                onClick: (f) => {
                  d.action.onClick(), i("dismiss", d.id);
                }
              }, s(d.action.label), 9, nn)) : D("", !0)
            ]),
            a("button", {
              type: "button",
              class: "gui-icon-btn",
              "aria-label": e(Be)(t.lang, "Dismiss", "إغلاق"),
              onClick: (f) => i("dismiss", d.id)
            }, [
              p(e($e), {
                size: 14,
                "aria-hidden": "true"
              })
            ], 8, sn)
          ]))), 128))
        ])
      ]),
      _: 1
    }, 8, ["lang"]));
  }
}), on = ["aria-label"], rn = ["aria-checked", "tabindex", "onClick", "onKeydown"], Ct = /* @__PURE__ */ Q({
  __name: "SegmentedControl",
  props: /* @__PURE__ */ ie({
    options: {},
    label: {}
  }, {
    modelValue: { required: !0 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const v = ue(t, "modelValue"), i = U([]);
    function u(c, r, n) {
      var g, y;
      const d = ((g = c.currentTarget.closest("[dir]")) == null ? void 0 : g.getAttribute("dir")) === "rtl" || document.documentElement.dir === "rtl";
      let f = null;
      if (c.key === "ArrowRight" ? f = r + (d ? -1 : 1) : c.key === "ArrowLeft" ? f = r + (d ? 1 : -1) : c.key === "Home" ? f = 0 : c.key === "End" && (f = n.length - 1), f !== null) {
        c.preventDefault();
        const b = (f + n.length) % n.length;
        v.value = n[b].value, (y = i.value[b]) == null || y.focus();
      }
    }
    return (c, r) => (l(), o("div", {
      class: "gui-segmented inline-flex max-w-full flex-wrap border p-1",
      style: { background: "var(--gui-surface-2)", "border-color": "var(--gui-line)" },
      role: "radiogroup",
      "aria-label": t.label
    }, [
      (l(!0), o(O, null, N(t.options, (n, d) => (l(), o("button", {
        key: n.value,
        ref_for: !0,
        ref_key: "buttons",
        ref: i,
        type: "button",
        role: "radio",
        "aria-checked": v.value === n.value,
        tabindex: v.value === n.value ? 0 : -1,
        class: "inline-flex min-h-10 flex-1 items-center justify-center whitespace-nowrap px-3.5 py-1.5 text-sm font-bold transition-all",
        style: P(v.value === n.value ? { background: "var(--gui-surface)", color: "var(--gui-ink)", boxShadow: "var(--gui-shadow)" } : { color: "var(--gui-muted)" }),
        onClick: (f) => v.value = n.value,
        onKeydown: (f) => u(f, d, t.options)
      }, s(n.label), 45, rn))), 128))
    ], 8, on));
  }
}), un = { class: "min-w-0 break-words" }, dn = { class: "min-w-0 break-words" }, ze = /* @__PURE__ */ Q({
  __name: "StatusBadge",
  props: {
    lang: {},
    locale: {},
    dir: {},
    status: { default: "pending" },
    label: {},
    tone: {},
    variant: { default: "soft" },
    size: { default: "md" },
    pulse: { type: Boolean },
    icon: { type: Boolean }
  },
  setup(t) {
    const v = t, { lang: i, tr: u } = se(v), c = {
      success: { fg: "var(--gui-success)", bg: "var(--gui-success-soft)", solid: "#136c36" },
      warning: { fg: "var(--gui-warning)", bg: "var(--gui-warning-soft)", solid: "#b45309" },
      danger: { fg: "var(--gui-danger)", bg: "var(--gui-danger-soft)", solid: "#c62828" },
      info: { fg: "var(--gui-info)", bg: "var(--gui-info-soft)", solid: "#0369a1" },
      neutral: { fg: "var(--gui-muted)", bg: "var(--gui-surface-2)", solid: "#64748b" },
      brand: { fg: "var(--gui-brand-strong)", bg: "var(--gui-brand-soft)", solid: "color-mix(in srgb, var(--gui-brand) 76%, #000)" }
    }, r = j(() => we[v.status]), n = j(() => v.tone ?? r.value.tone), d = j(() => c[n.value]), f = j(() => v.label ?? u(r.value.en, r.value.ar)), g = j(() => n.value === "success" ? Ie : n.value === "danger" ? kt : n.value === "warning" ? Ft : n.value === "neutral" ? fa : pa);
    return (y, b) => (l(), q(ne, {
      lang: e(i),
      dir: t.dir,
      class: "inline-block"
    }, {
      default: w(() => [
        t.variant === "dot" ? (l(), o("span", {
          key: 0,
          class: le(["inline-flex max-w-full items-center gap-2 font-bold leading-snug", t.size === "sm" ? "text-[13px]" : "text-sm"]),
          style: P({ color: d.value.fg })
        }, [
          a("span", {
            class: le(["gui-dot flex-none", t.pulse && "gui-dot-pulse"]),
            style: P({ background: d.value.fg, color: d.value.fg }),
            "aria-hidden": "true"
          }, null, 6),
          a("span", un, s(f.value), 1)
        ], 6)) : (l(), o("span", {
          key: 1,
          class: le(["gui-badge inline-flex max-w-full items-center gap-1.5 rounded-full font-extrabold leading-snug", t.size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-[13px]"]),
          style: P(t.variant === "solid" ? { background: d.value.solid, color: "#fff", boxShadow: `0 4px 12px -4px ${d.value.solid}` } : { background: d.value.bg, color: d.value.fg, border: `1px solid color-mix(in srgb, ${d.value.fg} 38%, transparent)` })
        }, [
          t.icon ? (l(), q(pe(g.value), {
            key: 0,
            size: t.size === "sm" ? 13 : 15,
            "aria-hidden": "true",
            class: "flex-none"
          }, null, 8, ["size"])) : (l(), o("span", {
            key: 1,
            class: le(["gui-dot", t.pulse && "gui-dot-pulse"]),
            style: P({ width: "7px", height: "7px", flex: "none", background: t.variant === "solid" ? "#fff" : d.value.fg, color: d.value.fg }),
            "aria-hidden": "true"
          }, null, 6)),
          a("span", dn, s(f.value), 1)
        ], 6))
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), cn = {
  key: 0,
  class: "grid min-w-0 gap-3 px-4 pb-3 pt-4 sm:px-5"
}, vn = { class: "flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2" }, gn = { class: "me-auto grid min-w-0 leading-tight" }, mn = { class: "truncate text-base font-bold" }, fn = {
  class: "truncate text-[13px] leading-relaxed gui-muted",
  "aria-live": "polite"
}, pn = {
  key: 0,
  class: "inline-flex items-center gap-1.5 text-[13px] font-semibold",
  style: { color: "var(--gui-brand-strong)" },
  "aria-live": "polite"
}, hn = { class: "flex min-w-0 flex-wrap items-center gap-2" }, bn = {
  key: 0,
  class: "relative min-w-0 flex-1 basis-full sm:basis-44 sm:max-w-60"
}, yn = ["placeholder", "aria-label"], xn = ["aria-label"], kn = ["aria-label"], $n = ["data-active", "aria-pressed"], wn = { class: "gui-count gui-num" }, Cn = ["data-active", "aria-pressed", "onClick"], _n = { class: "gui-count gui-num" }, Sn = { class: "gui-eyebrow px-3 pb-1 pt-2" }, Dn = {
  key: 1,
  class: "flex flex-wrap items-center gap-2 px-4 pb-2.5 pt-3.5 sm:px-5"
}, zn = { class: "me-auto text-[15px] font-bold" }, An = { class: "text-[13px] font-medium gui-muted" }, Mn = {
  key: 0,
  class: "relative min-w-0 flex-1 basis-44 sm:max-w-56"
}, En = ["placeholder", "aria-label"], Tn = {
  key: 0,
  class: "grid gap-3 px-4 pb-3 sm:grid-cols-2 sm:px-5 lg:grid-cols-3"
}, Vn = ["data-selected"], qn = { class: "flex items-start gap-3" }, In = { class: "min-w-0 flex-1" }, Fn = { class: "block truncate text-sm font-semibold" }, Rn = { class: "text-xs gui-muted" }, Pn = { class: "flex items-center gap-2" }, Bn = { class: "gui-num flex-1 text-base font-bold" }, Un = { class: "text-xs gui-muted" }, On = {
  key: 1,
  class: "gui-scroll max-w-full overflow-x-auto"
}, jn = {
  class: "gui-table",
  style: { "min-width": "820px", "font-size": ".875rem" }
}, Ln = { class: "[&>th]:px-3! [&>th]:py-1.5! [&>th]:text-xs! [&>th]:font-semibold!" }, Gn = {
  key: 0,
  scope: "col",
  style: { width: "44px" }
}, Nn = ["aria-sort"], Kn = ["aria-label", "onClick"], Wn = {
  scope: "col",
  style: { width: "52px" }
}, Hn = { class: "sr-only" }, Yn = ["data-selected", "aria-label", "onClick", "onKeydown"], Jn = {
  key: 2,
  class: "flex min-w-44 items-center gap-2.5"
}, Xn = { class: "grid leading-tight" }, Qn = { class: "truncate text-sm font-semibold" }, Zn = {
  key: 3,
  dir: "ltr",
  class: "gui-num text-[13px] font-semibold",
  style: { color: "var(--gui-brand-strong)" }
}, es = {
  key: 4,
  class: "gui-num text-sm gui-muted"
}, ts = {
  key: 5,
  class: "gui-num whitespace-nowrap text-[13px] gui-muted"
}, as = {
  key: 7,
  class: "gui-num whitespace-nowrap text-sm font-bold"
}, ls = ["href"], ns = {
  class: "flex flex-wrap items-center gap-x-3 gap-y-2 border-t px-4 py-2.5 sm:px-5",
  style: { "border-color": "var(--gui-line)" }
}, ss = {
  class: "text-[13px] gui-muted",
  "aria-live": "polite"
}, is = { class: "ms-auto flex items-center gap-2 text-[13px] gui-muted" }, os = ["aria-label"], rs = ["value"], us = ["aria-label"], ds = {
  key: 0,
  class: "px-1 gui-muted",
  "aria-hidden": "true"
}, cs = ["aria-label", "aria-current", "onClick"], vs = /* @__PURE__ */ Q({
  __name: "ResourceTable",
  props: /* @__PURE__ */ ie({
    lang: {},
    locale: {},
    dir: {},
    rows: {},
    columns: {},
    variant: { default: "connected" },
    state: { default: "ready" },
    title: {},
    subtitle: {},
    pageSize: { default: 6 },
    searchable: { type: Boolean, default: !0 },
    selectable: { type: Boolean, default: !0 },
    statusFilters: { default: () => ["paid", "pending", "processing", "shipped", "overdue", "new"] },
    getStatus: {},
    searchText: {}
  }, {
    selected: { default: () => [] },
    selectedModifiers: {}
  }),
  emits: /* @__PURE__ */ ie(["rowClick", "add", "retry", "edit"], ["update:selected"]),
  setup(t, { emit: v }) {
    const i = t, u = ue(t, "selected"), c = v, { lang: r, tr: n } = se(i), d = U(""), f = U("all"), g = U({ key: "date", dir: -1 }), y = U(0), b = U(i.pageSize), C = U(/* @__PURE__ */ new Set()), S = U(/* @__PURE__ */ new Set()), $ = j(() => i.rows ?? $t), E = j(() => [
      { key: "customer", header: { en: "Customer", ar: "العميل" }, sortable: !0, value: (H) => H.customer },
      { key: "id", header: { en: "Order", ar: "الطلب" }, sortable: !0 },
      { key: "city", header: { en: "City", ar: "المدينة" }, sortable: !0, hideable: !0 },
      { key: "items", header: { en: "Items", ar: "المنتجات" }, sortable: !0, align: "center", hideable: !0 },
      { key: "date", header: { en: "Date", ar: "التاريخ" }, sortable: !0, hideable: !0 },
      { key: "status", header: { en: "Status", ar: "الحالة" }, sortable: !0 },
      { key: "total", header: { en: "Total", ar: "الإجمالي" }, sortable: !0, align: "end" }
    ]), W = j(() => i.columns ?? E.value), A = j(() => W.value.filter((H) => !C.value.has(H.key))), T = (H) => typeof H.header == "string" ? H.header : n(H.header.en, H.header.ar), h = (H) => {
      var K;
      return ((K = i.getStatus) == null ? void 0 : K.call(i, H)) ?? H.status;
    }, m = j(() => $.value.filter((H) => !S.value.has(H.id))), k = j(() => {
      const H = d.value.trim().toLowerCase();
      return m.value.filter((K) => {
        var te;
        return f.value !== "all" && h(K) !== f.value ? !1 : H ? (((te = i.searchText) == null ? void 0 : te.call(i, K)) ?? Object.values(K).join(" ")).toLowerCase().includes(H) : !0;
      });
    }), x = j(() => {
      const H = W.value.find((K) => K.key === g.value.key);
      return [...k.value].sort((K, I) => {
        var Ge, lt;
        const te = ((Ge = H == null ? void 0 : H.value) == null ? void 0 : Ge.call(H, K)) ?? K[g.value.key], he = ((lt = H == null ? void 0 : H.value) == null ? void 0 : lt.call(H, I)) ?? I[g.value.key];
        return (typeof te == "number" && typeof he == "number" ? te - he : String(te ?? "").localeCompare(String(he ?? ""), r.value)) * g.value.dir;
      });
    }), z = j(() => Math.max(1, Math.ceil(x.value.length / b.value))), F = j(() => Math.min(y.value, z.value - 1)), G = j(() => x.value.slice(F.value * b.value, F.value * b.value + b.value));
    ge([d, f, b], () => y.value = 0);
    const J = j(() => new Set(u.value)), ae = j(() => G.value.map((H) => H.id)), X = j(() => ae.value.length > 0 && ae.value.every((H) => J.value.has(H))), B = j(() => ae.value.some((H) => J.value.has(H)));
    function V(H) {
      u.value = J.value.has(H) ? u.value.filter((K) => K !== H) : [...u.value, H];
    }
    function M() {
      u.value = X.value ? u.value.filter((H) => !ae.value.includes(H)) : [.../* @__PURE__ */ new Set([...u.value, ...ae.value])];
    }
    const _ = j(() => k.value.reduce((H, K) => H + (Number(K.total) || 0), 0)), L = j(() => {
      const H = /* @__PURE__ */ new Map();
      for (const K of m.value) {
        const I = h(K);
        I && H.set(I, (H.get(I) ?? 0) + 1);
      }
      return H;
    }), Y = () => {
      d.value = "", f.value = "all";
    };
    function re() {
      nt("orders.csv", mt(x.value.map((H) => Object.fromEntries(A.value.map((K) => {
        var I;
        return [
          T(K),
          ((I = K.value) == null ? void 0 : I.call(K, H)) ?? H[K.key] ?? ""
        ];
      })))), "text/csv;charset=utf-8");
    }
    function Se(H) {
      H.sortable && (g.value = g.value.key === H.key ? { key: H.key, dir: g.value.dir * -1 } : { key: H.key, dir: 1 });
    }
    function Fe(H) {
      const K = new Set(C.value);
      K.has(H) ? K.delete(H) : K.add(H), C.value = K;
    }
    const me = (H) => H, { toasts: at, push: ia, dismiss: oa } = Ee();
    function ra(H) {
      S.value = /* @__PURE__ */ new Set([...S.value, H.id]), u.value = u.value.filter((K) => K !== H.id), ia({
        title: n(`Deleted ${H.id}`, `اتحذف ${H.id}`),
        tone: "danger",
        action: { label: n("Undo", "تراجع"), onClick: () => {
          const K = new Set(S.value);
          K.delete(H.id), S.value = K;
        } }
      });
    }
    const ua = j(() => {
      const H = z.value, K = F.value;
      if (H <= 7) return Array.from({ length: H }, (Ve, Ge) => Ge);
      const I = new Set([0, 1, K - 1, K, K + 1, H - 2, H - 1].filter((Ve) => Ve >= 0 && Ve < H)), te = [];
      let he = -2;
      for (const Ve of [...I].sort((Ge, lt) => Ge - lt))
        Ve - he > 1 && te.push("…"), te.push(Ve), he = Ve;
      return te;
    }), da = (H, K) => String(K[H.key] ?? "—");
    return (H, K) => (l(), q(ne, {
      lang: e(r),
      dir: t.dir,
      class: "min-w-0 max-w-full"
    }, {
      default: w(() => [
        p(Me, { class: "min-w-0 overflow-hidden" }, {
          default: w(() => [
            t.variant !== "compact" ? (l(), o("div", cn, [
              a("div", vn, [
                a("div", gn, [
                  a("h3", mn, s(t.title ?? e(n)("Orders", "الطلبات")), 1),
                  a("p", fn, s(t.subtitle ?? e(n)(
                    `${k.value.length} of ${m.value.length} orders · ${e(de)(_.value, e(r))} total`,
                    `${e(ee)(k.value.length, e(r))} من ${e(ee)(m.value.length, e(r))} طلب · الإجمالي ${e(de)(_.value, e(r))}`
                  )), 1)
                ]),
                u.value.length ? (l(), o("span", pn, [
                  R(s(e(n)(`${u.value.length} selected`, `تم تحديد ${e(ee)(u.value.length, e(r))}`)) + " ", 1),
                  a("button", {
                    type: "button",
                    class: "min-h-8 px-1 underline underline-offset-2",
                    onClick: K[0] || (K[0] = (I) => u.value = [])
                  }, s(e(n)("Clear", "إلغاء")), 1)
                ])) : D("", !0),
                p(Z, {
                  size: "sm",
                  class: "min-h-9! px-3! py-0! text-[13px]! font-semibold!",
                  onClick: K[1] || (K[1] = (I) => c("add"))
                }, {
                  default: w(() => [
                    p(e(Ke), {
                      size: 15,
                      "aria-hidden": "true"
                    }),
                    R(s(e(n)("New order", "طلب جديد")), 1)
                  ]),
                  _: 1
                })
              ]),
              a("div", hn, [
                t.searchable ? (l(), o("label", bn, [
                  p(e(We), {
                    size: 16,
                    "aria-hidden": "true",
                    class: "absolute top-1/2 -translate-y-1/2",
                    style: { "inset-inline-start": ".65rem", color: "var(--gui-faint)" }
                  }),
                  oe(a("input", {
                    "onUpdate:modelValue": K[2] || (K[2] = (I) => d.value = I),
                    type: "search",
                    class: "gui-input h-9! min-h-9! py-0! text-sm! leading-normal! max-sm:h-10! max-sm:text-base!",
                    style: P({ paddingInlineStart: "2.15rem", paddingInlineEnd: d.value ? "2.4rem" : void 0 }),
                    placeholder: e(n)("Search name, phone, order…", "دوّر بالاسم أو الموبايل…"),
                    "aria-label": e(n)("Search rows", "ابحث في الصفوف"),
                    onKeydown: K[3] || (K[3] = be((I) => d.value && (d.value = ""), ["escape"]))
                  }, null, 44, yn), [
                    [fe, d.value]
                  ]),
                  d.value ? (l(), o("button", {
                    key: 0,
                    type: "button",
                    "aria-label": e(n)("Clear search", "امسح البحث"),
                    class: "absolute top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md",
                    style: { "inset-inline-end": ".15rem", color: "var(--gui-faint)" },
                    onClick: K[4] || (K[4] = (I) => d.value = "")
                  }, [
                    p(e($e), {
                      size: 15,
                      "aria-hidden": "true"
                    })
                  ], 8, xn)) : D("", !0)
                ])) : D("", !0),
                t.variant === "connected" && t.statusFilters.length ? (l(), o("div", {
                  key: 1,
                  class: "scrollbar-none -mx-1 flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto px-1 py-0.5",
                  role: "group",
                  "aria-label": e(n)("Filter by status", "فلتر بالحالة")
                }, [
                  a("button", {
                    type: "button",
                    class: "gui-chip min-h-8! gap-1.5! px-2.5! py-0.5! text-[13px]! font-semibold! max-sm:min-h-9!",
                    "data-active": f.value === "all",
                    "aria-pressed": f.value === "all",
                    onClick: K[5] || (K[5] = (I) => f.value = "all")
                  }, [
                    R(s(e(n)("All", "الكل")), 1),
                    a("span", wn, s(e(ee)(m.value.length, e(r))), 1)
                  ], 8, $n),
                  (l(!0), o(O, null, N(t.statusFilters, (I) => (l(), o("button", {
                    key: I,
                    type: "button",
                    class: "gui-chip min-h-8! gap-1.5! px-2.5! py-0.5! text-[13px]! font-semibold! max-sm:min-h-9!",
                    "data-active": f.value === I,
                    "aria-pressed": f.value === I,
                    onClick: (te) => f.value = f.value === I ? "all" : I
                  }, [
                    K[16] || (K[16] = a("span", {
                      class: "gui-dot",
                      style: { width: "6px", height: "6px", background: "currentColor" },
                      "aria-hidden": "true"
                    }, null, -1)),
                    R(" " + s(e(n)(e(we)[I].en, e(we)[I].ar)) + " ", 1),
                    a("span", _n, s(e(ee)(L.value.get(I) ?? 0, e(r))), 1)
                  ], 8, Cn))), 128))
                ], 8, kn)) : D("", !0),
                p(je, {
                  label: e(n)("Toggle columns", "إظهار الأعمدة")
                }, {
                  trigger: w(() => [
                    p(Z, {
                      variant: "ghost",
                      size: "sm",
                      class: "min-h-9! px-3! py-0! text-[13px]! font-semibold!"
                    }, {
                      default: w(() => [
                        p(e(ha), {
                          size: 15,
                          "aria-hidden": "true"
                        }),
                        R(s(e(n)("Columns", "الأعمدة")), 1)
                      ]),
                      _: 1
                    })
                  ]),
                  default: w(() => [
                    a("p", Sn, s(e(n)("Visible columns", "الأعمدة الظاهرة")), 1),
                    (l(!0), o(O, null, N(W.value, (I) => (l(), q(ke, {
                      key: I.key,
                      checked: !C.value.has(I.key),
                      disabled: I.hideable === !1,
                      onClick: (te) => Fe(I.key)
                    }, {
                      default: w(() => [
                        R(s(T(I)), 1)
                      ]),
                      _: 2
                    }, 1032, ["checked", "disabled", "onClick"]))), 128))
                  ]),
                  _: 1
                }, 8, ["label"]),
                p(Z, {
                  variant: "ghost",
                  size: "sm",
                  class: "min-h-9! px-3! py-0! text-[13px]! font-semibold!",
                  onClick: re
                }, {
                  default: w(() => [
                    p(e(st), {
                      size: 15,
                      "aria-hidden": "true"
                    }),
                    K[17] || (K[17] = R("CSV ", -1))
                  ]),
                  _: 1
                })
              ])
            ])) : (l(), o("div", Dn, [
              a("h3", zn, [
                R(s(t.title ?? e(n)("Latest orders", "أحدث الطلبات")) + " ", 1),
                a("span", An, "· " + s(e(n)(`${k.value.length} rows`, `${e(ee)(k.value.length, e(r))} صف`)), 1)
              ]),
              t.searchable ? (l(), o("label", Mn, [
                p(e(We), {
                  size: 16,
                  "aria-hidden": "true",
                  class: "absolute top-1/2 -translate-y-1/2",
                  style: { "inset-inline-start": ".65rem", color: "var(--gui-faint)" }
                }),
                oe(a("input", {
                  "onUpdate:modelValue": K[6] || (K[6] = (I) => d.value = I),
                  type: "search",
                  class: "gui-input h-9! min-h-9! py-0! text-sm! leading-normal! max-sm:h-10! max-sm:text-base!",
                  style: { "padding-inline-start": "2.15rem" },
                  placeholder: e(n)("Search…", "ابحث…"),
                  "aria-label": e(n)("Search rows", "ابحث في الصفوف"),
                  onKeydown: K[7] || (K[7] = be((I) => d.value && (d.value = ""), ["escape"]))
                }, null, 40, En), [
                  [fe, d.value]
                ])
              ])) : D("", !0)
            ])),
            p(Zt, {
              state: x.value.length === 0 && t.state === "ready" ? "empty" : t.state,
              lang: e(r),
              retryable: "",
              "empty-title": d.value || f.value !== "all" ? e(n)("No orders match your filters", "مفيش طلبات مطابقة للفلاتر") : e(n)("No orders yet", "لسه مفيش طلبات"),
              "empty-hint": e(n)("Try a different search, or clear the filters to see everything.", "جرّب بحث تاني، أو امسح الفلاتر عشان تشوف كل حاجة."),
              onRetry: K[12] || (K[12] = (I) => c("retry"))
            }, {
              emptyAction: w(() => [
                p(Z, {
                  variant: "soft",
                  size: "sm",
                  class: "min-h-9! px-3! py-0! text-[13px]! font-semibold!",
                  onClick: Y
                }, {
                  default: w(() => [
                    R(s(e(n)("Clear filters", "امسح الفلاتر")), 1)
                  ]),
                  _: 1
                })
              ]),
              default: w(() => [
                t.variant === "cards" ? (l(), o("div", Tn, [
                  (l(!0), o(O, null, N(G.value, (I) => (l(), o("article", {
                    key: I.id,
                    class: "gui-inset grid gap-2.5 p-3.5",
                    "data-selected": J.value.has(I.id) || void 0,
                    style: P(J.value.has(I.id) ? { borderColor: "var(--gui-brand)", boxShadow: "0 0 0 1px var(--gui-brand)" } : void 0)
                  }, [
                    a("div", qn, [
                      t.selectable ? (l(), q(De, {
                        key: 0,
                        "model-value": J.value.has(I.id),
                        "aria-label": e(n)(`Select ${I.id}`, `حدّد ${I.id}`),
                        "onUpdate:modelValue": (te) => V(I.id)
                      }, null, 8, ["model-value", "aria-label", "onUpdate:modelValue"])) : D("", !0),
                      p(_e, {
                        name: me(I).customer ?? String(I.id),
                        size: 36
                      }, null, 8, ["name"]),
                      a("div", In, [
                        a("strong", Fn, s(me(I).customer ?? I.id), 1),
                        a("span", Rn, s(I.id) + " · " + s(e(ee)(me(I).items ?? 0, e(r))) + " " + s(e(n)("items", "منتج")), 1)
                      ]),
                      h(I) ? (l(), q(ze, {
                        key: 1,
                        status: h(I),
                        lang: e(r),
                        size: "sm"
                      }, null, 8, ["status", "lang"])) : D("", !0)
                    ]),
                    a("div", Pn, [
                      a("strong", Bn, s(e(de)(me(I).total ?? 0, e(r))), 1),
                      a("span", Un, s(me(I).city), 1),
                      p(Z, {
                        size: "sm",
                        variant: "soft",
                        class: "min-h-9! px-3! py-0! text-[13px]! font-semibold!",
                        onClick: (te) => c("rowClick", I)
                      }, {
                        default: w(() => [
                          p(e(ba), {
                            size: 15,
                            "aria-hidden": "true"
                          }),
                          R(s(e(n)("Details", "التفاصيل")), 1)
                        ]),
                        _: 1
                      }, 8, ["onClick"])
                    ])
                  ], 12, Vn))), 128))
                ])) : (l(), o("div", On, [
                  a("table", jn, [
                    a("thead", null, [
                      a("tr", Ln, [
                        t.selectable ? (l(), o("th", Gn, [
                          p(De, {
                            "model-value": X.value,
                            indeterminate: B.value && !X.value,
                            "aria-label": e(n)("Select all on this page", "حدّد كل اللي في الصفحة"),
                            "onUpdate:modelValue": M
                          }, null, 8, ["model-value", "indeterminate", "aria-label"])
                        ])) : D("", !0),
                        (l(!0), o(O, null, N(A.value, (I) => (l(), o("th", {
                          key: I.key,
                          scope: "col",
                          style: P({ textAlign: I.align === "end" ? "end" : I.align === "center" ? "center" : "start" }),
                          "aria-sort": g.value.key === I.key ? g.value.dir === 1 ? "ascending" : "descending" : void 0
                        }, [
                          I.sortable ? (l(), o("button", {
                            key: 0,
                            type: "button",
                            class: "-mx-1 inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-md px-1 text-xs font-semibold normal-case tracking-normal transition-colors hover:text-[var(--gui-ink)]",
                            "aria-label": e(n)(`Sort by ${T(I)}`, `رتّب حسب ${T(I)}`),
                            onClick: (te) => Se(I)
                          }, [
                            R(s(T(I)) + " ", 1),
                            g.value.key === I.key && g.value.dir === 1 ? (l(), q(e(ya), {
                              key: 0,
                              size: 13,
                              "aria-hidden": "true"
                            })) : g.value.key === I.key ? (l(), q(e(xa), {
                              key: 1,
                              size: 13,
                              "aria-hidden": "true"
                            })) : (l(), q(e(ka), {
                              key: 2,
                              size: 13,
                              "aria-hidden": "true",
                              class: "opacity-40"
                            }))
                          ], 8, Kn)) : (l(), o(O, { key: 1 }, [
                            R(s(T(I)), 1)
                          ], 64))
                        ], 12, Nn))), 128)),
                        a("th", Wn, [
                          a("span", Hn, s(e(n)("Actions", "إجراءات")), 1)
                        ])
                      ])
                    ]),
                    a("tbody", null, [
                      (l(!0), o(O, null, N(G.value, (I) => (l(), o("tr", {
                        key: I.id,
                        "data-selected": J.value.has(I.id) || void 0,
                        "data-clickable": "true",
                        tabindex: "0",
                        "aria-label": e(n)(`Open ${I.id}`, `افتح ${I.id}`),
                        class: le(t.variant === "compact" ? "[&>td]:px-3! [&>td]:py-1.5!" : "[&>td]:px-3! [&>td]:py-2!"),
                        onClick: (te) => c("rowClick", I),
                        onKeydown: [
                          be((te) => c("rowClick", I), ["enter"]),
                          be(ye((te) => c("rowClick", I), ["prevent"]), ["space"]),
                          K[10] || (K[10] = be(ye((te) => {
                            var he;
                            return (he = te.currentTarget.nextElementSibling) == null ? void 0 : he.focus();
                          }, ["prevent"]), ["down"])),
                          K[11] || (K[11] = be(ye((te) => {
                            var he;
                            return (he = te.currentTarget.previousElementSibling) == null ? void 0 : he.focus();
                          }, ["prevent"]), ["up"]))
                        ]
                      }, [
                        t.selectable ? (l(), o("td", {
                          key: 0,
                          onClick: K[8] || (K[8] = ye(() => {
                          }, ["stop"]))
                        }, [
                          p(De, {
                            "model-value": J.value.has(I.id),
                            "aria-label": e(n)(`Select ${I.id}`, `حدّد ${I.id}`),
                            "onUpdate:modelValue": (te) => V(I.id)
                          }, null, 8, ["model-value", "aria-label", "onUpdate:modelValue"])
                        ])) : D("", !0),
                        (l(!0), o(O, null, N(A.value, (te) => (l(), o("td", {
                          key: te.key,
                          style: P({ textAlign: te.align === "end" ? "end" : te.align === "center" ? "center" : "start" })
                        }, [
                          ce(H.$slots, `cell-${te.key}`, {
                            row: I,
                            column: te
                          }, () => [
                            te.render && typeof te.render(I) != "string" ? (l(), q(pe(te.render(I)), { key: 0 })) : te.render ? (l(), o(O, { key: 1 }, [
                              R(s(te.render(I)), 1)
                            ], 64)) : te.key === "customer" ? (l(), o("span", Jn, [
                              p(_e, {
                                name: me(I).customer,
                                size: 32
                              }, null, 8, ["name"]),
                              a("span", Xn, [
                                a("strong", Qn, s(me(I).customer), 1),
                                a("span", {
                                  class: "gui-num text-xs gui-muted",
                                  dir: "ltr",
                                  style: P({ textAlign: e(r) === "ar" ? "right" : "left" })
                                }, s(me(I).phone), 5)
                              ])
                            ])) : te.key === "id" ? (l(), o("code", Zn, s(I.id), 1)) : te.key === "items" ? (l(), o("span", es, s(e(ee)(me(I).items, e(r))), 1)) : te.key === "date" ? (l(), o("span", ts, s(e(Ye)(me(I).date, e(r))), 1)) : te.key === "status" && h(I) ? (l(), q(ze, {
                              key: 6,
                              status: h(I),
                              lang: e(r),
                              size: "sm",
                              class: "whitespace-nowrap",
                              pulse: h(I) === "pending"
                            }, null, 8, ["status", "lang", "pulse"])) : te.key === "total" ? (l(), o("strong", as, s(e(de)(me(I).total, e(r))), 1)) : (l(), o(O, { key: 8 }, [
                              R(s(da(te, I)), 1)
                            ], 64))
                          ])
                        ], 4))), 128)),
                        a("td", {
                          onClick: K[9] || (K[9] = ye(() => {
                          }, ["stop"]))
                        }, [
                          p(je, {
                            label: e(n)("Row actions", "إجراءات الصف")
                          }, {
                            trigger: w(() => [
                              p(Ue, {
                                label: e(n)("Row actions", "إجراءات الصف"),
                                class: "size-8! max-sm:size-9!"
                              }, {
                                default: w(() => [
                                  p(e(Rt), {
                                    size: 17,
                                    "aria-hidden": "true"
                                  })
                                ]),
                                _: 1
                              }, 8, ["label"])
                            ]),
                            default: w(({ close: te }) => [
                              p(ke, {
                                onClick: (he) => {
                                  c("rowClick", I), te();
                                }
                              }, {
                                default: w(() => [
                                  R(s(e(n)("View details", "عرض التفاصيل")), 1)
                                ]),
                                _: 1
                              }, 8, ["onClick"]),
                              p(ke, {
                                onClick: (he) => {
                                  c("edit", I), te();
                                }
                              }, {
                                default: w(() => [
                                  R(s(e(n)("Edit", "تعديل")), 1)
                                ]),
                                _: 1
                              }, 8, ["onClick"]),
                              me(I).phone ? (l(), q(ke, {
                                key: 0,
                                onClick: (he) => te()
                              }, {
                                default: w(() => [
                                  a("a", {
                                    href: `tel:${me(I).phone.replace(/\s/g, "")}`
                                  }, s(e(n)("Call customer", "اتصال بالعميل")), 9, ls)
                                ]),
                                _: 2
                              }, 1032, ["onClick"])) : D("", !0),
                              K[18] || (K[18] = a("hr", {
                                class: "gui-divider",
                                style: { margin: ".35rem .4rem" }
                              }, null, -1)),
                              p(ke, {
                                danger: "",
                                onClick: (he) => {
                                  ra(I), te();
                                }
                              }, {
                                default: w(() => [
                                  R(s(e(n)("Delete", "حذف")), 1)
                                ]),
                                _: 1
                              }, 8, ["onClick"])
                            ]),
                            _: 2
                          }, 1032, ["label"])
                        ])
                      ], 42, Yn))), 128))
                    ])
                  ])
                ]))
              ]),
              _: 3
            }, 8, ["state", "lang", "empty-title", "empty-hint"]),
            a("footer", ns, [
              a("span", ss, s(x.value.length === 0 ? e(n)("No rows", "مفيش صفوف") : e(n)(
                `${F.value * b.value + 1}–${Math.min(x.value.length, F.value * b.value + b.value)} of ${x.value.length}`,
                `${e(ee)(F.value * b.value + 1, e(r))}–${e(ee)(Math.min(x.value.length, F.value * b.value + b.value), e(r))} من ${e(ee)(x.value.length, e(r))}`
              )), 1),
              a("label", is, [
                R(s(e(n)("Per page", "في الصفحة")) + " ", 1),
                oe(a("select", {
                  "onUpdate:modelValue": K[13] || (K[13] = (I) => b.value = I),
                  class: "gui-input h-8! min-h-8! w-auto! py-0! text-[13px]! leading-normal!",
                  "aria-label": e(n)("Rows per page", "عدد الصفوف في الصفحة")
                }, [
                  (l(), o(O, null, N([5, 6, 10, 20], (I) => a("option", {
                    key: I,
                    value: I
                  }, s(e(ee)(I, e(r))), 9, rs)), 64))
                ], 8, os), [
                  [
                    et,
                    b.value,
                    void 0,
                    { number: !0 }
                  ]
                ])
              ]),
              a("nav", {
                class: "flex items-center gap-1",
                "aria-label": e(n)("Pagination", "الصفحات")
              }, [
                p(Ue, {
                  label: e(n)("Previous page", "الصفحة اللي قبلها"),
                  class: "size-8! max-sm:size-9!",
                  disabled: F.value === 0,
                  onClick: K[14] || (K[14] = (I) => y.value = F.value - 1)
                }, {
                  default: w(() => [
                    p(e(ut), {
                      size: 16,
                      "aria-hidden": "true",
                      class: "rtl:rotate-180"
                    })
                  ]),
                  _: 1
                }, 8, ["label", "disabled"]),
                (l(!0), o(O, null, N(ua.value, (I, te) => (l(), o(O, { key: te }, [
                  I === "…" ? (l(), o("span", ds, "…")) : (l(), o("button", {
                    key: 1,
                    type: "button",
                    class: "gui-page-btn gui-num grid size-8 min-h-8! min-w-8! place-items-center rounded-md text-[13px] font-semibold transition-colors hover:bg-[var(--gui-surface-2)] max-sm:size-9 max-sm:min-h-9! max-sm:min-w-9!",
                    style: P(F.value === I ? { background: "var(--gui-brand)", color: "var(--gui-brand-ink)" } : { color: "var(--gui-muted)" }),
                    "aria-label": e(n)(`Page ${I + 1}`, `صفحة ${e(ee)(I + 1, e(r))}`),
                    "aria-current": F.value === I ? "page" : void 0,
                    onClick: (he) => y.value = I
                  }, s(e(ee)(I + 1, e(r))), 13, cs))
                ], 64))), 128)),
                p(Ue, {
                  label: e(n)("Next page", "الصفحة اللي بعدها"),
                  class: "size-8! max-sm:size-9!",
                  disabled: F.value >= z.value - 1,
                  onClick: K[15] || (K[15] = (I) => y.value = F.value + 1)
                }, {
                  default: w(() => [
                    p(e(dt), {
                      size: 16,
                      "aria-hidden": "true",
                      class: "rtl:rotate-180"
                    })
                  ]),
                  _: 1
                }, 8, ["label", "disabled"])
              ], 8, us)
            ])
          ]),
          _: 3
        }),
        p(Te, {
          toasts: e(at),
          lang: e(r),
          onDismiss: e(oa)
        }, null, 8, ["toasts", "lang", "onDismiss"])
      ]),
      _: 3
    }, 8, ["lang", "dir"]));
  }
}), gs = {
  key: 0,
  class: "grid gap-2.5"
}, ms = { class: "text-[15px] font-bold" }, fs = { class: "flex items-start gap-2.5" }, ps = { class: "w-12 shrink-0 pt-1.5 text-xs font-semibold gui-muted" }, hs = ["aria-label"], bs = ["data-active", "aria-pressed", "onClick"], ys = { class: "flex items-start gap-2.5" }, xs = { class: "w-12 shrink-0 pt-1.5 text-xs font-semibold gui-muted" }, ks = ["aria-label"], $s = ["data-active", "aria-pressed", "onClick"], ws = { class: "flex items-start gap-2.5" }, Cs = { class: "w-12 shrink-0 pt-1.5 text-xs font-semibold gui-muted" }, _s = ["aria-label"], Ss = ["data-active", "aria-pressed", "onClick"], Ds = { class: "mb-1.5 flex items-center gap-2" }, zs = { class: "flex-1 text-[15px] font-bold" }, As = {
  key: 0,
  class: "gui-tag"
}, Ms = ["aria-expanded", "onClick"], Es = { class: "flex-1" }, Ts = {
  key: 0,
  class: "gui-tag"
}, Vs = {
  key: 0,
  class: "grid gap-0.5 pb-2.5 [&>label]:min-h-9! [&>label]:py-0.5! [&>label]:text-[13px]! [&>label]:font-medium!"
}, qs = ["value", "aria-label", "aria-valuetext"], Is = { class: "flex items-baseline justify-between text-[13px] font-bold gui-muted" }, Fs = {
  class: "gui-num text-sm",
  style: { color: "var(--gui-ink)" }
}, Rs = {
  class: "flex justify-between text-[11px] gui-faint",
  "aria-hidden": "true"
}, Ps = { class: "gui-num" }, Bs = { class: "gui-num" }, Us = {
  key: 5,
  class: "flex flex-wrap gap-1.5"
}, Os = ["data-active", "onClick"], js = {
  key: 2,
  class: "grid gap-2.5"
}, Ls = { class: "flex flex-wrap items-center gap-2" }, Gs = { class: "gui-input flex h-9! min-h-9! min-w-0 flex-1 basis-56 items-center gap-2 py-0! max-sm:h-10!" }, Ns = ["value", "placeholder", "aria-label"], Ks = ["aria-label", "value"], Ws = { value: "" }, Hs = ["value"], Ys = ["aria-label", "value"], Js = { value: "" }, Xs = ["value"], Qs = ["aria-label", "value"], Zs = ["value"], ei = {
  key: 0,
  class: "gui-count gui-num"
}, ti = {
  key: 0,
  class: "flex flex-wrap items-center gap-1.5",
  "aria-live": "polite"
}, ai = { class: "text-xs font-semibold gui-muted" }, li = ["aria-label", "onClick"], ni = { class: "ms-auto text-[13px] gui-muted" }, Mt = {
  query: "",
  statuses: [],
  cities: [],
  channels: [],
  assignees: [],
  maxAmount: 15e3,
  datePreset: "all"
}, si = (t) => (t.query ? 1 : 0) + t.statuses.length + t.cities.length + t.channels.length + t.assignees.length + (t.maxAmount < 15e3 ? 1 : 0) + (t.datePreset !== "all" ? 1 : 0), ii = /* @__PURE__ */ Q({
  __name: "FilterBar",
  props: /* @__PURE__ */ ie({
    lang: {},
    locale: {},
    dir: {},
    variant: { default: "horizontal" },
    resultCount: {},
    totalCount: { default: 128 }
  }, {
    modelValue: { default: () => ({ ...Mt }) },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const v = t, i = ue(t, "modelValue"), { lang: u, tr: c } = se(v), r = U(/* @__PURE__ */ new Set(["status", "city", "amount"])), n = ["القاهرة", "الجيزة", "الإسكندرية", "المنصورة", "طنطا", "أسيوط"], d = [
      { en: "Store", ar: "المتجر" },
      { en: "WhatsApp", ar: "واتساب" },
      { en: "Instagram", ar: "انستجرام" }
    ], f = ["أحمد الشاذلي", "سارة محمود", "كريم سامي", "نورهان خالد"], g = ["paid", "pending", "processing", "shipped", "overdue", "cancelled"], y = [
      { key: "today", en: "Today", ar: "النهارده" },
      { key: "week", en: "This week", ar: "الأسبوع دا" },
      { key: "month", en: "This month", ar: "الشهر دا" },
      { key: "all", en: "All time", ar: "كل الوقت" }
    ], b = j(() => si(i.value)), C = j(() => v.resultCount ?? Math.max(3, v.totalCount - b.value * 17));
    function S(T) {
      i.value = { ...i.value, ...T };
    }
    function $(T, h) {
      return T.includes(h) ? T.filter((m) => m !== h) : [...T, h];
    }
    const E = j(() => {
      const T = i.value, h = [];
      if (T.query && h.push({ key: "q", label: `“${T.query}”`, clear: () => S({ query: "" }) }), T.statuses.forEach((m) => h.push({
        key: `s-${m}`,
        label: c(we[m].en, we[m].ar),
        clear: () => S({ statuses: T.statuses.filter((k) => k !== m) })
      })), T.cities.forEach((m) => h.push({ key: `c-${m}`, label: m, clear: () => S({ cities: T.cities.filter((k) => k !== m) }) })), T.channels.forEach((m) => h.push({ key: `ch-${m}`, label: m, clear: () => S({ channels: T.channels.filter((k) => k !== m) }) })), T.assignees.forEach((m) => h.push({ key: `a-${m}`, label: m, clear: () => S({ assignees: T.assignees.filter((k) => k !== m) }) })), T.maxAmount < 15e3 && h.push({ key: "amt", label: `${c("Up to", "لحد")} ${de(T.maxAmount, u.value)}`, clear: () => S({ maxAmount: 15e3 }) }), T.datePreset !== "all") {
        const m = y.find((k) => k.key === T.datePreset);
        h.push({ key: "date", label: c(m.en, m.ar), clear: () => S({ datePreset: "all" }) });
      }
      return h;
    });
    function W(T) {
      const h = new Set(r.value);
      h.has(T) ? h.delete(T) : h.add(T), r.value = h;
    }
    const A = () => i.value = { ...Mt };
    return (T, h) => (l(), q(ne, {
      lang: e(u),
      dir: t.dir,
      class: "min-w-0 max-w-full"
    }, {
      default: w(() => [
        t.variant === "chips" ? (l(), o("div", gs, [
          a("p", ms, s(e(c)("Quick filters", "فلاتر سريعة")), 1),
          a("div", fs, [
            a("span", ps, s(e(c)("Status", "الحالة")), 1),
            a("div", {
              class: "flex min-w-0 flex-1 flex-wrap gap-1.5",
              role: "group",
              "aria-label": e(c)("Status filters", "فلاتر الحالة")
            }, [
              (l(), o(O, null, N(g, (m) => a("button", {
                key: m,
                type: "button",
                class: "gui-chip min-h-8! gap-1.5! px-2.5! py-0.5! text-[13px]! font-semibold! max-sm:min-h-9!",
                "data-active": i.value.statuses.includes(m),
                "aria-pressed": i.value.statuses.includes(m),
                onClick: (k) => S({ statuses: $(i.value.statuses, m) })
              }, s(e(c)(e(we)[m].en, e(we)[m].ar)), 9, bs)), 64))
            ], 8, hs)
          ]),
          a("div", ys, [
            a("span", xs, s(e(c)("Date", "التاريخ")), 1),
            a("div", {
              class: "flex min-w-0 flex-1 flex-wrap gap-1.5",
              role: "group",
              "aria-label": e(c)("Date filters", "فلاتر التاريخ")
            }, [
              (l(!0), o(O, null, N(y.filter((m) => m.key !== "all"), (m) => (l(), o("button", {
                key: m.key,
                type: "button",
                class: "gui-chip min-h-8! gap-1.5! px-2.5! py-0.5! text-[13px]! font-semibold! max-sm:min-h-9!",
                "data-active": i.value.datePreset === m.key,
                "aria-pressed": i.value.datePreset === m.key,
                onClick: (k) => S({ datePreset: i.value.datePreset === m.key ? "all" : m.key })
              }, [
                p(e(Pt), {
                  size: 13,
                  "aria-hidden": "true"
                }),
                R(s(e(c)(m.en, m.ar)), 1)
              ], 8, $s))), 128))
            ], 8, ks)
          ]),
          a("div", ws, [
            a("span", Cs, s(e(c)("City", "المدينة")), 1),
            a("div", {
              class: "flex min-w-0 flex-1 flex-wrap gap-1.5",
              role: "group",
              "aria-label": e(c)("City filters", "فلاتر المدينة")
            }, [
              (l(), o(O, null, N(n, (m) => a("button", {
                key: m,
                type: "button",
                class: "gui-chip min-h-8! gap-1.5! px-2.5! py-0.5! text-[13px]! font-semibold! max-sm:min-h-9!",
                "data-active": i.value.cities.includes(m),
                "aria-pressed": i.value.cities.includes(m),
                onClick: (k) => S({ cities: $(i.value.cities, m) })
              }, s(m), 9, Ss)), 64))
            ], 8, _s)
          ])
        ])) : t.variant === "sidebar" ? (l(), q(Me, {
          key: 1,
          class: "p-4"
        }, {
          default: w(() => [
            a("div", Ds, [
              a("h3", zs, s(e(c)("Filters", "الفلاتر")), 1),
              b.value ? (l(), o("span", As, s(e(ee)(b.value, e(u))) + " " + s(e(c)("active", "مفعّل")), 1)) : D("", !0),
              p(Z, {
                size: "sm",
                variant: "quiet",
                class: "min-h-8! px-2! py-0! text-[13px]! font-semibold!",
                onClick: A
              }, {
                default: w(() => [
                  p(e(Ne), {
                    size: 14,
                    "aria-hidden": "true"
                  }),
                  R(s(e(c)("Reset", "تصفير")), 1)
                ]),
                _: 1
              })
            ]),
            (l(!0), o(O, null, N([
              { key: "status", title: e(c)("Status", "الحالة"), count: i.value.statuses.length },
              { key: "city", title: e(c)("City", "المدينة"), count: i.value.cities.length },
              { key: "channel", title: e(c)("Channel", "القناة"), count: i.value.channels.length },
              { key: "assignee", title: e(c)("Assigned to", "المسؤول"), count: i.value.assignees.length },
              { key: "amount", title: e(c)("Order total", "إجمالي الطلب"), count: i.value.maxAmount < 15e3 ? 1 : 0 },
              { key: "date", title: e(c)("Date", "التاريخ"), count: i.value.datePreset !== "all" ? 1 : 0 }
            ], (m) => (l(), o("div", {
              key: m.key,
              class: "border-t py-1",
              style: { "border-color": "var(--gui-line)" }
            }, [
              a("button", {
                type: "button",
                class: "flex min-h-10 w-full items-center gap-2 py-1.5 text-start text-sm font-semibold",
                "aria-expanded": r.value.has(m.key),
                onClick: (k) => W(m.key)
              }, [
                a("span", Es, s(m.title), 1),
                m.count ? (l(), o("span", Ts, s(e(ee)(m.count, e(u))), 1)) : D("", !0),
                p(e(tt), {
                  size: 15,
                  "aria-hidden": "true",
                  style: P({ transition: "transform .2s", transform: r.value.has(m.key) ? "rotate(180deg)" : void 0 })
                }, null, 8, ["style"])
              ], 8, Ms),
              r.value.has(m.key) ? (l(), o("div", Vs, [
                m.key === "status" ? (l(), o(O, { key: 0 }, N(g, (k) => p(De, {
                  key: k,
                  label: e(c)(e(we)[k].en, e(we)[k].ar),
                  "model-value": i.value.statuses.includes(k),
                  "onUpdate:modelValue": (x) => S({ statuses: $(i.value.statuses, k) })
                }, null, 8, ["label", "model-value", "onUpdate:modelValue"])), 64)) : m.key === "city" ? (l(), o(O, { key: 1 }, N(n, (k) => p(De, {
                  key: k,
                  label: k,
                  "model-value": i.value.cities.includes(k),
                  "onUpdate:modelValue": (x) => S({ cities: $(i.value.cities, k) })
                }, null, 8, ["label", "model-value", "onUpdate:modelValue"])), 64)) : m.key === "channel" ? (l(), o(O, { key: 2 }, N(d, (k) => p(De, {
                  key: k.ar,
                  label: e(c)(k.en, k.ar),
                  "model-value": i.value.channels.includes(k.ar),
                  "onUpdate:modelValue": (x) => S({ channels: $(i.value.channels, k.ar) })
                }, null, 8, ["label", "model-value", "onUpdate:modelValue"])), 64)) : m.key === "assignee" ? (l(), o(O, { key: 3 }, N(f, (k) => p(De, {
                  key: k,
                  label: k,
                  "model-value": i.value.assignees.includes(k),
                  "onUpdate:modelValue": (x) => S({ assignees: $(i.value.assignees, k) })
                }, null, 8, ["label", "model-value", "onUpdate:modelValue"])), 64)) : m.key === "amount" ? (l(), o(O, { key: 4 }, [
                  a("input", {
                    type: "range",
                    min: "500",
                    max: "15000",
                    step: "250",
                    value: i.value.maxAmount,
                    "aria-label": e(c)("Maximum order total", "أقصى إجمالي للطلب"),
                    class: "gui-range",
                    style: P({ "--fill": `${(i.value.maxAmount - 500) / 14500 * 100}%` }),
                    "aria-valuetext": e(de)(i.value.maxAmount, e(u)),
                    onInput: h[0] || (h[0] = (k) => S({ maxAmount: Number(k.target.value) }))
                  }, null, 44, qs),
                  a("p", Is, [
                    a("span", null, s(e(c)("Up to", "لحد")), 1),
                    a("span", Fs, s(e(de)(i.value.maxAmount, e(u))), 1)
                  ]),
                  a("p", Rs, [
                    a("span", Ps, s(e(de)(500, e(u))), 1),
                    a("span", Bs, s(e(de)(15e3, e(u))), 1)
                  ])
                ], 64)) : (l(), o("div", Us, [
                  (l(), o(O, null, N(y, (k) => a("button", {
                    key: k.key,
                    type: "button",
                    class: "gui-chip min-h-8! gap-1.5! px-2.5! py-0.5! text-[13px]! font-semibold! max-sm:min-h-9!",
                    "data-active": i.value.datePreset === k.key,
                    onClick: (x) => S({ datePreset: k.key })
                  }, s(e(c)(k.en, k.ar)), 9, Os)), 64))
                ]))
              ])) : D("", !0)
            ]))), 128)),
            p(Z, { class: "mt-3 min-h-10! w-full py-0! text-[13px]! font-semibold!" }, {
              default: w(() => [
                R(s(e(c)(`Show ${C.value} results`, `اعرض ${e(ee)(C.value, e(u))} نتيجة`)), 1)
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : (l(), o("div", js, [
          a("div", Ls, [
            a("label", Gs, [
              p(e(We), {
                size: 16,
                "aria-hidden": "true",
                style: { color: "var(--gui-faint)" }
              }),
              a("input", {
                value: i.value.query,
                type: "search",
                class: "min-w-0 flex-1 bg-transparent text-sm outline-none max-sm:text-base",
                placeholder: e(c)("Search orders, customers, phones…", "دوّر في الطلبات أو العملاء أو الموبايلات…"),
                "aria-label": e(c)("Search", "بحث"),
                onInput: h[1] || (h[1] = (m) => S({ query: m.target.value }))
              }, null, 40, Ns)
            ]),
            a("select", {
              class: "gui-input h-9! min-h-9! w-auto min-w-32 flex-1 basis-32 py-0! text-[13px]! font-medium! leading-normal! max-sm:h-10! sm:w-40 sm:flex-none",
              "aria-label": e(c)("Status", "الحالة"),
              value: i.value.statuses[0] ?? "",
              onChange: h[2] || (h[2] = (m) => S({ statuses: m.target.value ? [m.target.value] : [] }))
            }, [
              a("option", Ws, s(e(c)("All statuses", "كل الحالات")), 1),
              (l(), o(O, null, N(g, (m) => a("option", {
                key: m,
                value: m
              }, s(e(c)(e(we)[m].en, e(we)[m].ar)), 9, Hs)), 64))
            ], 40, Ks),
            a("select", {
              class: "gui-input h-9! min-h-9! w-auto min-w-32 flex-1 basis-32 py-0! text-[13px]! font-medium! leading-normal! max-sm:h-10! sm:w-40 sm:flex-none",
              "aria-label": e(c)("City", "المدينة"),
              value: i.value.cities[0] ?? "",
              onChange: h[3] || (h[3] = (m) => S({ cities: m.target.value ? [m.target.value] : [] }))
            }, [
              a("option", Js, s(e(c)("All cities", "كل المدن")), 1),
              (l(), o(O, null, N(n, (m) => a("option", {
                key: m,
                value: m
              }, s(m), 9, Xs)), 64))
            ], 40, Ys),
            a("select", {
              class: "gui-input h-9! min-h-9! w-auto min-w-32 flex-1 basis-32 py-0! text-[13px]! font-medium! leading-normal! max-sm:h-10! sm:w-40 sm:flex-none",
              "aria-label": e(c)("Date range", "النطاق الزمني"),
              value: i.value.datePreset,
              onChange: h[4] || (h[4] = (m) => S({ datePreset: m.target.value }))
            }, [
              (l(), o(O, null, N(y, (m) => a("option", {
                key: m.key,
                value: m.key
              }, s(e(c)(m.en, m.ar)), 9, Zs)), 64))
            ], 40, Qs),
            p(Z, {
              variant: "ghost",
              class: "min-h-9! px-3! py-0! text-[13px]! font-semibold!",
              disabled: !b.value,
              onClick: A
            }, {
              default: w(() => [
                p(e(Ne), {
                  size: 15,
                  "aria-hidden": "true"
                }),
                R(" " + s(e(c)("Reset", "تصفير")), 1),
                b.value ? (l(), o("span", ei, s(e(ee)(b.value, e(u))), 1)) : D("", !0)
              ]),
              _: 1
            }, 8, ["disabled"])
          ]),
          E.value.length ? (l(), o("div", ti, [
            a("span", ai, s(e(c)("Active:", "المفعّلة:")), 1),
            (l(!0), o(O, null, N(E.value, (m) => (l(), o("span", {
              key: m.key,
              class: "gui-tag min-h-8! px-2.5! py-0.5! text-[13px]! font-semibold!",
              style: { "padding-inline-end": ".3rem" }
            }, [
              R(s(m.label) + " ", 1),
              a("button", {
                type: "button",
                "aria-label": e(c)(`Remove filter ${m.label}`, `شيل فلتر ${m.label}`),
                class: "-my-1 grid size-6 place-items-center rounded-full hover:opacity-70",
                onClick: m.clear
              }, [
                p(e($e), {
                  size: 12,
                  "aria-hidden": "true"
                })
              ], 8, li)
            ]))), 128)),
            a("button", {
              type: "button",
              class: "inline-flex min-h-8 items-center text-[13px] font-semibold underline underline-offset-2",
              style: { color: "var(--gui-danger)" },
              onClick: A
            }, s(e(c)("Clear all", "امسح الكل")), 1),
            a("span", ni, s(e(c)(`${C.value} of ${t.totalCount} results`, `${e(ee)(C.value, e(u))} من ${e(ee)(t.totalCount, e(u))} نتيجة`)), 1)
          ])) : D("", !0)
        ]))
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), oi = { class: "grid gap-2.5" }, ri = { class: "flex flex-wrap items-center gap-x-2.5 gap-y-1.5" }, ui = { class: "min-w-0 flex-1" }, di = { class: "text-[15px] font-bold" }, ci = { class: "hidden truncate text-[13px] gui-muted lg:block" }, vi = ["aria-label"], gi = {
  key: 0,
  class: "inline-flex items-center gap-1 ps-2.5"
}, mi = ["aria-label", "onKeydown"], fi = ["aria-pressed", "onClick"], pi = {
  key: 1,
  "aria-hidden": "true",
  class: "text-[13px] leading-none"
}, hi = ["title"], bi = { class: "grid size-7 cursor-pointer place-items-center rounded-full opacity-60 transition-opacity hover:opacity-100" }, yi = {
  key: 0,
  class: "flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[.7rem] px-3 py-1.5 text-[13px]",
  style: { background: "var(--gui-accent-soft)", color: "var(--gui-warning)" },
  "aria-live": "polite"
}, xi = { class: "min-w-0 flex-1 font-medium" }, ki = { class: "grid gap-3" }, $i = ["aria-label"], wi = ["aria-checked", "onClick"], Ci = ["placeholder", "aria-label"], _i = [
  { id: "all", name: "كل الطلبات", icon: "folder", count: 128, isDefault: !0 },
  { id: "unpaid", name: "غير مدفوعة", icon: "wallet", color: "#c62828", count: 23, pinned: !0, filters: { statuses: ["pending", "overdue", "partial"] } },
  { id: "today", name: "طلبات النهارده", icon: "sun", color: "#d97706", count: 14, filters: { datePreset: "today" } },
  { id: "cairo", name: "القاهرة والجيزة", icon: "building", color: "#0369a1", count: 83, shared: !0, filters: { cities: ["القاهرة", "الجيزة"] } },
  { id: "big", name: "طلبات كبيرة +٥٠٠٠", icon: "whale", color: "#6d28d9", count: 9 }
], Si = /* @__PURE__ */ Q({
  __name: "SavedViews",
  props: /* @__PURE__ */ ie({
    lang: {},
    locale: {},
    dir: {},
    dirty: { type: Boolean }
  }, {
    modelValue: { default: () => _i.map((t) => ({ ...t })) },
    modelModifiers: {},
    activeId: { default: "unpaid" },
    activeIdModifiers: {}
  }),
  emits: /* @__PURE__ */ ie(["select", "saveCurrent"], ["update:modelValue", "update:activeId"]),
  setup(t, { emit: v }) {
    const i = t, u = ue(t, "modelValue"), c = ue(t, "activeId"), r = v, { lang: n, tr: d } = se(i), f = U(null), g = U(""), y = U(!1), b = U(""), C = U("pin"), S = U(null), { toasts: $, push: E, dismiss: W } = Ee(), A = ["pin", "wallet", "sun", "building", "whale", "star", "flame", "package"], T = {
      pin: Dt,
      wallet: Aa,
      sun: za,
      building: Da,
      whale: Sa,
      star: St,
      flame: _a,
      package: Ca,
      folder: wa
    }, h = (M) => T[M ?? "pin"] ?? null, m = j(() => [...u.value].sort((M, _) => Number(_.pinned ?? !1) - Number(M.pinned ?? !1))), k = j(() => u.value.find((M) => M.id === c.value));
    function x(M) {
      u.value = M;
    }
    function z(M) {
      c.value = M.id, r("select", M);
    }
    function F(M) {
      g.value.trim() && (x(u.value.map((_) => _.id === M ? { ..._, name: g.value.trim() } : _)), f.value = null);
    }
    function G(M) {
      const _ = { ...M, id: He(), name: `${M.name} ${d("(copy)", "(نسخة)")}`, isDefault: !1 };
      x([...u.value, _]), E({ title: d("View duplicated", "اتعملت نسخة من العرض") });
    }
    function J(M) {
      x(u.value.map((_) => _.id === M.id ? { ..._, pinned: !_.pinned } : _));
    }
    function ae(M) {
      x(u.value.map((_) => ({ ..._, isDefault: _.id === M.id })));
    }
    function X(M) {
      var L;
      const _ = u.value;
      x(u.value.filter((Y) => Y.id !== M.id)), c.value === M.id && (c.value = ((L = u.value[0]) == null ? void 0 : L.id) ?? ""), S.value = null, E({
        title: d(`Deleted “${M.name}”`, `اتحذف «${M.name}»`),
        tone: "danger",
        action: { label: d("Undo", "تراجع"), onClick: () => x(_) }
      });
    }
    function B(M) {
      var Fe, me;
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(M.key)) return;
      const _ = Array.from(M.currentTarget.querySelectorAll("[data-view-tab]")), L = _.indexOf(document.activeElement);
      if (L < 0) return;
      M.preventDefault();
      const Y = ((Fe = M.currentTarget.closest("[dir]")) == null ? void 0 : Fe.getAttribute("dir")) === "rtl", re = M.key === "ArrowRight" ? Y ? -1 : 1 : M.key === "ArrowLeft" ? Y ? 1 : -1 : 0, Se = M.key === "Home" ? 0 : M.key === "End" ? _.length - 1 : (L + re + _.length) % _.length;
      (me = _[Se]) == null || me.focus();
    }
    function V() {
      const M = b.value.trim();
      if (!M) return;
      const _ = { id: He(), name: M, icon: C.value, count: 0 };
      x([...u.value, _]), z(_), y.value = !1, b.value = "", E({
        title: d(`Saved view “${M}”`, `اتحفظ العرض «${M}»`),
        hint: d("Current filters were stored with it.", "الفلاتر الحالية اتحفظت معاه.")
      });
    }
    return (M, _) => (l(), q(ne, {
      lang: e(n),
      dir: t.dir,
      class: "min-w-0 max-w-full"
    }, {
      default: w(() => [
        a("div", oi, [
          a("div", ri, [
            a("div", ui, [
              a("h3", di, s(e(d)("Saved views", "العروض المحفوظة")), 1),
              a("p", ci, s(e(d)("One click back to the filters you use daily", "ضغطة واحدة ترجعك للفلاتر اللي بتستخدمها كل يوم")), 1)
            ]),
            p(Z, {
              size: "sm",
              variant: "soft",
              class: "min-h-9! px-3! py-0! text-[13px]! font-semibold!",
              onClick: _[0] || (_[0] = (L) => y.value = !0)
            }, {
              default: w(() => [
                p(e(Ke), {
                  size: 15,
                  "aria-hidden": "true"
                }),
                R(s(e(d)("Save current", "احفظ الحالي")), 1)
              ]),
              _: 1
            })
          ]),
          a("div", {
            class: "scrollbar-none -mx-1 flex gap-1.5 overflow-x-auto px-1 py-0.5",
            role: "group",
            "aria-label": e(d)("Saved views", "العروض المحفوظة"),
            onKeydown: B
          }, [
            (l(!0), o(O, null, N(m.value, (L) => (l(), o("span", {
              key: L.id,
              class: "flex h-9 flex-none items-center rounded-full pe-1 transition-colors max-sm:h-10",
              style: P(c.value === L.id ? { background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)", border: "1px solid color-mix(in srgb,var(--gui-brand) 45%,transparent)" } : { background: "var(--gui-surface)", border: "1px solid var(--gui-line)" })
            }, [
              f.value === L.id ? (l(), o("span", gi, [
                oe(a("input", {
                  "onUpdate:modelValue": _[1] || (_[1] = (Y) => g.value = Y),
                  class: "h-8 w-32 bg-transparent text-[13px] font-semibold outline-none",
                  "aria-label": e(d)("View name", "اسم العرض"),
                  onKeydown: [
                    be((Y) => F(L.id), ["enter"]),
                    _[2] || (_[2] = be((Y) => f.value = null, ["escape"]))
                  ]
                }, null, 40, mi), [
                  [fe, g.value]
                ]),
                p(Ue, {
                  label: e(d)("Save name", "احفظ الاسم"),
                  class: "size-7!",
                  onClick: (Y) => F(L.id)
                }, {
                  default: w(() => [
                    p(e(Le), {
                      size: 14,
                      "aria-hidden": "true"
                    })
                  ]),
                  _: 1
                }, 8, ["label", "onClick"]),
                p(Ue, {
                  label: e(d)("Cancel", "إلغاء"),
                  class: "size-7!",
                  onClick: _[3] || (_[3] = (Y) => f.value = null)
                }, {
                  default: w(() => [
                    p(e($e), {
                      size: 14,
                      "aria-hidden": "true"
                    })
                  ]),
                  _: 1
                }, 8, ["label"])
              ])) : (l(), o(O, { key: 1 }, [
                a("button", {
                  type: "button",
                  "data-view-tab": "",
                  "aria-pressed": c.value === L.id,
                  class: "flex h-full items-center gap-1.5 whitespace-nowrap rounded-full ps-3 text-[13px] font-semibold",
                  onClick: (Y) => z(L)
                }, [
                  h(L.icon) ? (l(), q(pe(h(L.icon)), {
                    key: 0,
                    size: 15,
                    "aria-hidden": "true",
                    style: P(L.color && c.value !== L.id ? { color: L.color } : void 0)
                  }, null, 8, ["style"])) : (l(), o("span", pi, s(L.icon), 1)),
                  R(s(L.name) + " ", 1),
                  L.isDefault ? (l(), q(e(St), {
                    key: 2,
                    size: 12,
                    "aria-label": e(d)("Default view", "العرض الافتراضي"),
                    style: { fill: "currentColor" }
                  }, null, 8, ["aria-label"])) : D("", !0),
                  L.pinned ? (l(), q(e(Dt), {
                    key: 3,
                    size: 12,
                    "aria-hidden": "true",
                    style: { opacity: ".75" }
                  })) : D("", !0),
                  L.shared ? (l(), q(e($a), {
                    key: 4,
                    size: 12,
                    "aria-hidden": "true",
                    style: { opacity: ".75" }
                  })) : D("", !0),
                  L.count !== void 0 ? (l(), o("span", {
                    key: 5,
                    class: "gui-num rounded-full px-1.5 py-px text-[11px] font-bold",
                    style: P(c.value === L.id ? { background: "color-mix(in srgb,var(--gui-brand) 16%,transparent)" } : { background: "var(--gui-surface-2)", color: "var(--gui-muted)" })
                  }, s(e(ee)(L.count, e(n))), 5)) : D("", !0),
                  t.dirty && c.value === L.id ? (l(), o("span", {
                    key: 6,
                    class: "size-2 rounded-full",
                    style: { background: "var(--gui-accent)" },
                    title: e(d)("Unsaved filter changes", "في تغييرات فلاتر لسه ما اتحفظتش"),
                    "aria-hidden": "true"
                  }, null, 8, hi)) : D("", !0)
                ], 8, fi),
                p(je, {
                  align: "start",
                  label: e(d)(`Actions for ${L.name}`, `إجراءات ${L.name}`)
                }, {
                  trigger: w(() => [
                    a("span", bi, [
                      p(e(Rt), {
                        size: 15,
                        "aria-hidden": "true"
                      })
                    ])
                  ]),
                  default: w(({ close: Y }) => [
                    p(ke, {
                      onClick: (re) => {
                        f.value = L.id, g.value = L.name, Y();
                      }
                    }, {
                      default: w(() => [
                        R(s(e(d)("Rename", "إعادة تسمية")), 1)
                      ]),
                      _: 1
                    }, 8, ["onClick"]),
                    p(ke, {
                      onClick: (re) => {
                        G(L), Y();
                      }
                    }, {
                      default: w(() => [
                        R(s(e(d)("Duplicate", "تكرار")), 1)
                      ]),
                      _: 1
                    }, 8, ["onClick"]),
                    p(ke, {
                      onClick: (re) => {
                        J(L), Y();
                      }
                    }, {
                      default: w(() => [
                        R(s(L.pinned ? e(d)("Unpin", "إلغاء التثبيت") : e(d)("Pin first", "ثبّت في الأول")), 1)
                      ]),
                      _: 2
                    }, 1032, ["onClick"]),
                    p(ke, {
                      onClick: (re) => {
                        ae(L), Y();
                      }
                    }, {
                      default: w(() => [
                        R(s(e(d)("Make default", "خليه الافتراضي")), 1)
                      ]),
                      _: 1
                    }, 8, ["onClick"]),
                    p(ke, {
                      danger: "",
                      onClick: (re) => {
                        S.value = L, Y();
                      }
                    }, {
                      default: w(() => [
                        R(s(e(d)("Delete view", "حذف العرض")), 1)
                      ]),
                      _: 1
                    }, 8, ["onClick"])
                  ]),
                  _: 2
                }, 1032, ["label"])
              ], 64))
            ], 4))), 128)),
            a("button", {
              type: "button",
              class: "flex h-9 flex-none items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition-colors hover:text-[var(--gui-ink)] max-sm:h-10",
              style: { border: "1px dashed var(--gui-line-strong)", color: "var(--gui-muted)" },
              onClick: _[4] || (_[4] = (L) => y.value = !0)
            }, [
              p(e(Ke), {
                size: 15,
                "aria-hidden": "true"
              }),
              R(s(e(d)("New view", "عرض جديد")), 1)
            ])
          ], 40, vi),
          t.dirty && k.value ? (l(), o("div", yi, [
            a("span", xi, s(e(d)("Filters changed since this view was saved.", "الفلاتر اتغيرت من آخر مرة اتحفظ فيها العرض دا.")), 1),
            a("button", {
              type: "button",
              class: "min-h-8 px-1 font-semibold underline underline-offset-2",
              onClick: _[5] || (_[5] = (L) => {
                r("saveCurrent"), e(E)({ title: e(d)("View updated", "اتحدّث العرض") });
              })
            }, s(e(d)("Update view", "حدّث العرض")), 1)
          ])) : D("", !0)
        ]),
        p(ht, {
          open: y.value,
          lang: e(n),
          title: e(d)("Save current filters as a view", "احفظ الفلاتر الحالية كعرض"),
          description: e(d)("Give it a name you'll recognise in one glance.", "ادّيله اسم تعرفه من أول نظرة."),
          onClose: _[8] || (_[8] = (L) => y.value = !1)
        }, {
          footer: w(() => [
            p(Z, {
              variant: "ghost",
              class: "min-h-9! px-3! py-0! text-[13px]! font-semibold!",
              onClick: _[7] || (_[7] = (L) => y.value = !1)
            }, {
              default: w(() => [
                R(s(e(d)("Cancel", "إلغاء")), 1)
              ]),
              _: 1
            }),
            p(Z, {
              class: "min-h-9! px-3! py-0! text-[13px]! font-semibold!",
              disabled: !b.value.trim(),
              onClick: V
            }, {
              default: w(() => [
                R(s(e(d)("Save view", "احفظ العرض")), 1)
              ]),
              _: 1
            }, 8, ["disabled"])
          ]),
          default: w(() => [
            a("div", ki, [
              a("div", {
                class: "flex gap-2",
                role: "radiogroup",
                "aria-label": e(d)("Icon", "الأيقونة")
              }, [
                (l(), o(O, null, N(A, (L) => a("button", {
                  key: L,
                  type: "button",
                  role: "radio",
                  "aria-checked": C.value === L,
                  class: "grid size-10 place-items-center rounded-[.65rem] border transition-colors",
                  style: P(C.value === L ? { borderColor: "var(--gui-brand)", background: "var(--gui-brand-soft)" } : { borderColor: "var(--gui-line)" }),
                  onClick: (Y) => C.value = L
                }, [
                  (l(), q(pe(h(L)), {
                    size: 17,
                    "aria-hidden": "true"
                  }))
                ], 12, wi)), 64))
              ], 8, $i),
              oe(a("input", {
                "onUpdate:modelValue": _[6] || (_[6] = (L) => b.value = L),
                class: "gui-input h-10! min-h-10! py-0! text-sm! leading-normal! max-sm:text-base!",
                placeholder: e(d)("e.g. Unpaid Cairo orders", "مثال: طلبات القاهرة غير المدفوعة"),
                "aria-label": e(d)("View name", "اسم العرض"),
                onKeydown: be(V, ["enter"])
              }, null, 40, Ci), [
                [fe, b.value]
              ])
            ])
          ]),
          _: 1
        }, 8, ["open", "lang", "title", "description"]),
        p(ht, {
          open: !!S.value,
          lang: e(n),
          title: e(d)("Delete this view?", "تحذف العرض دا؟"),
          description: S.value ? e(d)(`“${S.value.name}” will be removed. Your orders are not affected.`, `«${S.value.name}» هيتشال. طلباتك مش هتتأثر.`) : void 0,
          onClose: _[11] || (_[11] = (L) => S.value = null)
        }, {
          footer: w(() => [
            p(Z, {
              variant: "ghost",
              class: "min-h-9! px-3! py-0! text-[13px]! font-semibold!",
              onClick: _[9] || (_[9] = (L) => S.value = null)
            }, {
              default: w(() => [
                R(s(e(d)("Keep it", "خلّيه")), 1)
              ]),
              _: 1
            }),
            p(Z, {
              variant: "danger",
              class: "min-h-9! px-3! py-0! text-[13px]! font-semibold!",
              onClick: _[10] || (_[10] = (L) => S.value && X(S.value))
            }, {
              default: w(() => [
                p(e(it), {
                  size: 16,
                  "aria-hidden": "true"
                }),
                R(s(e(d)("Delete", "حذف")), 1)
              ]),
              _: 1
            })
          ]),
          _: 1
        }, 8, ["open", "lang", "title", "description"]),
        p(Te, {
          toasts: e($),
          lang: e(n),
          onDismiss: e(W)
        }, null, 8, ["toasts", "lang", "onDismiss"])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Di = {
  key: 0,
  class: "gui-inset flex flex-wrap items-center gap-x-2.5 gap-y-2 px-3.5 py-2.5 text-[13px] gui-muted"
}, zi = ["aria-label", "aria-busy"], Ai = { class: "flex shrink-0 items-center gap-2 ps-1.5 text-[13px] font-semibold" }, Mi = {
  class: "gui-num grid size-7 place-items-center rounded-full text-[13px] font-bold",
  style: { background: "var(--gui-accent)", color: "var(--gui-accent-ink)" }
}, Ei = { class: "grid leading-tight" }, Ti = {
  key: 0,
  class: "gui-num text-[11px] font-medium opacity-80"
}, Vi = {
  key: 0,
  class: "min-w-36 flex-1 px-2"
}, qi = { class: "whitespace-nowrap text-[13px] font-semibold" }, Ii = { class: "gui-eyebrow px-3 pb-1 pt-2" }, Fi = { class: "gui-eyebrow px-3 pb-1 pt-2" }, Ri = ["aria-label"], Pi = /* @__PURE__ */ Q({
  __name: "BulkActions",
  props: {
    lang: {},
    locale: {},
    dir: {},
    variant: { default: "floating" },
    count: {},
    totalAmount: { default: 18460 }
  },
  emits: ["clear", "action"],
  setup(t, { emit: v }) {
    const i = t, u = v, { lang: c, tr: r } = se(i), n = ["أحمد الشاذلي", "سارة محمود", "كريم سامي", "نورهان خالد"], d = ["أولوية عالية", "عميل VIP", "يحتاج متابعة", "شحن سريع"], f = U(4), g = j(() => i.count ?? f.value), y = U(!1), b = U(null), C = U(0), { toasts: S, push: $, dismiss: E } = Ee();
    ge(g, (h) => {
      h === 0 && (y.value = !1);
    });
    function W(h, m) {
      b.value = h, C.value = 0;
      const k = Date.now(), x = g.value, z = () => {
        const F = Math.min(100, (Date.now() - k) / 900 * 100);
        if (C.value = F, F < 100) requestAnimationFrame(z);
        else {
          b.value = null, y.value = !1, u("action", h, m);
          const G = {
            assign: [`Assigned ${x} orders to ${m}`, `اتعيّن ${ee(x, c.value)} طلب لـ${m}`],
            tag: [`Tagged ${x} orders “${m}”`, `اتوسم ${ee(x, c.value)} طلب بـ«${m}»`],
            export: [`Exported ${x} orders to CSV`, `اتصدّر ${ee(x, c.value)} طلب لملف CSV`],
            archive: [`Archived ${x} orders`, `اتأرشف ${ee(x, c.value)} طلب`],
            delete: [`Deleted ${x} orders`, `اتحذف ${ee(x, c.value)} طلب`]
          };
          $({
            title: r(G[h][0], G[h][1]),
            tone: h === "delete" ? "danger" : "success",
            action: { label: r("Undo", "تراجع"), onClick: () => {
              i.count === void 0 && (f.value = x);
            } }
          }), i.count === void 0 && h !== "export" && (f.value = 0), h !== "export" && u("clear");
        }
      };
      requestAnimationFrame(z);
    }
    function A(h) {
      var G, J;
      if (h.key === "Escape" && y.value) {
        y.value = !1;
        return;
      }
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(h.key)) return;
      const m = Array.from(h.currentTarget.querySelectorAll(":scope > button:not(:disabled), :scope > div > button:not(:disabled)")), k = m.indexOf(document.activeElement);
      if (k < 0) return;
      h.preventDefault();
      const x = ((G = h.currentTarget.closest("[dir]")) == null ? void 0 : G.getAttribute("dir")) === "rtl", z = h.key === "ArrowRight" ? x ? -1 : 1 : h.key === "ArrowLeft" ? x ? 1 : -1 : 0, F = h.key === "Home" ? 0 : h.key === "End" ? m.length - 1 : (k + z + m.length) % m.length;
      (J = m[F]) == null || J.focus();
    }
    function T() {
      i.count === void 0 && (f.value = 0), u("clear");
    }
    return (h, m) => (l(), q(ne, {
      lang: e(c),
      dir: t.dir,
      class: "min-w-0 max-w-full"
    }, {
      default: w(() => [
        g.value === 0 ? (l(), o("div", Di, [
          p(e(Bt), {
            size: 16,
            "aria-hidden": "true",
            style: { color: "var(--gui-brand)" }
          }),
          R(" " + s(e(r)("Select rows in the table and bulk actions appear here.", "حدّد صفوف من الجدول وهتظهر هنا الإجراءات الجماعية.")) + " ", 1),
          p(Z, {
            size: "sm",
            variant: "soft",
            class: "ms-auto min-h-9! px-2.5! py-0! text-[13px]! font-semibold!",
            onClick: m[0] || (m[0] = (k) => f.value = 4)
          }, {
            default: w(() => [
              R(s(e(r)("Try selecting 4", "جرّب تحديد ٤")), 1)
            ]),
            _: 1
          })
        ])) : (l(), o("div", {
          key: 1,
          role: "toolbar",
          "aria-label": e(r)("Bulk actions", "إجراءات جماعية"),
          "aria-busy": !!b.value,
          onKeydown: A,
          class: le(["gui-pop scrollbar-none flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto px-2 py-1.5", t.variant === "floating" ? "sticky bottom-4 z-40 mx-auto w-fit rounded-2xl sm:rounded-full" : "rounded-[.8rem]"]),
          style: P(t.variant === "floating" ? { background: "var(--gui-ink)", color: "var(--gui-bg)", boxShadow: "var(--gui-shadow-lg)", border: "1px solid color-mix(in srgb,var(--gui-ink) 70%,white)" } : { background: "var(--gui-brand-soft)", border: "1.5px solid color-mix(in srgb,var(--gui-brand) 30%,transparent)" })
        }, [
          a("span", Ai, [
            a("span", Mi, s(e(ee)(g.value, e(c))), 1),
            a("span", Ei, [
              a("span", null, s(e(r)("selected", "محدّد")), 1),
              t.totalAmount ? (l(), o("span", Ti, s(e(de)(t.totalAmount, e(c))), 1)) : D("", !0)
            ])
          ]),
          m[6] || (m[6] = a("span", {
            "aria-hidden": "true",
            class: "mx-1 h-6 w-px shrink-0",
            style: { background: "color-mix(in srgb,currentColor 18%,transparent)" }
          }, null, -1)),
          b.value ? (l(), o("span", Vi, [
            p(ct, {
              value: C.value,
              label: e(r)("Working…", "جاري التنفيذ…")
            }, null, 8, ["value", "label"])
          ])) : y.value ? (l(), o(O, { key: 1 }, [
            a("span", qi, s(e(r)(`Delete ${g.value} orders for good?`, `تحذف ${e(ee)(g.value, e(c))} طلب نهائيًا؟`)), 1),
            p(Z, {
              size: "sm",
              variant: "danger",
              class: "min-h-9! px-2.5! py-0! text-[13px]! font-semibold!",
              onClick: m[1] || (m[1] = (k) => W("delete"))
            }, {
              default: w(() => [
                p(e(it), {
                  size: 15,
                  "aria-hidden": "true"
                }),
                R(s(e(r)("Yes, delete", "أيوه، احذف")), 1)
              ]),
              _: 1
            }),
            p(Z, {
              size: "sm",
              variant: "ghost",
              class: "min-h-9! px-2.5! py-0! text-[13px]! font-semibold!",
              onClick: m[2] || (m[2] = (k) => y.value = !1)
            }, {
              default: w(() => [
                R(s(e(r)("Keep them", "خلّيهم")), 1)
              ]),
              _: 1
            })
          ], 64)) : (l(), o(O, { key: 2 }, [
            p(je, {
              align: "start",
              label: e(r)("Assign to", "عيّن لـ")
            }, {
              trigger: w(() => [
                p(Z, {
                  size: "sm",
                  variant: "quiet",
                  class: le(["min-h-9! px-2.5! py-0! text-[13px]! font-semibold!", t.variant === "floating" ? "hover:bg-white/10! hover:text-inherit!" : void 0]),
                  style: P(t.variant === "floating" ? { color: "inherit" } : void 0)
                }, {
                  default: w(() => [
                    p(e(Ut), {
                      size: 15,
                      "aria-hidden": "true"
                    }),
                    R(s(e(r)("Assign", "تعيين")), 1)
                  ]),
                  _: 1
                }, 8, ["class", "style"])
              ]),
              default: w(({ close: k }) => [
                a("p", Ii, s(e(r)("Assign to", "عيّن لـ")), 1),
                (l(), o(O, null, N(n, (x) => p(ke, {
                  key: x,
                  onClick: (z) => {
                    W("assign", x), k();
                  }
                }, {
                  default: w(() => [
                    R(s(x), 1)
                  ]),
                  _: 2
                }, 1032, ["onClick"])), 64))
              ]),
              _: 1
            }, 8, ["label"]),
            p(je, {
              align: "start",
              label: e(r)("Add tag", "أضف وسم")
            }, {
              trigger: w(() => [
                p(Z, {
                  size: "sm",
                  variant: "quiet",
                  class: le(["min-h-9! px-2.5! py-0! text-[13px]! font-semibold!", t.variant === "floating" ? "hover:bg-white/10! hover:text-inherit!" : void 0]),
                  style: P(t.variant === "floating" ? { color: "inherit" } : void 0)
                }, {
                  default: w(() => [
                    p(e(Ma), {
                      size: 15,
                      "aria-hidden": "true"
                    }),
                    R(s(e(r)("Tag", "وسم")), 1)
                  ]),
                  _: 1
                }, 8, ["class", "style"])
              ]),
              default: w(({ close: k }) => [
                a("p", Fi, s(e(r)("Add tag", "أضف وسم")), 1),
                (l(), o(O, null, N(d, (x) => p(ke, {
                  key: x,
                  onClick: (z) => {
                    W("tag", x), k();
                  }
                }, {
                  default: w(() => [
                    R(s(x), 1)
                  ]),
                  _: 2
                }, 1032, ["onClick"])), 64))
              ]),
              _: 1
            }, 8, ["label"]),
            p(Z, {
              size: "sm",
              variant: "quiet",
              class: le(["min-h-9! px-2.5! py-0! text-[13px]! font-semibold!", t.variant === "floating" ? "hover:bg-white/10! hover:text-inherit!" : void 0]),
              style: P(t.variant === "floating" ? { color: "inherit" } : void 0),
              onClick: m[3] || (m[3] = (k) => W("export"))
            }, {
              default: w(() => [
                p(e(st), {
                  size: 15,
                  "aria-hidden": "true"
                }),
                R(s(e(r)("Export", "تصدير")), 1)
              ]),
              _: 1
            }, 8, ["class", "style"]),
            p(Z, {
              size: "sm",
              variant: "quiet",
              class: le(["min-h-9! px-2.5! py-0! text-[13px]! font-semibold!", t.variant === "floating" ? "hover:bg-white/10! hover:text-inherit!" : void 0]),
              style: P(t.variant === "floating" ? { color: "inherit" } : void 0),
              onClick: m[4] || (m[4] = (k) => W("archive"))
            }, {
              default: w(() => [
                p(e(Ea), {
                  size: 15,
                  "aria-hidden": "true"
                }),
                R(s(e(r)("Archive", "أرشفة")), 1)
              ]),
              _: 1
            }, 8, ["class", "style"]),
            p(Z, {
              size: "sm",
              variant: "danger-soft",
              class: "min-h-9! px-2.5! py-0! text-[13px]! font-semibold!",
              onClick: m[5] || (m[5] = (k) => y.value = !0)
            }, {
              default: w(() => [
                p(e(it), {
                  size: 15,
                  "aria-hidden": "true"
                }),
                R(s(e(r)("Delete", "حذف")), 1)
              ]),
              _: 1
            })
          ], 64)),
          a("button", {
            type: "button",
            class: "gui-icon-btn ms-1 size-9! shrink-0 max-sm:size-10!",
            "aria-label": e(r)("Clear selection", "إلغاء التحديد"),
            style: P(t.variant === "floating" ? { color: "inherit" } : void 0),
            onClick: T
          }, [
            p(e($e), {
              size: 16,
              "aria-hidden": "true"
            })
          ], 12, Ri)
        ], 46, zi)),
        p(Te, {
          toasts: e(S),
          lang: e(c),
          onDismiss: e(E)
        }, null, 8, ["toasts", "lang", "onDismiss"])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Bi = ["aria-label"], Ui = { class: "gui-eyebrow px-3 pb-1 pt-2" }, ot = /* @__PURE__ */ Q({
  __name: "StatusSelect",
  props: /* @__PURE__ */ ie({
    lang: {},
    locale: {},
    dir: {},
    options: {},
    variant: { default: "soft" },
    disabled: { type: Boolean }
  }, {
    modelValue: { default: "pending" },
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ ie(["change"], ["update:modelValue"]),
  setup(t, { emit: v }) {
    const i = t, u = ue(t, "modelValue"), c = v, { lang: r, tr: n } = se(i), d = j(() => i.options ?? ["pending", "processing", "approved", "rejected", "archived"]), f = U(u.value), g = j(() => u.value ?? f.value);
    function y(b, C) {
      f.value = b, u.value = b, c("change", b), C();
    }
    return (b, C) => t.disabled ? (l(), q(ze, {
      key: 0,
      status: g.value,
      lang: e(r),
      dir: t.dir,
      variant: t.variant
    }, null, 8, ["status", "lang", "dir", "variant"])) : (l(), q(ne, {
      key: 1,
      lang: e(r),
      dir: t.dir,
      class: "inline-block"
    }, {
      default: w(() => [
        p(je, {
          align: "start",
          label: e(n)("Change status", "غيّر الحالة")
        }, {
          trigger: w(() => [
            a("button", {
              type: "button",
              class: "inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-full ps-1 pe-2 transition-colors hover:bg-[var(--gui-surface-2)]",
              "aria-label": e(n)(`Status: ${e(we)[g.value].en}. Change status`, `الحالة: ${e(we)[g.value].ar}. غيّر الحالة`)
            }, [
              p(ze, {
                status: g.value,
                lang: e(r),
                variant: t.variant
              }, null, 8, ["status", "lang", "variant"]),
              p(e(tt), {
                size: 14,
                "aria-hidden": "true",
                class: "gui-muted"
              })
            ], 8, Bi)
          ]),
          default: w(({ close: S }) => [
            a("p", Ui, s(e(n)("Change status", "غيّر الحالة")), 1),
            (l(!0), o(O, null, N(d.value, ($) => (l(), q(ke, {
              key: $,
              checked: $ === g.value,
              onClick: (E) => y($, S)
            }, {
              default: w(() => [
                p(ze, {
                  status: $,
                  lang: e(r),
                  size: "sm"
                }, null, 8, ["status", "lang"])
              ]),
              _: 2
            }, 1032, ["checked", "onClick"]))), 128))
          ]),
          _: 1
        }, 8, ["label"])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Oi = {
  key: 0,
  class: "mb-4 font-extrabold"
}, ji = {
  key: 1,
  class: "mb-4 flex items-start gap-3"
}, Li = { class: "grid flex-1 gap-2" }, Gi = ["placeholder", "aria-label", "onKeydown"], Ni = { class: "flex flex-wrap items-center gap-2" }, Ki = { class: "min-w-0 flex-1 text-[13px] gui-faint" }, Wi = ["aria-label"], Hi = ["data-active", "aria-pressed"], Yi = { class: "gui-count gui-num" }, Ji = ["data-active", "aria-pressed", "onClick"], Xi = { class: "gui-count gui-num" }, Qi = {
  key: 0,
  class: "py-8 text-center text-sm gui-muted"
}, Zi = { class: "gui-eyebrow mb-2" }, eo = {
  class: "gui-timeline relative grid gap-4",
  style: { "list-style": "none", margin: "0", padding: "0" }
}, to = { class: "min-w-0 flex-1" }, ao = { class: "text-sm leading-relaxed" }, lo = { class: "gui-muted" }, no = {
  key: 0,
  class: "gui-num ms-1.5",
  style: { color: "var(--gui-success)" }
}, so = {
  key: 0,
  dir: "auto",
  class: "mt-1.5 break-words rounded-[.7rem] px-3 py-2.5 text-sm leading-[1.8]",
  style: { background: "var(--gui-surface-2)", border: "1px solid var(--gui-line)" }
}, io = {
  key: 1,
  dir: "auto",
  class: "mt-1 break-words text-[13px] leading-relaxed gui-muted"
}, oo = ["datetime", "title"], ro = { class: "mt-1 hidden flex-none sm:block" }, uo = {
  role: "status",
  class: "sr-only"
}, qe = (t) => new Date(Date.now() - t * 36e5).toISOString(), co = [
  {
    id: "a1",
    kind: "comment",
    actor: "سارة محمود",
    at: qe(0.4),
    title: { en: "left a note", ar: "كتبت ملحوظة" },
    detail: "العميل طلب التوصيل بعد الساعة 6 عشان بيكون في الشغل، ويفضّل الدفع كاش عند الاستلام."
  },
  {
    id: "a2",
    kind: "paid",
    actor: "أحمد الشاذلي",
    at: qe(2),
    amount: 2425,
    title: { en: "paid half the order", ar: "دفع نص قيمة الطلب" },
    detail: "تحويل بنكي — رقم العملية 884120"
  },
  {
    id: "a3",
    kind: "status",
    actor: "كريم سامي",
    at: qe(5),
    title: { en: "moved the order to Processing", ar: "نقل الطلب لقيد التنفيذ" }
  },
  {
    id: "a4",
    kind: "assigned",
    actor: "نورهان خالد",
    at: qe(26),
    title: { en: "assigned the order to كريم سامي", ar: "عيّنت الطلب لكريم سامي" }
  },
  {
    id: "a5",
    kind: "approved",
    actor: "محمد هارون",
    at: qe(30),
    title: { en: "approved a 10% discount", ar: "وافق على خصم 10٪" },
    detail: "عميل دائم — خامس طلب الشهر دا"
  },
  {
    id: "a6",
    kind: "edited",
    actor: "سارة محمود",
    at: qe(49),
    title: { en: "updated the delivery address", ar: "عدّلت عنوان التوصيل" },
    detail: "من مدينة نصر لشقة 4، عمارة 12، شارع مصطفى النحاس"
  },
  {
    id: "a7",
    kind: "shipped",
    actor: "شركة الشحن",
    at: qe(74),
    title: { en: "picked up the parcel", ar: "استلمت الشحنة" },
    detail: "رقم التتبع EG-991204"
  },
  {
    id: "a8",
    kind: "created",
    actor: "أحمد الشاذلي",
    at: qe(96),
    amount: 4850,
    title: { en: "placed the order from the store", ar: "عمل الطلب من المتجر" }
  }
], ea = /* @__PURE__ */ Q({
  __name: "ActivityTimeline",
  props: /* @__PURE__ */ ie({
    lang: {},
    locale: {},
    dir: {},
    state: { default: "ready" },
    composer: { type: Boolean, default: !0 },
    currentUser: { default: "محمد هارون" },
    pageSize: { default: 5 },
    bare: { type: Boolean }
  }, {
    modelValue: { default: () => co.map((t) => ({ ...t })) },
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ ie(["retry", "addNote"], ["update:modelValue"]),
  setup(t, { emit: v }) {
    const i = t, u = ue(t, "modelValue"), c = v, { lang: r, tr: n } = se(i), d = U("all"), f = U(i.pageSize), g = U(""), y = U(!1), b = U(""), C = {
      created: { icon: zt, color: "var(--gui-brand-strong)", bg: "var(--gui-brand-soft)", en: "Created", ar: "إنشاء" },
      paid: { icon: Ia, color: "var(--gui-success)", bg: "var(--gui-success-soft)", en: "Payments", ar: "مدفوعات" },
      status: { icon: Ie, color: "var(--gui-info)", bg: "var(--gui-info-soft)", en: "Status", ar: "حالة" },
      comment: { icon: qa, color: "var(--gui-accent-strong, var(--gui-accent))", bg: "var(--gui-accent-soft)", en: "Notes", ar: "ملحوظات" },
      assigned: { icon: Ut, color: "#6d28d9", bg: "#ede9fe", en: "Assignment", ar: "تعيين" },
      shipped: { icon: Va, color: "var(--gui-info)", bg: "var(--gui-info-soft)", en: "Shipping", ar: "شحن" },
      delivered: { icon: zt, color: "var(--gui-success)", bg: "var(--gui-success-soft)", en: "Delivered", ar: "توصيل" },
      approved: { icon: jt, color: "var(--gui-success)", bg: "var(--gui-success-soft)", en: "Approvals", ar: "موافقات" },
      edited: { icon: Ta, color: "var(--gui-muted)", bg: "var(--gui-surface-2)", en: "Edits", ar: "تعديلات" }
    }, S = j(() => [...new Set(u.value.map((x) => x.kind))]), $ = j(() => [...u.value].sort((x, z) => +new Date(z.at) - +new Date(x.at))), E = j(() => d.value === "all" ? $.value : $.value.filter((x) => x.kind === d.value)), W = (x) => u.value.filter((z) => z.kind === x).length, A = j(() => E.value.slice(0, f.value));
    function T(x) {
      const z = new Date(x), F = /* @__PURE__ */ new Date(), G = new Date(Date.now() - 864e5);
      return z.toDateString() === F.toDateString() ? n("Today", "النهارده") : z.toDateString() === G.toDateString() ? n("Yesterday", "امبارح") : Ye(z, r.value, { weekday: "long", day: "numeric", month: "long" });
    }
    const h = j(() => {
      const x = [];
      for (const z of A.value) {
        const F = T(z.at), G = x.find((J) => J.label === F);
        G ? G.events.push(z) : x.push({ label: F, events: [z] });
      }
      return x;
    });
    function m() {
      const x = g.value.trim();
      !x || y.value || (y.value = !0, u.value = [{
        id: He(),
        kind: "comment",
        actor: i.currentUser,
        title: { en: "left a note", ar: "كتب ملحوظة" },
        detail: x,
        at: (/* @__PURE__ */ new Date()).toISOString()
      }, ...u.value], c("addNote", x), g.value = "", d.value = "all", f.value = i.pageSize, y.value = !1, b.value = n("Note posted.", "اتنشرت الملحوظة."));
    }
    const k = (x) => typeof x.title == "string" ? x.title : n(x.title.en, x.title.ar);
    return (x, z) => (l(), q(ne, {
      lang: e(r),
      dir: t.dir
    }, {
      default: w(() => [
        (l(), q(pe(t.bare ? "div" : Me), {
          class: le(t.bare ? void 0 : "p-5")
        }, {
          default: w(() => [
            t.bare ? D("", !0) : (l(), o("h3", Oi, s(e(n)("Activity", "سجل النشاط")), 1)),
            t.composer ? (l(), o("div", ji, [
              p(_e, {
                name: t.currentUser,
                size: 38
              }, null, 8, ["name"]),
              a("div", Li, [
                oe(a("textarea", {
                  "onUpdate:modelValue": z[0] || (z[0] = (F) => g.value = F),
                  class: "gui-input",
                  rows: "2",
                  placeholder: e(n)("Write a note for the team… (Ctrl+Enter to post)", "اكتب ملحوظة للفريق… (Ctrl+Enter للنشر)"),
                  "aria-label": e(n)("Add a note", "أضف ملحوظة"),
                  onKeydown: [
                    be(ye(m, ["ctrl"]), ["enter"]),
                    be(ye(m, ["meta"]), ["enter"]),
                    z[1] || (z[1] = be((F) => g.value = "", ["escape"]))
                  ]
                }, null, 40, Gi), [
                  [fe, g.value]
                ]),
                a("div", Ni, [
                  a("span", Ki, s(e(n)("Visible to everyone on this order", "ظاهرة لكل اللي شغالين على الطلب")), 1),
                  p(Z, {
                    size: "sm",
                    disabled: !g.value.trim(),
                    loading: y.value,
                    onClick: m
                  }, {
                    default: w(() => [
                      p(e(Ot), {
                        size: 14,
                        "aria-hidden": "true",
                        class: "rtl:-scale-x-100"
                      }),
                      R(" " + s(e(n)("Post note", "انشر الملحوظة")), 1)
                    ]),
                    _: 1
                  }, 8, ["disabled", "loading"])
                ])
              ])
            ])) : D("", !0),
            a("div", {
              class: "gui-nav-scroll -mx-1 mb-4 flex gap-1.5 px-1 py-0.5 sm:flex-wrap",
              role: "group",
              "aria-label": e(n)("Filter activity", "فلتر النشاط")
            }, [
              a("button", {
                type: "button",
                class: "gui-chip flex-none",
                "data-active": d.value === "all",
                "aria-pressed": d.value === "all",
                onClick: z[2] || (z[2] = (F) => {
                  d.value = "all", f.value = t.pageSize;
                })
              }, [
                R(s(e(n)("All activity", "كل النشاط")) + " ", 1),
                a("span", Yi, s(e(ee)(u.value.length, e(r))), 1)
              ], 8, Hi),
              (l(!0), o(O, null, N(S.value, (F) => (l(), o("button", {
                key: F,
                type: "button",
                class: "gui-chip flex-none",
                "data-active": d.value === F,
                "aria-pressed": d.value === F,
                onClick: (G) => {
                  d.value = d.value === F ? "all" : F, f.value = t.pageSize;
                }
              }, [
                R(s(e(n)(C[F].en, C[F].ar)) + " ", 1),
                a("span", Xi, s(e(ee)(W(F), e(r))), 1)
              ], 8, Ji))), 128))
            ], 8, Wi),
            p(Zt, {
              state: t.state,
              lang: e(r),
              retryable: "",
              "empty-title": e(n)("No activity yet", "لسه مفيش نشاط"),
              "empty-hint": e(n)("Payments, status changes and notes will show up here.", "المدفوعات وتغييرات الحالة والملحوظات هتظهر هنا."),
              onRetry: z[4] || (z[4] = (F) => c("retry"))
            }, {
              default: w(() => [
                E.value.length ? D("", !0) : (l(), o("p", Qi, s(e(n)("Nothing of this type yet.", "مفيش حاجة من النوع دا لسه.")), 1)),
                (l(!0), o(O, null, N(h.value, (F) => (l(), o("div", {
                  key: F.label,
                  class: "mb-4"
                }, [
                  a("p", Zi, s(F.label), 1),
                  a("ol", eo, [
                    (l(!0), o(O, null, N(F.events, (G) => (l(), o("li", {
                      key: G.id,
                      class: "gui-rise relative flex gap-3.5 rounded-[.9rem] py-2.5 pe-2 transition-colors hover:bg-[var(--gui-surface-2)]"
                    }, [
                      a("span", {
                        class: "z-10 grid size-10 flex-none place-items-center rounded-full",
                        style: P({ background: C[G.kind].bg, color: C[G.kind].color, boxShadow: "0 0 0 3px var(--gui-surface)" })
                      }, [
                        (l(), q(pe(C[G.kind].icon), {
                          size: 16,
                          "aria-hidden": "true"
                        }))
                      ], 4),
                      a("div", to, [
                        a("p", ao, [
                          a("strong", null, s(G.actor), 1),
                          a("span", lo, s(k(G)), 1),
                          typeof G.amount == "number" ? (l(), o("strong", no, s(e(de)(G.amount, e(r))), 1)) : D("", !0)
                        ]),
                        G.detail && G.kind === "comment" ? (l(), o("p", so, s(G.detail), 1)) : G.detail ? (l(), o("p", io, s(G.detail), 1)) : D("", !0),
                        a("time", {
                          datetime: G.at,
                          class: "mt-1.5 block text-[13px] gui-faint",
                          title: e(Ye)(G.at, e(r), { dateStyle: "full", timeStyle: "short" })
                        }, s(e(Ht)(G.at, e(r))), 9, oo)
                      ]),
                      a("span", ro, [
                        p(_e, {
                          name: G.actor,
                          size: 32
                        }, null, 8, ["name"])
                      ])
                    ]))), 128))
                  ])
                ]))), 128)),
                a("p", uo, s(b.value), 1),
                f.value < E.value.length ? (l(), q(Z, {
                  key: 1,
                  variant: "ghost",
                  size: "sm",
                  class: "mx-auto mt-1 flex",
                  onClick: z[3] || (z[3] = (F) => {
                    f.value += t.pageSize, f.value >= E.value.length && (b.value = e(n)("All activity is shown.", "كل النشاط ظاهر دلوقتي."));
                  })
                }, {
                  default: w(() => [
                    R(s(e(n)(
                      `Show ${Math.min(t.pageSize, E.value.length - f.value)} more`,
                      `اعرض ${e(ee)(Math.min(t.pageSize, E.value.length - f.value), e(r))} كمان`
                    )), 1)
                  ]),
                  _: 1
                })) : D("", !0)
              ]),
              _: 1
            }, 8, ["state", "lang", "empty-title", "empty-hint"])
          ]),
          _: 1
        }, 8, ["class"]))
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), vo = { class: "grid gap-4 p-5" }, go = { class: "flex flex-wrap items-start gap-2.5" }, mo = { class: "min-w-0 flex-1" }, fo = { class: "truncate text-base font-bold" }, po = { class: "flex flex-wrap items-center gap-x-1.5 text-[13px] gui-muted" }, ho = {
  dir: "ltr",
  class: "gui-num whitespace-nowrap"
}, bo = { class: "whitespace-nowrap" }, yo = {
  dir: "ltr",
  class: "gui-num whitespace-nowrap"
}, xo = { class: "flex flex-wrap gap-1.5" }, ko = ["href"], $o = {
  dir: "ltr",
  class: "gui-num"
}, wo = ["href"], Co = {
  key: 0,
  class: "grid gap-4"
}, _o = { class: "grid gap-2.5" }, So = { class: "gui-eyebrow" }, Do = { class: "flex items-center justify-between gap-3" }, zo = { class: "text-[13px] font-semibold" }, Ao = { class: "grid gap-1.5" }, Mo = { class: "flex items-baseline justify-between gap-3 text-[13px]" }, Eo = { class: "min-w-0 gui-muted" }, To = { class: "gui-num whitespace-nowrap text-end" }, Vo = { class: "flex items-baseline justify-between gap-3 text-[13px]" }, qo = { class: "min-w-0 gui-muted" }, Io = { class: "grid gap-2.5" }, Fo = { class: "gui-eyebrow" }, Ro = { class: "text-[13px] gui-muted" }, Po = { class: "grid gap-1.5" }, Bo = { class: "gui-eyebrow" }, Uo = { class: "min-w-0 gui-muted" }, Oo = { class: "gui-num whitespace-nowrap text-end font-semibold" }, jo = {
  class: "flex items-baseline justify-between gap-3 border-t pt-2 text-sm font-bold",
  style: { "border-color": "var(--gui-line)" }
}, Lo = { class: "gui-num whitespace-nowrap text-end text-base font-bold" }, Go = {
  key: 1,
  class: "grid gap-2"
}, No = { class: "min-w-0 flex-1" }, Ko = { class: "block truncate text-sm font-semibold" }, Wo = { class: "text-xs gui-muted" }, Ho = { dir: "ltr" }, Yo = { dir: "ltr" }, Jo = { class: "gui-num whitespace-nowrap text-sm font-bold" }, Xo = { class: "flex items-baseline justify-between gap-3 px-1 pt-1 text-[13px]" }, Qo = { class: "gui-muted" }, Zo = { class: "gui-num whitespace-nowrap" }, er = {
  class: "sticky -bottom-5 -mx-5 -mb-5 flex gap-2 border-t px-5 py-3",
  style: { "border-color": "var(--gui-line)", background: "var(--gui-surface)" }
}, tr = /* @__PURE__ */ Q({
  __name: "RowDrawer",
  props: /* @__PURE__ */ ie({
    lang: {},
    locale: {},
    dir: {},
    row: { default: () => $t[0] }
  }, {
    open: { type: Boolean, default: !1 },
    openModifiers: {}
  }),
  emits: /* @__PURE__ */ ie(["close", "statusChange", "save"], ["update:open"]),
  setup(t, { emit: v }) {
    const i = t, u = ue(t, "open"), c = v, { lang: r, tr: n } = se(i), d = [
      { name: "سماعات بلوتوث برو", sku: "AUD-220", qty: 1, price: 2450 },
      { name: "جراب حماية جلد طبيعي", sku: "ACC-118", qty: 2, price: 650 },
      { name: "شاحن سريع ٦٥ واط", sku: "PWR-065", qty: 1, price: 1100 }
    ], f = U("details"), g = U(i.row.status), y = U(i.row.city), b = U("شقة ٤، عمارة ١٢، شارع مصطفى النحاس، مدينة نصر"), C = U(Math.round(i.row.total / 2)), S = U(!1), { toasts: $, push: E, dismiss: W } = Ee();
    ge(() => i.row, (ae) => {
      g.value = ae.status, y.value = ae.city, C.value = Math.round(ae.total / 2);
    });
    const A = j(() => i.row.total > 500 ? 85 : 40), T = j(() => Math.round((i.row.total - A.value) / 0.9)), h = j(() => T.value + A.value - i.row.total), m = j(() => {
      const ae = d.reduce((B, V) => B + V.qty * V.price, 0);
      let X = 0;
      return d.map((B, V) => {
        const M = V === d.length - 1 ? T.value - X : Math.round(B.qty * B.price / ae * T.value);
        return X += M, { ...B, price: Math.round(M / B.qty), lineTotal: M };
      });
    }), k = j(() => i.row.total - C.value), x = j(() => y.value !== i.row.city || g.value !== i.row.status);
    function z() {
      u.value = !1, c("close");
    }
    async function F() {
      S.value = !0, await new Promise((ae) => setTimeout(ae, 600)), S.value = !1, c("save", { ...i.row, status: g.value, city: y.value }), E({
        title: n("Changes saved", "اتحفظت التعديلات"),
        hint: n("The customer was notified on WhatsApp.", "العميل وصله إشعار على واتساب.")
      }), z();
    }
    function G() {
      var ae;
      (ae = navigator.clipboard) == null || ae.writeText(`${y.value} — ${b.value}`), E({ title: n("Address copied", "اتنسخ العنوان") });
    }
    function J(ae) {
      g.value = ae, c("statusChange", ae, i.row);
    }
    return (ae, X) => (l(), q(ne, {
      lang: e(r),
      dir: t.dir,
      class: "min-w-0 max-w-full"
    }, {
      default: w(() => [
        a("span", {
          onClick: X[0] || (X[0] = (B) => u.value = !0)
        }, [
          ce(ae.$slots, "trigger", {}, () => [
            p(Z, {
              variant: "soft",
              class: "min-h-9! px-2.5! py-0! text-[13px]! font-semibold!"
            }, {
              default: w(() => [
                R(s(e(n)(`Open ${t.row.id} details`, `افتح تفاصيل ${t.row.id}`)), 1)
              ]),
              _: 1
            })
          ])
        ]),
        p(Zl, {
          open: u.value,
          lang: e(r),
          label: e(n)(`Order ${t.row.id} details`, `تفاصيل الطلب ${t.row.id}`),
          onClose: z
        }, {
          default: w(() => [
            a("div", vo, [
              a("header", go, [
                p(_e, {
                  name: t.row.customer,
                  size: 40
                }, null, 8, ["name"]),
                a("div", mo, [
                  a("h3", fo, s(t.row.customer), 1),
                  a("p", po, [
                    a("span", ho, s(t.row.id), 1),
                    X[7] || (X[7] = a("span", { "aria-hidden": "true" }, "·", -1)),
                    a("span", bo, s(e(Ye)(t.row.date, e(r))), 1),
                    X[8] || (X[8] = a("span", { "aria-hidden": "true" }, "·", -1)),
                    a("span", yo, s(t.row.phone), 1)
                  ])
                ]),
                p(ze, {
                  status: g.value,
                  lang: e(r),
                  size: "sm",
                  class: "whitespace-nowrap"
                }, null, 8, ["status", "lang"]),
                p(Ue, {
                  label: e(n)("Close", "إغلاق"),
                  class: "size-9!",
                  onClick: z
                }, {
                  default: w(() => [
                    p(e($e), {
                      size: 18,
                      "aria-hidden": "true"
                    })
                  ]),
                  _: 1
                }, 8, ["label"])
              ]),
              a("div", xo, [
                a("a", {
                  href: `tel:${t.row.phone.replace(/[^+\d]/g, "")}`,
                  class: "gui-btn gui-btn-soft gui-btn-sm min-w-36 flex-1 min-h-9! px-2.5! py-0! text-[13px]! font-semibold!"
                }, [
                  p(e(Lt), {
                    size: 15,
                    "aria-hidden": "true"
                  }),
                  a("span", $o, s(t.row.phone), 1)
                ], 8, ko),
                a("a", {
                  href: `https://wa.me/20${t.row.phone.replace(/\D/g, "").slice(1)}`,
                  target: "_blank",
                  rel: "noreferrer",
                  class: "gui-btn gui-btn-sm min-w-28 flex-1 min-h-9! px-2.5! py-0! text-[13px]! font-semibold!",
                  style: { background: "#25d366", color: "#07331a" },
                  onClick: X[1] || (X[1] = (B) => e(E)({ title: e(n)("Opening WhatsApp…", "بيفتح واتساب…"), tone: "info" }))
                }, [
                  p(e(Gt), {
                    size: 15,
                    "aria-hidden": "true"
                  }),
                  X[9] || (X[9] = R("واتساب ", -1))
                ], 8, wo),
                p(Z, {
                  size: "sm",
                  variant: "ghost",
                  class: "min-h-9! px-2.5! py-0! text-[13px]! font-semibold!",
                  onClick: X[2] || (X[2] = (B) => e(E)({ title: e(n)("Invoice sent to printer", "الفاتورة اتبعتت للطابعة"), tone: "info" }))
                }, {
                  default: w(() => [
                    p(e(Nt), {
                      size: 15,
                      "aria-hidden": "true"
                    }),
                    R(s(e(n)("Invoice", "الفاتورة")), 1)
                  ]),
                  _: 1
                })
              ]),
              p(Ct, {
                modelValue: f.value,
                "onUpdate:modelValue": X[3] || (X[3] = (B) => f.value = B),
                class: "flex w-full [&>button]:min-h-9! [&>button]:flex-1 [&>button]:px-2.5! [&>button]:py-1! [&>button]:font-semibold!",
                label: e(n)("Drawer sections", "أقسام الدرج"),
                options: [
                  { value: "details", label: e(n)("Details", "التفاصيل") },
                  { value: "items", label: `${e(n)("Items", "المنتجات")} (${e(ee)(d.length, e(r))})` },
                  { value: "activity", label: e(n)("Activity", "النشاط") }
                ]
              }, null, 8, ["modelValue", "label", "options"]),
              f.value === "details" ? (l(), o("div", Co, [
                a("section", _o, [
                  a("h3", So, s(e(n)("Status & payment", "الحالة والدفع")), 1),
                  a("div", Do, [
                    a("span", zo, s(e(n)("Order status", "حالة الطلب")), 1),
                    p(ot, {
                      lang: e(r),
                      "model-value": g.value,
                      options: ["pending", "processing", "shipped", "delivered", "cancelled"],
                      onChange: J
                    }, null, 8, ["lang", "model-value"])
                  ]),
                  a("div", Ao, [
                    a("div", Mo, [
                      a("span", Eo, s(e(n)("Paid so far", "المدفوع لحد دلوقتي")), 1),
                      a("strong", To, s(e(de)(C.value, e(r))) + " / " + s(e(de)(t.row.total, e(r))), 1)
                    ]),
                    p(ct, {
                      value: t.row.total ? C.value / t.row.total * 100 : 0,
                      label: e(n)("Paid portion", "نسبة المدفوع")
                    }, null, 8, ["value", "label"]),
                    a("div", Vo, [
                      a("span", qo, s(e(n)("Remaining on delivery", "الباقي عند الاستلام")), 1),
                      a("strong", {
                        class: "gui-num whitespace-nowrap text-end",
                        style: P({ color: k.value > 0 ? "var(--gui-warning)" : "var(--gui-success)" })
                      }, s(e(de)(k.value, e(r))), 5)
                    ])
                  ]),
                  k.value > 0 ? (l(), q(Z, {
                    key: 0,
                    variant: "soft",
                    class: "min-h-9! px-2.5! py-0! text-[13px]! font-semibold!",
                    onClick: X[4] || (X[4] = (B) => {
                      C.value = t.row.total, e(E)({ title: e(n)("Marked as fully paid", "اتعلّم كمدفوع بالكامل") });
                    })
                  }, {
                    default: w(() => [
                      R(s(e(n)(`Collect ${e(de)(k.value, e(r))}`, `حصّل ${e(de)(k.value, e(r))}`)), 1)
                    ]),
                    _: 1
                  })) : D("", !0)
                ]),
                a("section", Io, [
                  a("h3", Fo, s(e(n)("Delivery", "التوصيل")), 1),
                  p(xe, {
                    label: e(n)("City", "المدينة")
                  }, {
                    default: w(() => [
                      oe(a("input", {
                        "onUpdate:modelValue": X[5] || (X[5] = (B) => y.value = B),
                        class: "gui-input h-9! min-h-9! py-0! text-sm! leading-normal! max-sm:h-10! max-sm:text-base!"
                      }, null, 512), [
                        [fe, y.value]
                      ])
                    ]),
                    _: 1
                  }, 8, ["label"]),
                  p(xe, {
                    label: e(n)("Address", "العنوان")
                  }, {
                    default: w(() => [
                      oe(a("textarea", {
                        "onUpdate:modelValue": X[6] || (X[6] = (B) => b.value = B),
                        class: "gui-input min-h-16! py-2! text-sm! leading-relaxed! max-sm:text-base!",
                        rows: "2"
                      }, null, 512), [
                        [fe, b.value]
                      ])
                    ]),
                    _: 1
                  }, 8, ["label"]),
                  a("p", Ro, s(e(n)("Courier arrives tomorrow between 12:00 and 15:00.", "المندوب هيوصل بكرة بين ١٢ و٣ العصر.")), 1),
                  p(Z, {
                    size: "sm",
                    variant: "ghost",
                    class: "justify-self-start min-h-9! px-2.5! py-0! text-[13px]! font-semibold!",
                    onClick: G
                  }, {
                    default: w(() => [
                      p(e(Kt), {
                        size: 14,
                        "aria-hidden": "true"
                      }),
                      R(s(e(n)("Copy address", "انسخ العنوان")), 1)
                    ]),
                    _: 1
                  })
                ]),
                a("section", Po, [
                  a("h3", Bo, s(e(n)("Summary", "الملخص")), 1),
                  (l(!0), o(O, null, N([
                    [e(n)("Subtotal", "المجموع الفرعي"), e(de)(T.value, e(r))],
                    [e(n)("Shipping", "الشحن"), e(de)(A.value, e(r))],
                    [e(n)("Discount (10%)", "خصم (١٠٪)"), `− ${e(de)(h.value, e(r))}`]
                  ], ([B, V]) => (l(), o("div", {
                    key: B,
                    class: "flex items-baseline justify-between gap-3 text-[13px]"
                  }, [
                    a("span", Uo, s(B), 1),
                    a("span", Oo, s(V), 1)
                  ]))), 128)),
                  a("div", jo, [
                    a("span", null, s(e(n)("Total", "الإجمالي")), 1),
                    a("span", Lo, s(e(de)(t.row.total, e(r))), 1)
                  ])
                ])
              ])) : f.value === "items" ? (l(), o("div", Go, [
                (l(!0), o(O, null, N(m.value, (B) => (l(), o("div", {
                  key: B.sku,
                  class: "gui-inset flex items-center gap-3 p-3"
                }, [
                  a("div", No, [
                    a("strong", Ko, s(B.name), 1),
                    a("span", Wo, [
                      a("span", Ho, s(B.sku), 1),
                      X[10] || (X[10] = R(" · ", -1)),
                      a("span", Yo, "×" + s(e(ee)(B.qty, e(r))), 1)
                    ])
                  ]),
                  a("strong", Jo, s(e(de)(B.lineTotal, e(r))), 1)
                ]))), 128)),
                a("div", Xo, [
                  a("span", Qo, s(e(n)("Items subtotal", "مجموع المنتجات")), 1),
                  a("strong", Zo, s(e(de)(T.value, e(r))), 1)
                ])
              ])) : (l(), q(ea, {
                key: 2,
                lang: e(r),
                bare: "",
                composer: !1,
                "page-size": 4
              }, null, 8, ["lang"])),
              a("footer", er, [
                p(Z, {
                  variant: "ghost",
                  class: "flex-1 min-h-9! px-2.5! py-0! text-[13px]! font-semibold! min-h-10!",
                  onClick: z
                }, {
                  default: w(() => [
                    R(s(e(n)("Close", "إغلاق")), 1)
                  ]),
                  _: 1
                }),
                p(Z, {
                  class: "flex-[2] min-h-9! px-2.5! py-0! text-[13px]! font-semibold! min-h-10!",
                  disabled: !x.value,
                  loading: S.value,
                  onClick: F
                }, {
                  default: w(() => [
                    R(s(x.value ? e(n)("Save changes", "احفظ التعديلات") : e(n)("No changes", "مفيش تعديلات")), 1)
                  ]),
                  _: 1
                }, 8, ["disabled", "loading"])
              ])
            ])
          ]),
          _: 1
        }, 8, ["open", "lang", "label"]),
        p(Te, {
          toasts: e($),
          lang: e(r),
          onDismiss: e(W)
        }, null, 8, ["toasts", "lang", "onDismiss"])
      ]),
      _: 3
    }, 8, ["lang", "dir"]));
  }
}), ar = { class: "truncate" }, lr = ["aria-label", "disabled", "onClick"], nr = ["id", "disabled", "aria-expanded", "aria-controls", "aria-activedescendant", "aria-invalid", "placeholder", "aria-label"], sr = ["aria-label"], ir = ["id", "aria-label"], or = ["aria-label"], rr = {
  key: 1,
  class: "grid place-items-center gap-1.5 px-4 py-8 text-center",
  role: "alert"
}, ur = { class: "text-sm font-bold" }, dr = { class: "text-xs gui-muted" }, cr = ["id", "aria-selected", "disabled", "data-highlighted", "onMouseenter", "onClick"], vr = { class: "min-w-0 flex-1" }, gr = { class: "block truncate font-bold" }, mr = {
  key: 0,
  style: { background: "var(--gui-accent-soft)", color: "inherit", "border-radius": "3px", padding: "0 1px" }
}, fr = {
  key: 0,
  class: "gui-bidi block truncate text-[13px] font-medium gui-muted"
}, pr = {
  key: 0,
  class: "px-3 py-6 text-center text-sm gui-muted"
}, hr = {
  key: 2,
  class: "hidden border-t px-3 py-2 text-xs gui-faint sm:block",
  style: { "border-color": "var(--gui-line)" }
}, ta = [
  { id: "c1", label: "أحمد الشاذلي", hint: "⁦0100 123 4567⁩ · القاهرة · 12 طلب", avatar: !0 },
  { id: "c2", label: "سارة محمود", hint: "⁦0111 987 6543⁩ · الجيزة · 7 طلبات", avatar: !0 },
  { id: "c3", label: "محمود عبد الرحمن", hint: "⁦0122 555 0184⁩ · الإسكندرية · 21 طلب", avatar: !0 },
  { id: "c4", label: "نورهان خالد", hint: "⁦0155 321 7788⁩ · المنصورة · 3 طلبات", avatar: !0 },
  { id: "c5", label: "كريم سامي", hint: "⁦0109 876 1122⁩ · طنطا · 9 طلبات", avatar: !0 },
  { id: "c6", label: "هبة الله مصطفى", hint: "⁦0114 222 9900⁩ · أسيوط · 5 طلبات", avatar: !0 },
  { id: "c7", label: "عمر فاروق", hint: "⁦0127 654 3321⁩ · القاهرة · 15 طلب", avatar: !0 },
  { id: "c8", label: "ريم أشرف", hint: "⁦0106 111 4455⁩ · الزقازيق · طلبين", avatar: !0 },
  { id: "c9", label: "شركة النور للتجارة", hint: "عميل جملة · حد ائتمان 50,000 ج.م", avatar: !0 },
  { id: "c10", label: "مكتب الأمل للمحاسبة", hint: "عميل جملة · حد ائتمان 30,000 ج.م", avatar: !0 }
], br = (t) => new Promise((v, i) => {
  setTimeout(() => {
    /خطأ|error/i.test(t) && i(new Error("network"));
    const u = t.trim().toLowerCase();
    v(ta.filter((c) => !u || `${c.label} ${c.hint ?? ""}`.toLowerCase().includes(u)));
  }, 550);
}), aa = /* @__PURE__ */ Q({
  __name: "AsyncSelect",
  props: /* @__PURE__ */ ie({
    lang: {},
    locale: {},
    dir: {},
    label: {},
    placeholder: {},
    fetcher: { type: Function, default: br },
    multiple: { type: Boolean },
    allowCreate: { type: Boolean },
    id: {},
    error: {},
    hint: {},
    disabled: { type: Boolean },
    required: { type: Boolean }
  }, {
    modelValue: { default: null },
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ ie(["change", "create"], ["update:modelValue"]),
  setup(t, { emit: v }) {
    const i = (V, M = "ar") => new Intl.NumberFormat(M === "ar" ? "ar-EG-u-nu-latn" : "en-US").format(V), u = t, c = ue(t, "modelValue"), r = v, { lang: n, tr: d } = se(u), f = U(!1), g = U(""), y = Ja(g, 280), b = U([]), C = U(new Map(ta.map((V) => [V.id, V]))), S = U(!1), $ = U(!1), E = U(0), W = U(0), A = Xt(f, () => f.value = !1), T = Ce(), h = u.id ?? Ce(), m = U(!1);
    ge(f, async (V) => {
      V && (await Ae(), m.value = Qt(A.value, 320));
    });
    const k = (V) => `${T}-opt-${V}`, x = j(() => Array.isArray(c.value) ? c.value : c.value ? [c.value] : []), z = j(() => x.value.map((V) => C.value.get(V)).filter((V) => !!V));
    let F = 0;
    ge([f, y, W], async () => {
      if (!f.value) return;
      const V = ++F;
      S.value = !0, $.value = !1;
      try {
        const M = await u.fetcher(y.value);
        if (V !== F) return;
        b.value = M, M.forEach((_) => C.value.set(_.id, _)), E.value = Math.max(0, M.findIndex((_) => !_.disabled));
      } catch {
        V === F && ($.value = !0);
      } finally {
        V === F && (S.value = !1);
      }
    });
    function G(V) {
      if (!V.disabled)
        if (C.value.set(V.id, V), u.multiple) {
          const M = x.value.includes(V.id) ? x.value.filter((_) => _ !== V.id) : [...x.value, V.id];
          c.value = M, r("change", M, M.map((_) => C.value.get(_)).filter(Boolean)), g.value = "";
        } else
          c.value = V.id, r("change", V.id, V), g.value = "", f.value = !1;
    }
    function J(V) {
      if (u.multiple) {
        const M = x.value.filter((_) => _ !== V);
        c.value = M, r("change", M);
      } else
        c.value = null, r("change", null);
    }
    function ae() {
      const V = g.value.trim();
      if (!V) return;
      const M = { id: `new-${Date.now()}`, label: V, hint: d("Just created", "اتعمل دلوقتي"), avatar: !0 };
      r("create", V), G(M);
    }
    function X(V) {
      const M = () => Ae(() => {
        var L;
        return (L = document.getElementById(k(E.value))) == null ? void 0 : L.scrollIntoView({ block: "nearest" });
      }), _ = (L) => {
        if (!b.value.length) return;
        let Y = E.value;
        for (let re = 0; re < b.value.length && (Y = (Y + L + b.value.length) % b.value.length, !!b.value[Y].disabled); re++)
          ;
        E.value = Y, M();
      };
      if (V.key === "ArrowDown")
        V.preventDefault(), f.value ? _(1) : f.value = !0;
      else if (V.key === "ArrowUp")
        V.preventDefault(), f.value ? _(-1) : f.value = !0;
      else if (V.key === "Home" && f.value)
        V.preventDefault(), E.value = Math.max(0, b.value.findIndex((L) => !L.disabled)), M();
      else if (V.key === "End" && f.value) {
        V.preventDefault();
        const L = [...b.value].reverse().findIndex((Y) => !Y.disabled);
        L >= 0 && (E.value = b.value.length - 1 - L), M();
      } else V.key === "Enter" ? (V.preventDefault(), f.value && b.value[E.value] && !b.value[E.value].disabled ? G(b.value[E.value]) : u.allowCreate && g.value.trim() && ae()) : V.key === "Escape" && f.value ? (V.preventDefault(), V.stopPropagation(), f.value = !1) : V.key === "Tab" ? f.value = !1 : V.key === "Backspace" && !g.value && x.value.length && J(x.value[x.value.length - 1]);
    }
    const B = (V) => {
      const M = y.value.trim();
      if (!M) return [{ text: V, mark: !1 }];
      const _ = V.toLowerCase().indexOf(M.toLowerCase());
      return _ < 0 ? [{ text: V, mark: !1 }] : [
        { text: V.slice(0, _), mark: !1 },
        { text: V.slice(_, _ + M.length), mark: !0 },
        { text: V.slice(_ + M.length), mark: !1 }
      ];
    };
    return (V, M) => (l(), q(ne, {
      lang: e(n),
      dir: t.dir
    }, {
      default: w(() => [
        (l(), q(pe(t.label ? xe : "div"), {
          label: t.label,
          error: t.error,
          hint: t.hint,
          required: t.required,
          "html-for": e(h)
        }, {
          default: w(() => [
            a("div", {
              ref_key: "wrap",
              ref: A,
              class: "relative min-w-0"
            }, [
              a("div", {
                class: "gui-input flex min-w-0 flex-wrap items-center gap-1.5",
                style: P({
                  paddingBlock: ".25rem",
                  paddingInline: ".9rem",
                  minHeight: "2.875rem",
                  cursor: t.disabled ? "not-allowed" : "text",
                  borderColor: f.value ? "var(--gui-brand)" : t.error ? "var(--gui-danger)" : void 0,
                  boxShadow: f.value ? "0 0 0 3px color-mix(in srgb,var(--gui-brand) 28%,transparent)" : void 0,
                  opacity: t.disabled ? 0.55 : 1
                }),
                onClick: M[3] || (M[3] = (_) => !t.disabled && (f.value = !0))
              }, [
                p(e(We), {
                  size: 16,
                  "aria-hidden": "true",
                  style: { color: "var(--gui-faint)", flex: "none" }
                }),
                (l(!0), o(O, null, N(z.value, (_) => (l(), o("span", {
                  key: _.id,
                  class: "inline-flex max-w-40 items-center gap-1.5 rounded-full py-0.5 ps-1 pe-0.5 text-[13px] font-bold",
                  style: { background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)" }
                }, [
                  _.avatar ? (l(), q(_e, {
                    key: 0,
                    name: _.label,
                    size: 20
                  }, null, 8, ["name"])) : D("", !0),
                  a("span", ar, s(_.label), 1),
                  a("button", {
                    type: "button",
                    class: "grid size-9 flex-none place-items-center rounded-full hover:opacity-70",
                    "aria-label": e(d)(`Remove ${_.label}`, `شيل ${_.label}`),
                    disabled: t.disabled,
                    onClick: (L) => J(_.id)
                  }, [
                    p(e($e), {
                      size: 12,
                      "aria-hidden": "true"
                    })
                  ], 8, lr)
                ]))), 128)),
                oe(a("input", {
                  id: e(h),
                  "onUpdate:modelValue": M[0] || (M[0] = (_) => g.value = _),
                  disabled: t.disabled,
                  autocomplete: "off",
                  role: "combobox",
                  "aria-haspopup": "listbox",
                  "aria-expanded": f.value,
                  "aria-controls": e(T),
                  "aria-activedescendant": f.value && b.value.length ? k(E.value) : void 0,
                  "aria-invalid": !!t.error,
                  placeholder: x.value.length && !t.multiple ? "" : x.value.length && t.multiple && !t.placeholder ? e(d)("Add…", "ضيف…") : t.placeholder ?? e(d)("Search customers…", "دوّر على عميل…"),
                  "aria-label": t.placeholder ?? e(d)("Search", "بحث"),
                  class: "min-h-10 min-w-10 flex-1 bg-transparent text-base outline-none placeholder:text-[var(--gui-faint)]",
                  onFocus: M[1] || (M[1] = (_) => f.value = !0),
                  onKeydown: X
                }, null, 40, nr), [
                  [fe, g.value]
                ]),
                x.value.length && !t.disabled ? (l(), o("button", {
                  key: 0,
                  type: "button",
                  "aria-label": e(d)("Clear selection", "امسح الاختيار"),
                  class: "gui-muted -my-1 grid size-10 flex-none place-items-center rounded-full hover:opacity-70",
                  onClick: M[2] || (M[2] = (_) => {
                    c.value = t.multiple ? [] : null, r("change", t.multiple ? [] : null);
                  })
                }, [
                  p(e($e), {
                    size: 15,
                    "aria-hidden": "true"
                  })
                ], 8, sr)) : (l(), q(e(tt), {
                  key: 1,
                  size: 16,
                  "aria-hidden": "true",
                  style: { color: "var(--gui-faint)", flex: "none" }
                }))
              ], 4),
              f.value && !t.disabled ? (l(), o("div", {
                key: 0,
                id: e(T),
                class: "gui-menu gui-scroll",
                role: "listbox",
                "aria-label": t.label,
                style: P({ insetInline: 0, maxHeight: "min(19rem,60dvh)", ...m.value ? { bottom: "calc(100% + .45rem)" } : { top: "calc(100% + .45rem)" } })
              }, [
                S.value ? (l(), o("div", {
                  key: 0,
                  class: "grid gap-1 p-1",
                  "aria-busy": "true",
                  "aria-label": e(d)("Searching…", "جاري البحث…")
                }, [
                  (l(), o(O, null, N(4, (_) => a("div", {
                    key: _,
                    class: "flex items-center gap-3 px-2 py-2",
                    style: P({ opacity: 1 - _ * 0.15 })
                  }, [...M[5] || (M[5] = [
                    a("div", {
                      class: "gui-skeleton",
                      style: { width: "32px", height: "32px", "border-radius": "50%" }
                    }, null, -1),
                    a("div", { class: "grid flex-1 gap-1.5" }, [
                      a("div", {
                        class: "gui-skeleton",
                        style: { height: "12px", width: "55%" }
                      }),
                      a("div", {
                        class: "gui-skeleton",
                        style: { height: "10px", width: "35%" }
                      })
                    ], -1)
                  ])], 4)), 64))
                ], 8, or)) : $.value ? (l(), o("div", rr, [
                  p(e(Pe), {
                    size: 22,
                    "aria-hidden": "true",
                    style: { color: "var(--gui-danger)" }
                  }),
                  a("p", ur, s(e(d)("Search failed", "البحث فشل")), 1),
                  a("p", dr, s(e(d)("The server didn't answer. Try again.", "السيرفر مردش. حاول تاني.")), 1),
                  p(Z, {
                    size: "sm",
                    variant: "ghost",
                    class: "mt-1",
                    onClick: M[4] || (M[4] = (_) => W.value++)
                  }, {
                    default: w(() => [
                      p(e(Ne), {
                        size: 14,
                        "aria-hidden": "true"
                      }),
                      R(s(e(d)("Retry", "حاول تاني")), 1)
                    ]),
                    _: 1
                  })
                ])) : (l(), o(O, { key: 2 }, [
                  (l(!0), o(O, null, N(b.value, (_, L) => (l(), o("button", {
                    id: k(L),
                    key: _.id,
                    type: "button",
                    role: "option",
                    tabindex: "-1",
                    "aria-selected": x.value.includes(_.id),
                    disabled: _.disabled,
                    class: "gui-menu-item",
                    "data-highlighted": L === E.value || void 0,
                    onMouseenter: (Y) => E.value = L,
                    onClick: (Y) => G(_)
                  }, [
                    _.avatar ? (l(), q(_e, {
                      key: 0,
                      name: _.label,
                      size: 32
                    }, null, 8, ["name"])) : D("", !0),
                    a("span", vr, [
                      a("span", gr, [
                        (l(!0), o(O, null, N(B(_.label), (Y, re) => (l(), o(O, { key: re }, [
                          Y.mark ? (l(), o("mark", mr, s(Y.text), 1)) : (l(), o(O, { key: 1 }, [
                            R(s(Y.text), 1)
                          ], 64))
                        ], 64))), 128))
                      ]),
                      _.hint ? (l(), o("span", fr, s(_.hint), 1)) : D("", !0)
                    ]),
                    x.value.includes(_.id) ? (l(), q(e(Le), {
                      key: 1,
                      size: 17,
                      "aria-hidden": "true",
                      style: { color: "var(--gui-brand)" }
                    })) : D("", !0)
                  ], 40, cr))), 128)),
                  b.value.length ? D("", !0) : (l(), o("p", pr, s(e(d)(`No matches for “${e(y)}”`, `مفيش نتائج لـ«${e(y)}»`)), 1)),
                  t.allowCreate && g.value.trim() ? (l(), o("button", {
                    key: 1,
                    type: "button",
                    class: "gui-menu-item",
                    onClick: ae
                  }, [
                    p(e(Ke), {
                      size: 16,
                      "aria-hidden": "true"
                    }),
                    R(" " + s(e(d)(`Create “${g.value.trim()}”`, `اعمل «${g.value.trim()}» جديد`)), 1)
                  ])) : D("", !0),
                  b.value.length ? (l(), o("p", hr, s(e(d)(`${b.value.length} results · ↑↓ to move · Enter to pick`, `${i(b.value.length, e(n))} نتيجة · ↑↓ للتنقل · Enter للاختيار`)), 1)) : D("", !0)
                ], 64))
              ], 12, ir)) : D("", !0)
            ], 512)
          ]),
          _: 1
        }, 8, ["label", "error", "hint", "required", "html-for"]))
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), yr = { class: "grid min-w-0 gap-2" }, xr = ["id", "disabled", "value", "aria-label", "aria-invalid"], kr = {
  class: "flex flex-wrap items-center gap-2",
  "aria-live": "polite"
}, $r = {
  key: 0,
  class: "flex items-center gap-2"
}, wr = {
  class: "h-1.5 w-24 overflow-hidden rounded-full",
  style: { background: "var(--gui-line)" },
  "aria-hidden": "true"
}, Cr = { class: "text-xs font-bold gui-muted" }, _r = {
  key: 1,
  class: "text-sm gui-muted",
  role: "status"
}, Sr = {
  dir: "ltr",
  class: "gui-num font-bold",
  style: { color: "var(--gui-ink)" }
}, Dr = {
  key: 2,
  class: "ms-auto flex gap-1.5"
}, zr = ["href"], Ar = ["href"], la = /* @__PURE__ */ Q({
  __name: "PhoneField",
  props: /* @__PURE__ */ ie({
    lang: {},
    locale: {},
    dir: {},
    label: {},
    error: {},
    hint: {},
    disabled: { type: Boolean },
    required: { type: Boolean },
    actions: { type: Boolean, default: !0 },
    id: {}
  }, {
    modelValue: { default: "01001234567" },
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ ie(["change"], ["update:modelValue"]),
  setup(t, { emit: v }) {
    const i = (m, k = "ar") => new Intl.NumberFormat(k === "ar" ? "ar-EG-u-nu-latn" : "en-US").format(m), u = t, c = ue(t, "modelValue"), r = v, { lang: n, tr: d } = se(u), f = U(!1), g = U(!1), { toasts: y, push: b, dismiss: C } = Ee(), S = u.id ?? Ce(), $ = j(() => Je(c.value ?? "")), E = j(() => ft($.value)), W = j(() => Qa($.value)), A = j(() => {
      if (u.error) return u.error;
      if (g.value && $.value.length > 0 && !E.value)
        return $.value.length < 11 ? d(
          `Missing ${11 - $.value.length} digit(s) — Egyptian mobiles are 11 digits`,
          `ناقص ${11 - $.value.length} رقم — الموبايل المصري 11 رقم`
        ) : d("Must start with 010, 011, 012 or 015", "لازم يبدأ بـ010 أو 011 أو 012 أو 015");
      if (g.value && u.required && !$.value)
        return d("Mobile number is required", "رقم الموبايل مطلوب");
    });
    ge($, (m) => r("change", m, Qe(m), ft(m)));
    function T(m) {
      c.value = Je(m.target.value);
    }
    async function h() {
      try {
        await navigator.clipboard.writeText(Qe($.value)), b({ title: d("Number copied", "اتنسخ الرقم") });
      } catch {
        b({ title: d("Copy failed — copy it manually", "النسخ فشل — انسخه يدويًا"), tone: "danger" });
      }
    }
    return (m, k) => (l(), q(ne, {
      lang: e(n),
      dir: t.dir
    }, {
      default: w(() => [
        (l(), q(pe(t.label ? xe : "div"), {
          label: t.label,
          error: A.value,
          hint: t.hint,
          required: t.required,
          "html-for": e(S)
        }, {
          default: w(() => [
            a("div", yr, [
              a("div", {
                class: "gui-input flex min-w-0 items-stretch gap-0 overflow-hidden p-0",
                dir: "ltr",
                style: P({
                  minHeight: "2.875rem",
                  padding: 0,
                  borderColor: A.value ? "var(--gui-danger)" : f.value ? "var(--gui-brand)" : E.value && g.value ? "var(--gui-success)" : void 0,
                  boxShadow: f.value ? "0 0 0 3px color-mix(in srgb,var(--gui-brand) 28%,transparent)" : void 0,
                  opacity: t.disabled ? 0.55 : 1
                })
              }, [
                k[2] || (k[2] = a("span", {
                  class: "flex flex-none items-center gap-1.5 self-stretch px-3 font-extrabold",
                  style: { background: "var(--gui-surface-2)", "border-inline-end": "1px solid var(--gui-line)" }
                }, [
                  a("span", {
                    "aria-hidden": "true",
                    class: "text-xs tracking-wide gui-muted"
                  }, "EG"),
                  a("span", { class: "gui-num text-sm" }, "+20")
                ], -1)),
                a("input", {
                  id: e(S),
                  type: "tel",
                  inputmode: "tel",
                  dir: "ltr",
                  autocomplete: "tel",
                  disabled: t.disabled,
                  value: e(Za)($.value),
                  placeholder: "0100 123 4567",
                  "aria-label": t.label ?? e(d)("Egyptian mobile number", "رقم موبايل مصري"),
                  "aria-invalid": !!A.value,
                  class: "gui-num min-w-0 flex-1 bg-transparent px-3 py-2.5 text-start text-base font-extrabold tracking-[.02em] outline-none placeholder:font-semibold placeholder:text-[var(--gui-faint)]",
                  onInput: T,
                  onFocus: k[0] || (k[0] = (x) => f.value = !0),
                  onBlur: k[1] || (k[1] = (x) => {
                    f.value = !1, g.value = !0;
                  })
                }, null, 40, xr),
                W.value && $.value.length >= 3 ? (l(), o("span", {
                  key: 0,
                  class: "gui-pop me-2 hidden flex-none items-center gap-1.5 self-center rounded-full px-2.5 py-1 text-xs font-extrabold min-[480px]:inline-flex",
                  style: P({ background: `color-mix(in srgb, ${W.value.color} 14%, transparent)`, color: W.value.color === "#ff7900" ? "#9a4a00" : W.value.color === "#719500" ? "#4a6300" : W.value.color })
                }, s(e(n) === "ar" ? W.value.ar : W.value.name), 5)) : D("", !0),
                E.value ? (l(), q(e(Ie), {
                  key: 1,
                  size: 20,
                  "aria-hidden": "true",
                  class: "me-3 flex-none self-center",
                  style: { color: "var(--gui-success)" }
                })) : D("", !0)
              ], 4),
              a("div", kr, [
                $.value.length > 0 && !E.value ? (l(), o("span", $r, [
                  a("span", wr, [
                    a("span", {
                      class: "block h-full rounded-full transition-all",
                      style: P({ width: `${$.value.length / 11 * 100}%`, background: "var(--gui-brand)" })
                    }, null, 4)
                  ]),
                  a("span", Cr, s(e(d)(`${11 - $.value.length} digits to go`, `باقي ${i(11 - $.value.length, e(n))} رقم`)), 1)
                ])) : D("", !0),
                E.value ? (l(), o("span", _r, [
                  R(s(e(d)("International:", "الدولي:")) + " ", 1),
                  a("code", Sr, s(e(Qe)($.value)), 1)
                ])) : D("", !0),
                t.actions && E.value && !t.disabled ? (l(), o("span", Dr, [
                  a("a", {
                    href: `https://wa.me/${e(Qe)($.value).replace("+", "")}`,
                    target: "_blank",
                    rel: "noreferrer",
                    class: "inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-extrabold transition-transform hover:-translate-y-px",
                    style: { background: "#25d366", color: "#07331a" }
                  }, [
                    p(e(Gt), {
                      size: 14,
                      "aria-hidden": "true"
                    }),
                    R(s(e(d)("WhatsApp", "واتساب")), 1)
                  ], 8, zr),
                  a("a", {
                    href: `tel:${e(Qe)($.value)}`,
                    class: "inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-extrabold",
                    style: { background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)" }
                  }, [
                    p(e(Lt), {
                      size: 14,
                      "aria-hidden": "true"
                    }),
                    R(s(e(d)("Call", "اتصال")), 1)
                  ], 8, Ar),
                  a("button", {
                    type: "button",
                    class: "inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-extrabold",
                    style: { border: "1.5px solid var(--gui-line)", color: "var(--gui-muted)" },
                    onClick: h
                  }, [
                    p(e(Kt), {
                      size: 14,
                      "aria-hidden": "true"
                    }),
                    R(s(e(d)("Copy", "نسخ")), 1)
                  ])
                ])) : D("", !0)
              ])
            ])
          ]),
          _: 1
        }, 8, ["label", "error", "hint", "required", "html-for"])),
        p(Te, {
          toasts: e(y),
          lang: e(n),
          onDismiss: e(C)
        }, null, 8, ["toasts", "lang", "onDismiss"])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Mr = { class: "grid min-w-0 gap-2" }, Er = ["disabled", "aria-label"], Tr = ["id", "disabled", "value", "placeholder", "aria-label", "aria-invalid"], Vr = {
  key: 0,
  class: "flex flex-none items-center px-2.5 text-sm font-extrabold gui-muted"
}, qr = ["disabled", "aria-label"], Ir = ["value"], Fr = ["disabled", "aria-label"], Rr = ["aria-label"], Pr = ["data-active", "aria-pressed", "onClick"], Br = { class: "gui-num" }, Ur = { class: "text-[11px] font-bold opacity-70" }, Or = {
  key: 1,
  class: "gui-pop text-sm leading-relaxed gui-muted",
  "aria-live": "polite"
}, jr = { style: { color: "var(--gui-ink)" } }, bt = /* @__PURE__ */ Q({
  __name: "MoneyField",
  props: /* @__PURE__ */ ie({
    lang: {},
    locale: {},
    dir: {},
    label: {},
    fixedCurrency: { type: Boolean },
    min: { default: 0 },
    max: {},
    step: { default: 50 },
    quickAmounts: { default: () => [500, 1e3, 2500, 5e3] },
    showWords: { type: Boolean, default: !0 },
    error: {},
    hint: {},
    disabled: { type: Boolean },
    required: { type: Boolean },
    placeholder: {},
    id: {}
  }, {
    modelValue: { default: 4850 },
    modelModifiers: {},
    currency: { default: "EGP" },
    currencyModifiers: {}
  }),
  emits: /* @__PURE__ */ ie(["change"], ["update:modelValue", "update:currency"]),
  setup(t, { emit: v }) {
    const i = (h, m = "ar") => new Intl.NumberFormat(m === "ar" ? "ar-EG-u-nu-latn" : "en-US").format(h), u = (h, m = "ar", k = "EGP", x = 0) => new Intl.NumberFormat(m === "ar" ? "ar-EG-u-nu-latn" : "en-US", {
      style: "currency",
      currency: k,
      minimumFractionDigits: x,
      maximumFractionDigits: x
    }).format(h), c = t, r = ue(t, "modelValue"), n = ue(t, "currency"), d = v, { lang: f, tr: g } = se(c), y = U(r.value == null ? "" : String(r.value)), b = U(!1), C = U(!1);
    ge([r, b], () => {
      b.value || (y.value = r.value == null ? "" : i(r.value, "en"));
    }), ge([r, n], () => d("change", r.value, n.value));
    const S = j(() => {
      if (!(!C.value && !c.error)) {
        if (c.error) return c.error;
        if (r.value == null) return c.required ? g("Amount is required", "المبلغ مطلوب") : void 0;
        if (c.min !== void 0 && r.value < c.min)
          return g(`Minimum is ${u(c.min, f.value, n.value)}`, `الحد الأدنى ${u(c.min, f.value, n.value)}`);
        if (c.max !== void 0 && r.value > c.max)
          return g(`Maximum is ${u(c.max, f.value, n.value)}`, `الحد الأقصى ${u(c.max, f.value, n.value)}`);
      }
    }), $ = c.id ?? Ce(), E = j(() => {
      var h;
      return ((h = vt.find((m) => m.code === n.value)) == null ? void 0 : h.symbol) ?? n.value;
    });
    function W(h) {
      y.value = h, r.value = tl(h);
    }
    function A(h) {
      r.value = Math.max(c.min ?? -1 / 0, Math.min(c.max ?? 1 / 0, (r.value ?? 0) + h)), C.value = !0;
    }
    function T(h) {
      b.value = !0, y.value = r.value == null ? "" : String(r.value), h.target.select();
    }
    return (h, m) => (l(), q(ne, {
      lang: e(f),
      dir: t.dir
    }, {
      default: w(() => [
        (l(), q(pe(t.label ? xe : "div"), {
          label: t.label,
          error: S.value,
          hint: t.hint,
          required: t.required,
          "html-for": e($)
        }, {
          default: w(() => {
            var k;
            return [
              a("div", Mr, [
                a("div", {
                  class: "gui-input flex min-w-0 items-stretch gap-0 overflow-hidden p-0",
                  dir: "ltr",
                  style: P({
                    minHeight: "2.875rem",
                    padding: 0,
                    borderColor: S.value ? "var(--gui-danger)" : b.value ? "var(--gui-brand)" : void 0,
                    boxShadow: b.value ? "0 0 0 3px color-mix(in srgb,var(--gui-brand) 28%,transparent)" : void 0,
                    opacity: t.disabled ? 0.55 : 1
                  })
                }, [
                  a("button", {
                    type: "button",
                    disabled: t.disabled || r.value != null && t.min !== void 0 && r.value <= t.min,
                    "aria-label": e(g)(`Decrease by ${t.step}`, `قلّل ${i(t.step, e(f))}`),
                    class: "grid w-10 flex-none place-items-center self-stretch transition-colors hover:bg-[var(--gui-surface-2)] disabled:opacity-40",
                    style: { "border-inline-end": "1px solid var(--gui-line)", background: "var(--gui-surface-2)", color: "var(--gui-muted)" },
                    onClick: m[0] || (m[0] = (x) => A(-t.step))
                  }, [
                    p(e(Fa), {
                      size: 16,
                      "aria-hidden": "true"
                    })
                  ], 8, Er),
                  a("input", {
                    id: e($),
                    inputmode: "decimal",
                    dir: "ltr",
                    disabled: t.disabled,
                    value: y.value,
                    placeholder: t.placeholder ?? "0",
                    "aria-label": t.label ?? e(g)("Amount", "المبلغ"),
                    "aria-invalid": !!S.value,
                    class: "gui-num min-w-0 flex-1 bg-transparent px-3 py-2.5 text-end text-[17px] font-extrabold outline-none placeholder:font-semibold placeholder:text-[var(--gui-faint)]",
                    onInput: m[1] || (m[1] = (x) => W(x.target.value)),
                    onFocus: T,
                    onBlur: m[2] || (m[2] = (x) => {
                      b.value = !1, C.value = !0;
                    }),
                    onKeydown: [
                      m[3] || (m[3] = be(ye((x) => A(t.step * (x.shiftKey ? 10 : 1)), ["prevent"]), ["up"])),
                      m[4] || (m[4] = be(ye((x) => A(-t.step * (x.shiftKey ? 10 : 1)), ["prevent"]), ["down"]))
                    ]
                  }, null, 40, Tr),
                  t.fixedCurrency ? (l(), o("span", Vr, s(E.value), 1)) : oe((l(), o("select", {
                    key: 1,
                    "onUpdate:modelValue": m[5] || (m[5] = (x) => n.value = x),
                    disabled: t.disabled,
                    "aria-label": e(g)("Currency", "العملة"),
                    class: "w-24 flex-none cursor-pointer truncate bg-transparent py-2.5 pe-1 ps-2 text-sm font-extrabold outline-none",
                    style: { color: "var(--gui-brand-strong)", "border-inline-start": "1px solid var(--gui-line)" }
                  }, [
                    (l(!0), o(O, null, N(e(vt), (x) => (l(), o("option", {
                      key: x.code,
                      value: x.code
                    }, s(x.symbol) + " " + s(x.code), 9, Ir))), 128))
                  ], 8, qr)), [
                    [et, n.value]
                  ]),
                  a("button", {
                    type: "button",
                    disabled: t.disabled || r.value != null && t.max !== void 0 && r.value >= t.max,
                    "aria-label": e(g)(`Increase by ${t.step}`, `زوّد ${i(t.step, e(f))}`),
                    class: "grid w-10 flex-none place-items-center self-stretch transition-colors hover:bg-[var(--gui-surface-2)] disabled:opacity-40",
                    style: { "border-inline-start": "1px solid var(--gui-line)", background: "var(--gui-surface-2)", color: "var(--gui-muted)" },
                    onClick: m[6] || (m[6] = (x) => A(t.step))
                  }, [
                    p(e(Ke), {
                      size: 16,
                      "aria-hidden": "true"
                    })
                  ], 8, Fr)
                ], 4),
                t.quickAmounts.length > 0 && !t.disabled ? (l(), o("div", {
                  key: 0,
                  class: "flex flex-wrap gap-1.5",
                  role: "group",
                  "aria-label": e(g)("Quick amounts", "مبالغ سريعة")
                }, [
                  (l(!0), o(O, null, N(t.quickAmounts, (x) => (l(), o("button", {
                    key: x,
                    type: "button",
                    class: "gui-chip flex-1 justify-center px-2",
                    "data-active": r.value === x,
                    "aria-pressed": r.value === x,
                    onClick: (z) => {
                      r.value = x, C.value = !0;
                    }
                  }, [
                    a("span", Br, s(i(x, e(f))), 1),
                    a("span", Ur, s(e(f) === "ar" ? E.value : n.value), 1)
                  ], 8, Pr))), 128)),
                  r.value != null && r.value > 0 ? (l(), o("button", {
                    key: 0,
                    type: "button",
                    class: "gui-chip",
                    onClick: m[7] || (m[7] = (x) => r.value = Math.round(r.value * 1.14 * 100) / 100)
                  }, s(e(g)("+14% VAT", "⁦+14٪⁩ ضريبة")), 1)) : D("", !0)
                ], 8, Rr)) : D("", !0),
                t.showWords && r.value != null && r.value > 0 && !S.value ? (l(), o("p", Or, [
                  e(f) === "ar" ? (l(), o(O, { key: 0 }, [
                    m[8] || (m[8] = R("فقط ", -1)),
                    a("strong", jr, s(e(el)(r.value)), 1),
                    R(" " + s(E.value) + " لا غير", 1)
                  ], 64)) : (l(), o(O, { key: 1 }, [
                    R(s(u(r.value, e(f), n.value, 2)) + " — " + s((k = e(vt).find((x) => x.code === n.value)) == null ? void 0 : k.en), 1)
                  ], 64))
                ])) : D("", !0)
              ])
            ];
          }),
          _: 1
        }, 8, ["label", "error", "hint", "required", "html-for"]))
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Lr = ["role", "aria-live"], Gr = { class: "flex items-center gap-2.5" }, Nr = ["aria-expanded", "aria-label"], Kr = ["aria-label"], Wr = ["aria-hidden", "inert"], Hr = { class: "overflow-hidden" }, Yr = { class: "grid gap-3.5 pt-3.5" }, Jr = {
  class: "grid gap-1",
  style: { "list-style": "none", margin: "0", padding: "0" }
}, Xr = ["onClick"], Qr = { class: "font-extrabold" }, Zr = { class: "min-w-0 flex-1" }, eu = {
  key: 1,
  class: "flex min-h-11 items-center gap-2 rounded-[.65rem] bg-[color-mix(in_srgb,var(--gui-surface)_55%,transparent)] px-3 py-2 text-sm leading-relaxed"
}, tu = { class: "font-extrabold" }, au = { class: "min-w-0 flex-1" }, lu = {
  key: 0,
  class: "text-[13px] gui-muted"
}, yt = [
  { fieldId: "gui-demo-name", label: "اسم العميل", message: "الاسم مطلوب", section: "بيانات العميل" },
  { fieldId: "gui-demo-phone", label: "رقم الموبايل", message: "الرقم ناقص رقمين — الموبايل المصري 11 رقم", section: "بيانات العميل" },
  { fieldId: "gui-demo-amount", label: "المبلغ", message: "المبلغ أكبر من حد الائتمان المتاح (5,000 ج.م)", section: "الدفع" },
  { fieldId: "gui-demo-date", label: "تاريخ التوصيل", message: "التاريخ في الماضي — اختر بكرة أو بعده", section: "التوصيل" }
], rt = /* @__PURE__ */ Q({
  __name: "ErrorSummary",
  props: {
    lang: {},
    locale: {},
    dir: {},
    errors: { default: () => yt },
    title: {},
    variant: { default: "error" },
    dismissible: { type: Boolean, default: !0 },
    autoFocus: { type: Boolean }
  },
  emits: ["dismiss", "jump"],
  setup(t, { emit: v }) {
    const i = (A, T = "ar") => new Intl.NumberFormat(T === "ar" ? "ar-EG-u-nu-latn" : "en-US").format(A), u = t, c = v, { lang: r, tr: n } = se(u), d = U(!1), f = U(!1), g = U(0), y = U(null);
    ge(() => u.errors, (A) => {
      A.length && (d.value = !1, g.value++);
    }), ge([() => u.autoFocus, () => u.errors.length], async () => {
      var A;
      u.autoFocus && u.errors.length && (await Ae(), (A = y.value) == null || A.focus());
    }, { immediate: !0 });
    const b = j(() => u.variant === "error"), C = j(() => b.value ? "var(--gui-danger)" : "var(--gui-success)"), S = j(() => b.value ? "var(--gui-danger-soft)" : "var(--gui-success-soft)"), $ = j(() => u.title ?? (b.value ? n(
      `${u.errors.length} thing${u.errors.length === 1 ? "" : "s"} to fix before saving`,
      `${i(u.errors.length, r.value)} ${u.errors.length === 1 ? "حاجة محتاجة تتصلح" : "حاجات محتاجة تتصلح"} قبل الحفظ`
    ) : n("All good — ready to save", "كله تمام — جاهز للحفظ"))), E = j(() => [...new Set(u.errors.map((A) => A.section ?? ""))]);
    function W(A) {
      var m;
      c("jump", A);
      const T = document.getElementById(A.fieldId), h = T && !/^(INPUT|SELECT|TEXTAREA|BUTTON|A)$/.test(T.tagName) ? T.querySelector("input,select,textarea,button,[tabindex]") ?? T : T;
      if (h) {
        const k = (m = window.matchMedia) == null ? void 0 : m.call(window, "(prefers-reduced-motion: reduce)").matches;
        h.scrollIntoView({ behavior: k ? "auto" : "smooth", block: "center" }), setTimeout(() => h.focus({ preventScroll: !0 }), k ? 0 : 350), !k && h.animate && h.animate(
          [
            { boxShadow: "0 0 0 0 transparent" },
            { boxShadow: `0 0 0 4px color-mix(in srgb, ${C.value} 45%, transparent)` },
            { boxShadow: "0 0 0 0 transparent" }
          ],
          { duration: 1100, iterations: 2 }
        );
      }
    }
    return (A, T) => !d.value && t.errors.length ? (l(), q(ne, {
      key: 0,
      lang: e(r),
      dir: t.dir
    }, {
      default: w(() => [
        (l(), o("div", {
          key: g.value,
          ref_key: "rootEl",
          ref: y,
          tabindex: "-1",
          role: b.value ? "alert" : "status",
          "aria-live": b.value ? "assertive" : "polite",
          class: le(["rounded-[var(--gui-radius)] p-4 outline-none sm:p-5", b.value && "gui-shake"]),
          style: P({ background: S.value, border: `1.5px solid color-mix(in srgb, ${C.value} 35%, transparent)` })
        }, [
          a("div", Gr, [
            a("span", {
              class: "gui-pop grid size-9 flex-none place-items-center rounded-full text-white",
              style: P({ background: C.value })
            }, [
              b.value ? (l(), q(e(Ra), {
                key: 0,
                size: 18,
                "aria-hidden": "true"
              })) : (l(), q(e(Ie), {
                key: 1,
                size: 18,
                "aria-hidden": "true"
              }))
            ], 4),
            a("h3", {
              class: "min-w-0 flex-1 text-[15px] font-extrabold leading-snug",
              style: P({ color: C.value })
            }, s($.value), 5),
            a("button", {
              type: "button",
              "aria-expanded": !f.value,
              "aria-label": f.value ? e(n)("Show details", "اعرض التفاصيل") : e(n)("Hide details", "اخفي التفاصيل"),
              class: "-my-1 grid size-10 flex-none place-items-center rounded-full transition-transform hover:bg-[color-mix(in_srgb,var(--gui-surface)_60%,transparent)]",
              style: P({ color: C.value }),
              onClick: T[0] || (T[0] = (h) => f.value = !f.value)
            }, [
              p(e(tt), {
                size: 17,
                "aria-hidden": "true",
                style: P({ transition: "transform .2s", transform: f.value ? void 0 : "rotate(180deg)" })
              }, null, 8, ["style"])
            ], 12, Nr),
            t.dismissible ? (l(), o("button", {
              key: 0,
              type: "button",
              "aria-label": e(n)("Dismiss", "إغلاق"),
              class: "-my-1 grid size-10 flex-none place-items-center rounded-full hover:bg-[color-mix(in_srgb,var(--gui-surface)_60%,transparent)]",
              style: P({ color: C.value }),
              onClick: T[1] || (T[1] = (h) => {
                d.value = !0, c("dismiss");
              })
            }, [
              p(e($e), {
                size: 17,
                "aria-hidden": "true"
              })
            ], 12, Kr)) : D("", !0)
          ]),
          a("div", {
            class: "grid transition-all duration-300",
            "aria-hidden": f.value || void 0,
            inert: f.value || void 0,
            style: P({ gridTemplateRows: f.value ? "0fr" : "1fr", opacity: f.value ? 0 : 1 })
          }, [
            a("div", Hr, [
              a("div", Yr, [
                (l(!0), o(O, null, N(E.value, (h) => (l(), o("div", {
                  key: h || "all"
                }, [
                  h && E.value.length > 1 ? (l(), o("p", {
                    key: 0,
                    class: "gui-eyebrow mb-1.5",
                    style: P({ color: C.value })
                  }, s(h), 5)) : D("", !0),
                  a("ul", Jr, [
                    (l(!0), o(O, null, N(t.errors.filter((m) => (m.section ?? "") === h), (m) => (l(), o("li", {
                      key: m.fieldId + m.message
                    }, [
                      m.fieldId ? (l(), o("button", {
                        key: 0,
                        type: "button",
                        class: "group flex min-h-11 w-full items-center gap-2 rounded-[.65rem] bg-[color-mix(in_srgb,var(--gui-surface)_55%,transparent)] px-3 py-2 text-start text-sm leading-relaxed transition-colors hover:bg-[color-mix(in_srgb,var(--gui-surface)_88%,transparent)]",
                        onClick: (k) => W(m)
                      }, [
                        a("span", Qr, s(m.label) + ":", 1),
                        a("span", Zr, s(m.message), 1),
                        a("span", {
                          class: "grid size-7 flex-none place-items-center rounded-full transition-transform group-hover:-translate-y-px",
                          style: P({ background: `color-mix(in srgb, ${C.value} 14%, transparent)`, color: C.value })
                        }, [
                          p(e(Pa), {
                            size: 14,
                            "aria-hidden": "true",
                            class: "rtl:-scale-x-100"
                          })
                        ], 4)
                      ], 8, Xr)) : (l(), o("p", eu, [
                        a("span", tu, s(m.label) + ":", 1),
                        a("span", au, s(m.message), 1)
                      ]))
                    ]))), 128))
                  ])
                ]))), 128)),
                b.value ? (l(), o("p", lu, s(e(n)("Click any item to jump straight to the field.", "اضغط على أي بند عشان تروح للحقل على طول.")), 1)) : D("", !0)
              ])
            ])
          ], 12, Wr)
        ], 14, Lr))
      ]),
      _: 1
    }, 8, ["lang", "dir"])) : D("", !0);
  }
}), nu = {
  class: "gui-pop grid size-16 place-items-center rounded-full",
  style: { background: "var(--gui-success-soft)", color: "var(--gui-success)" }
}, su = { class: "text-lg font-extrabold" }, iu = { class: "max-w-sm text-sm gui-muted" }, ou = { class: "flex flex-wrap justify-center gap-2" }, ru = { class: "mb-6 flex flex-wrap items-start gap-3" }, uu = { class: "flex-1" }, du = { class: "text-lg font-extrabold" }, cu = { class: "text-[13px] gui-muted" }, vu = {
  key: 0,
  class: "gui-tag"
}, gu = {
  key: 0,
  class: "mb-6"
}, mu = { class: "flex items-center gap-2" }, fu = ["onClick", "aria-current"], pu = { class: "hidden sm:inline" }, hu = {
  key: 1,
  role: "alert",
  class: "mb-5 rounded-[.85rem] px-4 py-3 text-sm font-bold",
  style: { background: "var(--gui-danger-soft)", color: "var(--gui-danger)" }
}, bu = {
  key: 0,
  class: "grid gap-4"
}, yu = {
  key: 0,
  class: "gui-eyebrow"
}, xu = { class: "min-w-0" }, ku = { class: "min-w-0" }, $u = {
  key: 0,
  class: "gui-eyebrow"
}, wu = ["aria-invalid"], Cu = { value: "" }, _u = ["value"], Su = ["aria-invalid", "placeholder"], Du = {
  key: 0,
  class: "gui-eyebrow"
}, zu = { class: "min-w-0" }, Au = { value: "cash" }, Mu = { value: "card" }, Eu = { value: "transfer" }, Tu = { value: "wallet" }, Vu = { class: "min-w-0" }, qu = ["placeholder"], Iu = { class: "grid gap-3 sm:grid-cols-2" }, Fu = { class: "gui-inset px-4 py-2" }, Ru = { class: "gui-inset px-4 py-2" }, Pu = { class: "gui-inset grid gap-2.5 p-5" }, Bu = { class: "font-extrabold" }, Uu = { class: "gui-muted" }, Ou = { class: "gui-num font-bold" }, ju = {
  class: "flex justify-between border-t pt-2 font-extrabold",
  style: { "border-color": "var(--gui-line)" }
}, Lu = { class: "gui-num" }, Gu = { class: "text-[13px] leading-relaxed gui-muted" }, Nu = {
  class: "flex flex-wrap items-center gap-2 border-t pt-4",
  style: { "border-color": "var(--gui-line)" }
}, Ku = { class: "ms-auto flex flex-wrap items-center gap-2" }, Wu = {
  key: 0,
  class: "text-sm font-bold",
  style: { color: "var(--gui-danger)" },
  "aria-live": "polite"
}, Et = {
  customerId: null,
  phone: "",
  city: "",
  address: "",
  amount: null,
  payment: "cash",
  deposit: null,
  notes: "",
  notifyWhatsApp: !0,
  giftWrap: !1
}, Hu = /* @__PURE__ */ Q({
  __name: "ResourceForm",
  props: {
    lang: {},
    locale: {},
    dir: {},
    variant: { default: "two-column" },
    title: {},
    initialValues: {},
    onSubmit: {}
  },
  emits: ["submit", "cancel"],
  setup(t, { emit: v }) {
    const i = (X, B = "ar") => new Intl.NumberFormat(B === "ar" ? "ar-EG-u-nu-latn" : "en-US").format(X), u = (X, B = "ar", V = "EGP", M = 0) => new Intl.NumberFormat(B === "ar" ? "ar-EG-u-nu-latn" : "en-US", {
      style: "currency",
      currency: V,
      minimumFractionDigits: M,
      maximumFractionDigits: M
    }).format(X), c = t, r = v, { lang: n, tr: d } = se(c), f = ["القاهرة", "الجيزة", "الإسكندرية", "المنصورة", "طنطا", "أسيوط", "الزقازيق", "بنها"], g = U({ ...Et, ...c.initialValues }), y = U([]), b = U(0), C = U(!1), S = U(null), $ = U(0), E = U(!1), { toasts: W, push: A, dismiss: T } = Ee(), h = j(() => (g.value.amount ?? 0) + (g.value.giftWrap ? 50 : 0) - (g.value.deposit ?? 0)), m = j(() => [
      { en: "Customer", ar: "بيانات العميل" },
      { en: "Delivery", ar: "التوصيل" },
      { en: "Payment", ar: "الدفع" }
    ]);
    function k() {
      const X = [], B = (M, _, L, Y) => X.push({ fieldId: M, label: _, message: L, section: Y }), V = g.value;
      return V.customerId || B(
        "gui-form-customer",
        d("Customer", "العميل"),
        d("Pick a customer or create one", "اختر عميل أو اعمل واحد جديد"),
        d("Customer", "بيانات العميل")
      ), ft(V.phone) || B(
        "gui-form-phone",
        d("Mobile", "رقم الموبايل"),
        d("Enter a valid Egyptian mobile (11 digits)", "ادخل رقم موبايل مصري صحيح (11 رقم)"),
        d("Customer", "بيانات العميل")
      ), V.city || B(
        "gui-form-city",
        d("City", "المدينة"),
        d("City is required for shipping fees", "المدينة مطلوبة لحساب الشحن"),
        d("Delivery", "التوصيل")
      ), V.address.trim().length < 8 && B(
        "gui-form-address",
        d("Address", "العنوان"),
        d("Write the full address (street, building, flat)", "اكتب العنوان كامل (شارع، عمارة، شقة)"),
        d("Delivery", "التوصيل")
      ), (!V.amount || V.amount <= 0) && B(
        "gui-form-amount",
        d("Order total", "إجمالي الطلب"),
        d("Total must be more than zero", "الإجمالي لازم يكون أكبر من صفر"),
        d("Payment", "الدفع")
      ), V.deposit != null && V.amount != null && V.deposit > V.amount && B(
        "gui-form-deposit",
        d("Deposit", "العربون"),
        d("Deposit can't exceed the total", "العربون مينفعش يزيد عن الإجمالي"),
        d("Payment", "الدفع")
      ), X;
    }
    async function x() {
      var B;
      const X = k();
      if (y.value = X, $.value++, X.length) {
        const V = X[0].section;
        b.value = V === d("Customer", "بيانات العميل") ? 0 : V === d("Delivery", "التوصيل") ? 1 : 2;
        return;
      }
      C.value = !0, S.value = null;
      try {
        await ((B = c.onSubmit) == null ? void 0 : B.call(c, g.value)), r("submit", g.value), E.value = !0, A({
          title: d("Order ORD-1043 created", "اتعمل طلب ORD-1043"),
          hint: g.value.notifyWhatsApp ? d("Confirmation sent on WhatsApp.", "اتأكيد اتبعت على واتساب.") : void 0
        });
      } catch {
        S.value = d(
          "Saving failed — your entries are still here. Check the connection and try again.",
          "الحفظ فشل — بياناتك لسه موجودة. اتأكد من الاتصال وحاول تاني."
        );
      } finally {
        C.value = !1;
      }
    }
    ge(g, () => {
      if (!y.value.length) return;
      const X = new Set(k().map((B) => B.fieldId));
      y.value = y.value.filter((B) => X.has(B.fieldId));
    }, { deep: !0 });
    function z() {
      g.value = { ...Et }, y.value = [], b.value = 0, E.value = !1;
    }
    const F = (X) => c.variant !== "steps" || b.value === X, G = (X) => {
      var B;
      return (B = y.value.find((V) => V.fieldId === X)) == null ? void 0 : B.message;
    }, J = [
      ["gui-form-customer", "gui-form-phone"],
      ["gui-form-city", "gui-form-address"],
      ["gui-form-amount", "gui-form-deposit"]
    ];
    function ae(X) {
      if (X <= b.value) {
        b.value = X;
        return;
      }
      const B = k().filter((V) => J[b.value].includes(V.fieldId));
      y.value = B, B.length || (b.value = X);
    }
    return (X, B) => (l(), q(ne, {
      lang: e(n),
      dir: t.dir
    }, {
      default: w(() => [
        E.value ? (l(), q(Me, {
          key: 0,
          class: "grid place-items-center gap-3 p-10 text-center"
        }, {
          default: w(() => [
            a("span", nu, [
              p(e(Ie), {
                size: 30,
                "aria-hidden": "true"
              })
            ]),
            a("h3", su, s(e(d)("Order ORD-1043 is in", "طلب ORD-1043 اتسجل")), 1),
            a("p", iu, s(e(d)(
              "The warehouse sees it now. WhatsApp confirmation is on its way.",
              "المخزن شايفه دلوقتي، وتأكيد الواتساب في الطريق للعميل."
            )), 1),
            a("div", ou, [
              p(Z, {
                variant: "ghost",
                onClick: z
              }, {
                default: w(() => [
                  p(e(Ne), {
                    size: 15,
                    "aria-hidden": "true"
                  }),
                  R(s(e(d)("New order", "طلب جديد")), 1)
                ]),
                _: 1
              }),
              p(Z, {
                onClick: B[0] || (B[0] = (V) => E.value = !1)
              }, {
                default: w(() => [
                  R(s(e(d)("View order", "شوف الطلب")), 1)
                ]),
                _: 1
              })
            ])
          ]),
          _: 1
        })) : (l(), q(Me, {
          key: 1,
          class: "p-5 sm:p-6"
        }, {
          default: w(() => [
            a("div", ru, [
              a("div", uu, [
                a("h3", du, s(t.title ?? e(d)("New order", "طلب جديد")), 1),
                a("p", cu, s(e(d)("Fields marked * are required.", "الحقول اللي عليها * مطلوبة.")), 1)
              ]),
              t.variant === "steps" ? (l(), o("span", vu, s(e(d)(`Step ${b.value + 1} of 3`, `خطوة ${i(b.value + 1, e(n))} من ${i(3, e(n))}`)), 1)) : D("", !0)
            ]),
            t.variant === "steps" ? (l(), o("div", gu, [
              a("div", mu, [
                (l(!0), o(O, null, N(m.value, (V, M) => (l(), o(O, {
                  key: V.en
                }, [
                  a("button", {
                    type: "button",
                    class: "flex min-h-11 items-center gap-2 text-sm font-extrabold",
                    style: P({ color: b.value === M ? "var(--gui-brand-strong)" : "var(--gui-muted)" }),
                    onClick: (_) => ae(M),
                    "aria-current": b.value === M ? "step" : void 0
                  }, [
                    a("span", {
                      class: "grid size-7 place-items-center rounded-full text-xs",
                      style: P(b.value > M ? { background: "var(--gui-success)", color: "#fff" } : b.value === M ? { background: "var(--gui-brand)", color: "var(--gui-brand-ink)" } : { background: "var(--gui-surface-2)", color: "var(--gui-muted)" })
                    }, s(M + 1), 5),
                    a("span", pu, s(e(d)(V.en, V.ar)), 1)
                  ], 12, fu),
                  M < 2 ? (l(), o("span", {
                    key: 0,
                    class: "h-0.5 flex-1 rounded-full",
                    "aria-hidden": "true",
                    style: P({ background: b.value > M ? "var(--gui-success)" : "var(--gui-line)" })
                  }, null, 4)) : D("", !0)
                ], 64))), 128))
              ])
            ])) : D("", !0),
            S.value ? (l(), o("p", hu, s(S.value), 1)) : D("", !0),
            y.value.length ? (l(), q(rt, {
              key: $.value,
              lang: e(n),
              errors: y.value,
              "auto-focus": "",
              class: "mb-5"
            }, null, 8, ["lang", "errors"])) : D("", !0),
            a("form", {
              class: "grid gap-6",
              novalidate: "",
              onSubmit: ye(x, ["prevent"])
            }, [
              F(0) ? (l(), o("section", bu, [
                t.variant !== "steps" ? (l(), o("h4", yu, s(e(d)("Customer", "بيانات العميل")), 1)) : D("", !0),
                a("div", {
                  class: le(["grid gap-4", t.variant === "two-column" && "sm:grid-cols-2"])
                }, [
                  a("div", xu, [
                    p(aa, {
                      id: "gui-form-customer",
                      modelValue: g.value.customerId,
                      "onUpdate:modelValue": B[1] || (B[1] = (V) => g.value.customerId = V),
                      lang: e(n),
                      "allow-create": "",
                      required: "",
                      error: G("gui-form-customer"),
                      label: e(d)("Customer", "العميل"),
                      hint: e(d)("Search by name or phone — or type a new name to create.", "دوّر بالاسم أو الموبايل — أو اكتب اسم جديد عشان تعمله.")
                    }, null, 8, ["modelValue", "lang", "error", "label", "hint"])
                  ]),
                  a("div", ku, [
                    p(la, {
                      id: "gui-form-phone",
                      modelValue: g.value.phone,
                      "onUpdate:modelValue": B[2] || (B[2] = (V) => g.value.phone = V),
                      lang: e(n),
                      required: "",
                      error: G("gui-form-phone"),
                      label: e(d)("Mobile (WhatsApp)", "رقم الموبايل (واتساب)"),
                      actions: !1
                    }, null, 8, ["modelValue", "lang", "error", "label"])
                  ])
                ], 2)
              ])) : D("", !0),
              F(1) ? (l(), o("section", {
                key: 1,
                class: le(["grid gap-4", t.variant !== "steps" && "border-t pt-5"]),
                style: { "border-color": "var(--gui-line)" }
              }, [
                t.variant !== "steps" ? (l(), o("h4", $u, s(e(d)("Delivery", "التوصيل")), 1)) : D("", !0),
                a("div", {
                  class: le(["grid gap-4", t.variant === "two-column" && "sm:grid-cols-2"])
                }, [
                  p(xe, {
                    label: e(d)("City", "المدينة"),
                    required: "",
                    "html-for": "gui-form-city",
                    error: G("gui-form-city")
                  }, {
                    default: w(() => [
                      oe(a("select", {
                        id: "gui-form-city",
                        "onUpdate:modelValue": B[3] || (B[3] = (V) => g.value.city = V),
                        class: "gui-input",
                        "aria-invalid": !!G("gui-form-city")
                      }, [
                        a("option", Cu, s(e(d)("Choose a city…", "اختر المدينة…")), 1),
                        (l(), o(O, null, N(f, (V) => a("option", {
                          key: V,
                          value: V
                        }, s(V), 9, _u)), 64))
                      ], 8, wu), [
                        [et, g.value.city]
                      ])
                    ]),
                    _: 1
                  }, 8, ["label", "error"]),
                  p(xe, {
                    label: e(d)("Full address", "العنوان بالتفصيل"),
                    required: "",
                    "html-for": "gui-form-address",
                    error: G("gui-form-address")
                  }, {
                    default: w(() => [
                      oe(a("input", {
                        id: "gui-form-address",
                        "onUpdate:modelValue": B[4] || (B[4] = (V) => g.value.address = V),
                        class: "gui-input",
                        autocomplete: "street-address",
                        "aria-invalid": !!G("gui-form-address"),
                        placeholder: e(d)("Street, building, flat, landmark…", "شارع، عمارة، شقة، علامة مميزة…")
                      }, null, 8, Su), [
                        [fe, g.value.address]
                      ])
                    ]),
                    _: 1
                  }, 8, ["label", "error"])
                ], 2)
              ], 2)) : D("", !0),
              F(2) ? (l(), o("section", {
                key: 2,
                class: le(["grid gap-4", t.variant !== "steps" && "border-t pt-5"]),
                style: { "border-color": "var(--gui-line)" }
              }, [
                t.variant !== "steps" ? (l(), o("h4", Du, s(e(d)("Payment", "الدفع")), 1)) : D("", !0),
                a("div", {
                  class: le(["grid gap-4", t.variant === "two-column" && "sm:grid-cols-2"])
                }, [
                  a("div", zu, [
                    p(bt, {
                      id: "gui-form-amount",
                      modelValue: g.value.amount,
                      "onUpdate:modelValue": B[5] || (B[5] = (V) => g.value.amount = V),
                      lang: e(n),
                      required: "",
                      error: G("gui-form-amount"),
                      label: e(d)("Order total", "إجمالي الطلب")
                    }, null, 8, ["modelValue", "lang", "error", "label"])
                  ]),
                  p(xe, {
                    label: e(d)("Payment method", "طريقة الدفع"),
                    "html-for": "gui-form-payment"
                  }, {
                    default: w(() => [
                      oe(a("select", {
                        id: "gui-form-payment",
                        "onUpdate:modelValue": B[6] || (B[6] = (V) => g.value.payment = V),
                        class: "gui-input"
                      }, [
                        a("option", Au, s(e(d)("Cash on delivery", "كاش عند الاستلام")), 1),
                        a("option", Mu, s(e(d)("Card", "بطاقة")), 1),
                        a("option", Eu, s(e(d)("Bank transfer", "تحويل بنكي")), 1),
                        a("option", Tu, s(e(d)("Mobile wallet", "محفظة موبايل")), 1)
                      ], 512), [
                        [et, g.value.payment]
                      ])
                    ]),
                    _: 1
                  }, 8, ["label"]),
                  a("div", Vu, [
                    p(bt, {
                      id: "gui-form-deposit",
                      modelValue: g.value.deposit,
                      "onUpdate:modelValue": B[7] || (B[7] = (V) => g.value.deposit = V),
                      lang: e(n),
                      "quick-amounts": [],
                      error: G("gui-form-deposit"),
                      label: e(d)("Deposit paid now (optional)", "عربون مدفوع دلوقتي (اختياري)"),
                      hint: g.value.amount ? e(d)(`${u(Math.max(h.value, 0), e(n))} left on delivery`, `باقي ${u(Math.max(h.value, 0), e(n))} عند الاستلام`) : void 0
                    }, null, 8, ["modelValue", "lang", "error", "label", "hint"])
                  ]),
                  p(xe, {
                    label: e(d)("Order notes", "ملحوظات الطلب"),
                    "html-for": "gui-form-notes",
                    hint: e(d)("Shown to the courier and warehouse.", "بتظهر للمندوب والمخزن.")
                  }, {
                    default: w(() => [
                      oe(a("textarea", {
                        id: "gui-form-notes",
                        "onUpdate:modelValue": B[8] || (B[8] = (V) => g.value.notes = V),
                        class: "gui-input",
                        rows: "2",
                        placeholder: e(d)("e.g. Call before arriving, gift wrap…", "مثال: اتصل قبل الوصول، تغليف هدية…")
                      }, null, 8, qu), [
                        [fe, g.value.notes]
                      ])
                    ]),
                    _: 1
                  }, 8, ["label", "hint"])
                ], 2),
                a("div", Iu, [
                  a("div", Fu, [
                    p(pt, {
                      modelValue: g.value.notifyWhatsApp,
                      "onUpdate:modelValue": B[9] || (B[9] = (V) => g.value.notifyWhatsApp = V),
                      label: e(d)("Send WhatsApp confirmation", "ابعت تأكيد واتساب للعميل")
                    }, null, 8, ["modelValue", "label"])
                  ]),
                  a("div", Ru, [
                    p(pt, {
                      modelValue: g.value.giftWrap,
                      "onUpdate:modelValue": B[10] || (B[10] = (V) => g.value.giftWrap = V),
                      label: e(d)("Gift wrap (+50 EGP)", "تغليف هدية (⁦+50 ج.م⁩)")
                    }, null, 8, ["modelValue", "label"])
                  ])
                ]),
                a("div", Pu, [
                  a("h3", Bu, s(e(d)("Order summary", "ملخص الطلب")), 1),
                  (l(!0), o(O, null, N([
                    [e(d)("Total", "الإجمالي"), g.value.amount != null ? u(g.value.amount, e(n)) : "—"],
                    [e(d)("Deposit", "العربون"), g.value.deposit != null ? u(g.value.deposit, e(n)) : u(0, e(n))],
                    [e(d)("Gift wrap", "تغليف هدية"), g.value.giftWrap ? u(50, e(n)) : "—"]
                  ], ([V, M]) => (l(), o("div", {
                    key: V,
                    class: "flex items-baseline gap-2 text-sm"
                  }, [
                    a("span", Uu, s(V), 1),
                    B[14] || (B[14] = a("span", {
                      "aria-hidden": "true",
                      class: "mx-1 flex-1 border-b border-dotted",
                      style: { "border-color": "var(--gui-line-strong)" }
                    }, null, -1)),
                    a("span", Ou, s(M), 1)
                  ]))), 128)),
                  a("div", ju, [
                    a("span", null, s(e(d)("Due on delivery", "المطلوب عند الاستلام")), 1),
                    a("span", Lu, s(u(Math.max(h.value, 0), e(n))), 1)
                  ]),
                  a("p", Gu, s(e(d)("Shipping is calculated from the city after saving.", "الشحن بيتحسب من المدينة بعد الحفظ.")), 1)
                ])
              ], 2)) : D("", !0),
              a("footer", Nu, [
                t.variant === "steps" && b.value > 0 ? (l(), q(Z, {
                  key: 0,
                  variant: "ghost",
                  onClick: B[11] || (B[11] = (V) => b.value--)
                }, {
                  default: w(() => [
                    R(s(e(d)("Back", "رجوع")), 1)
                  ]),
                  _: 1
                })) : D("", !0),
                a("span", Ku, [
                  y.value.length ? (l(), o("span", Wu, s(e(d)(`${y.value.length} to fix`, `باقي ${y.value.length} يتصلحوا`)), 1)) : D("", !0),
                  p(Z, {
                    variant: "quiet",
                    onClick: B[12] || (B[12] = (V) => r("cancel"))
                  }, {
                    default: w(() => [
                      R(s(e(d)("Cancel", "إلغاء")), 1)
                    ]),
                    _: 1
                  }),
                  t.variant === "steps" && b.value < 2 ? (l(), q(Z, {
                    key: 1,
                    onClick: B[13] || (B[13] = (V) => ae(b.value + 1))
                  }, {
                    default: w(() => [
                      R(s(e(d)("Continue", "كمّل")), 1)
                    ]),
                    _: 1
                  })) : (l(), q(Z, {
                    key: 2,
                    type: "submit",
                    loading: C.value
                  }, {
                    default: w(() => [
                      R(s(C.value ? e(d)("Saving…", "بيتحفظ…") : e(d)("Save order", "احفظ الطلب")), 1)
                    ]),
                    _: 1
                  }, 8, ["loading"]))
                ])
              ])
            ], 32)
          ]),
          _: 1
        })),
        p(Te, {
          toasts: e(W),
          lang: e(n),
          onDismiss: e(T)
        }, null, 8, ["toasts", "lang", "onDismiss"])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Yu = ["id", "disabled", "aria-expanded", "aria-invalid"], Ju = {
  key: 0,
  class: "gui-tag gui-num flex-none"
}, Xu = ["aria-label"], Qu = ["aria-label"], Zu = { class: "flex flex-col gap-4 md:flex-row" }, ed = { class: "grid grid-cols-3 gap-1.5 md:flex md:w-36 md:flex-col md:flex-nowrap" }, td = ["aria-pressed", "onClick"], ad = { class: "min-w-0 flex-1" }, ld = { class: "mb-1 flex items-center justify-between" }, nd = ["aria-label"], sd = {
  class: "text-sm font-bold gui-muted",
  "aria-live": "polite"
}, id = ["aria-label"], od = { class: "mb-2 text-center text-sm font-extrabold" }, rd = ["aria-label"], ud = { key: 0 }, dd = ["disabled", "data-day", "tabindex", "aria-label", "aria-pressed", "aria-current", "onClick", "onMouseenter", "onFocus"], cd = {
  key: 0,
  class: "absolute bottom-1 size-1 rounded-full",
  style: { background: "var(--gui-accent)" },
  "aria-hidden": "true"
}, vd = {
  class: "mt-4 flex flex-wrap items-center gap-2 border-t pt-3.5",
  style: { "border-color": "var(--gui-line)" }
}, gd = {
  class: "text-[13px] font-bold gui-muted",
  "aria-live": "polite"
}, md = { class: "ms-auto flex gap-2" }, ve = (t) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`, gt = (t, v) => {
  const i = new Date(t);
  return i.setDate(i.getDate() + v), i;
}, xt = [
  { key: "today", en: "Today", ar: "النهارده", range: () => {
    const t = /* @__PURE__ */ new Date();
    return { from: ve(t), to: ve(t) };
  } },
  { key: "yesterday", en: "Yesterday", ar: "امبارح", range: () => {
    const t = gt(/* @__PURE__ */ new Date(), -1);
    return { from: ve(t), to: ve(t) };
  } },
  { key: "week", en: "Last 7 days", ar: "آخر 7 أيام", range: () => ({ from: ve(gt(/* @__PURE__ */ new Date(), -6)), to: ve(/* @__PURE__ */ new Date()) }) },
  { key: "month", en: "Last 30 days", ar: "آخر 30 يوم", range: () => ({ from: ve(gt(/* @__PURE__ */ new Date(), -29)), to: ve(/* @__PURE__ */ new Date()) }) },
  { key: "this-month", en: "This month", ar: "الشهر دا", range: () => {
    const t = /* @__PURE__ */ new Date();
    return { from: ve(new Date(t.getFullYear(), t.getMonth(), 1)), to: ve(t) };
  } },
  { key: "last-month", en: "Last month", ar: "الشهر اللي فات", range: () => {
    const t = /* @__PURE__ */ new Date();
    return { from: ve(new Date(t.getFullYear(), t.getMonth() - 1, 1)), to: ve(new Date(t.getFullYear(), t.getMonth(), 0)) };
  } }
], na = /* @__PURE__ */ Q({
  __name: "DateRange",
  props: /* @__PURE__ */ ie({
    lang: {},
    locale: {},
    dir: {},
    label: {},
    maxDate: {},
    minDate: {},
    error: {},
    hint: {},
    disabled: { type: Boolean },
    id: {}
  }, {
    modelValue: { default: () => xt[2].range() },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const v = (M, _ = "ar") => new Intl.NumberFormat(_ === "ar" ? "ar-EG-u-nu-latn" : "en-US").format(M), i = (M, _ = "ar", L) => new Intl.DateTimeFormat(
      _ === "ar" ? "ar-EG-u-nu-latn" : "en-GB",
      L ?? { day: "numeric", month: "short", year: "numeric" }
    ).format(new Date(M)), u = t, c = ue(t, "modelValue"), { lang: r, tr: n } = se(u), d = xt, f = ve, g = U(!1), y = U(null), b = (M) => M ? /* @__PURE__ */ new Date(`${M}T12:00:00`) : null, C = U((() => {
      const M = b(c.value.from) ?? /* @__PURE__ */ new Date();
      return new Date(M.getFullYear(), M.getMonth(), 1);
    })()), S = Xt(g, () => g.value = !1), $ = U(!1), E = u.id ?? Ce(), W = U(null);
    ge(g, async (M) => {
      var _, L;
      if (M) {
        const Y = b(c.value.from) ?? /* @__PURE__ */ new Date();
        C.value = new Date(Y.getFullYear(), Y.getMonth(), 1), W.value = c.value.from ?? ve(/* @__PURE__ */ new Date()), await Ae(), $.value = Qt(S.value, 430);
      } else (_ = S.value) != null && _.contains(document.activeElement) && ((L = S.value.querySelector("button")) == null || L.focus());
    });
    const A = (M) => i(M, r.value, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    function T(M) {
      var Fe;
      const _ = M.target.closest("[data-day]");
      if (!_) return;
      const L = r.value === "ar", Y = M.key === "ArrowRight" ? L ? -1 : 1 : M.key === "ArrowLeft" ? L ? 1 : -1 : M.key === "ArrowDown" ? 7 : M.key === "ArrowUp" ? -7 : 0;
      if (!Y) return;
      M.preventDefault();
      const re = /* @__PURE__ */ new Date(`${_.dataset.day}T12:00:00`);
      re.setDate(re.getDate() + Y);
      const Se = (Fe = S.value) == null ? void 0 : Fe.querySelector(`[data-day="${ve(re)}"]:not([disabled])`);
      Se ? Se.focus() : (C.value = new Date(re.getFullYear(), re.getMonth(), 1), Ae(() => {
        var me, at;
        return (at = (me = S.value) == null ? void 0 : me.querySelector(`[data-day="${ve(re)}"]:not([disabled])`)) == null ? void 0 : at.focus();
      }));
    }
    const h = j(() => b(c.value.from)), m = j(() => b(c.value.to)), k = j(() => !!h.value && !m.value), x = j(() => k.value && y.value ? b(y.value) : m.value), z = j(() => h.value && m.value ? Math.round((m.value.getTime() - h.value.getTime()) / 864e5) + 1 : 0), F = j(() => h.value ? m.value ? `${i(h.value, r.value)} ${r.value === "ar" ? "←" : "→"} ${i(m.value, r.value)}` : `${i(h.value, r.value)} ${r.value === "ar" ? "←" : "→"} …` : n("Pick a date range", "اختر نطاق تاريخ"));
    function G(M) {
      const _ = ve(M);
      !h.value || h.value && m.value ? c.value = { from: _, to: null } : M < h.value ? c.value = { from: _, to: c.value.from } : (c.value = { from: c.value.from, to: _ }, g.value = !1);
    }
    function J(M) {
      const _ = new Date(C.value.getFullYear(), C.value.getMonth() + M, 1), L = (_.getDay() + 6) % 7;
      return [
        ...Array.from({ length: L }, () => null),
        ...Array.from(
          { length: new Date(_.getFullYear(), _.getMonth() + 1, 0).getDate() },
          (Y, re) => new Date(_.getFullYear(), _.getMonth(), re + 1)
        )
      ];
    }
    const ae = (M) => new Intl.DateTimeFormat(r.value === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { month: "long", year: "numeric" }).format(new Date(C.value.getFullYear(), C.value.getMonth() + M, 1)), X = j(() => Array.from({ length: 7 }, (M, _) => new Intl.DateTimeFormat(r.value === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { weekday: "narrow" }).format(new Date(2026, 11, 14 + _)))), B = (M) => {
      const _ = ve(M);
      return {
        s: _,
        isFrom: !!h.value && _ === ve(h.value),
        isTo: !!x.value && _ === ve(x.value),
        inRange: !!h.value && !!x.value && M > h.value && M < x.value,
        disabledDay: !!(u.maxDate && _ > u.maxDate || u.minDate && _ < u.minDate),
        isToday: _ === ve(/* @__PURE__ */ new Date())
      };
    }, V = (M) => c.value.from === M.from && c.value.to === M.to;
    return (M, _) => (l(), q(ne, {
      lang: e(r),
      dir: t.dir
    }, {
      default: w(() => [
        (l(), q(pe(t.label ? xe : "div"), {
          label: t.label,
          error: t.error,
          hint: t.hint,
          "html-for": e(E)
        }, {
          default: w(() => [
            a("div", {
              ref_key: "wrap",
              ref: S,
              class: "relative min-w-0"
            }, [
              a("button", {
                id: e(E),
                type: "button",
                disabled: t.disabled,
                "aria-haspopup": "dialog",
                "aria-expanded": g.value,
                "aria-invalid": !!t.error,
                class: "gui-input flex min-w-0 items-center gap-2.5 pe-12 text-start disabled:opacity-55",
                style: P({
                  borderColor: g.value ? "var(--gui-brand)" : t.error ? "var(--gui-danger)" : void 0,
                  boxShadow: g.value ? "0 0 0 3px color-mix(in srgb,var(--gui-brand) 28%,transparent)" : void 0
                }),
                onClick: _[0] || (_[0] = (L) => g.value = !g.value)
              }, [
                p(e(Pt), {
                  size: 17,
                  "aria-hidden": "true",
                  style: { color: "var(--gui-brand)" },
                  class: "flex-none"
                }),
                a("span", {
                  class: le(["min-w-0 flex-1 truncate text-[15px] font-bold", !h.value && "gui-faint"])
                }, s(F.value), 3),
                z.value > 0 ? (l(), o("span", Ju, s(v(z.value, e(r))) + " " + s(e(n)(z.value === 1 ? "day" : "days", "يوم")), 1)) : D("", !0)
              ], 12, Yu),
              h.value && !t.disabled ? (l(), o("button", {
                key: 0,
                type: "button",
                "aria-label": e(n)("Clear dates", "امسح التواريخ"),
                class: "absolute top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full gui-muted hover:opacity-70",
                style: { "inset-inline-end": ".25rem" },
                onClick: _[1] || (_[1] = (L) => c.value = { from: null, to: null })
              }, [
                p(e($e), {
                  size: 15,
                  "aria-hidden": "true"
                })
              ], 8, Xu)) : D("", !0),
              g.value ? (l(), o("div", {
                key: 1,
                role: "dialog",
                "aria-label": e(n)("Choose date range", "اختر نطاق التاريخ"),
                class: "gui-menu gui-scroll",
                style: P({
                  insetInlineStart: 0,
                  width: "min(42rem, calc(100vw - 1rem))",
                  maxHeight: "min(34rem, calc(100dvh - 1rem))",
                  padding: "1rem",
                  ...$.value ? { bottom: "calc(100% + .45rem)" } : { top: "calc(100% + .45rem)" }
                })
              }, [
                a("div", Zu, [
                  a("div", ed, [
                    (l(!0), o(O, null, N(e(d), (L) => (l(), o("button", {
                      key: L.key,
                      type: "button",
                      class: "min-h-11 rounded-[.65rem] px-2.5 py-2 text-center text-[13px] font-bold transition-colors md:text-start md:text-sm",
                      "aria-pressed": V(L.range()),
                      style: P(V(L.range()) ? { background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)", boxShadow: "inset 0 0 0 1.5px var(--gui-brand)" } : { background: "var(--gui-surface-2)", color: "var(--gui-muted)" }),
                      onClick: (Y) => {
                        c.value = L.range(), g.value = !1;
                      }
                    }, s(e(n)(L.en, L.ar)), 13, td))), 128))
                  ]),
                  a("div", ad, [
                    a("div", ld, [
                      a("button", {
                        type: "button",
                        class: "gui-icon-btn",
                        "aria-label": e(n)("Previous month", "الشهر اللي قبله"),
                        onClick: _[2] || (_[2] = (L) => C.value = new Date(C.value.getFullYear(), C.value.getMonth() - 1, 1))
                      }, [
                        p(e(ut), {
                          size: 17,
                          "aria-hidden": "true",
                          class: "rtl:rotate-180"
                        })
                      ], 8, nd),
                      a("span", sd, s(k.value ? e(n)("Now pick the end date", "دلوقتي اختر تاريخ النهاية") : e(n)("Pick the start date", "اختر تاريخ البداية")), 1),
                      a("button", {
                        type: "button",
                        class: "gui-icon-btn",
                        "aria-label": e(n)("Next month", "الشهر اللي بعده"),
                        onClick: _[3] || (_[3] = (L) => C.value = new Date(C.value.getFullYear(), C.value.getMonth() + 1, 1))
                      }, [
                        p(e(dt), {
                          size: 17,
                          "aria-hidden": "true",
                          class: "rtl:rotate-180"
                        })
                      ], 8, id)
                    ]),
                    a("div", {
                      class: "flex flex-col gap-4 sm:flex-row sm:gap-5",
                      onMouseleave: _[4] || (_[4] = (L) => y.value = null),
                      onKeydown: T
                    }, [
                      (l(), o(O, null, N([0, 1], (L) => a("div", {
                        key: L,
                        class: le(["min-w-56 flex-1", L === 1 && "hidden sm:block"])
                      }, [
                        a("p", od, s(ae(L)), 1),
                        a("div", {
                          class: "grid grid-cols-7 text-center",
                          role: "group",
                          "aria-label": ae(L)
                        }, [
                          (l(!0), o(O, null, N(X.value, (Y, re) => (l(), o("span", {
                            key: re,
                            class: "py-1.5 text-[11px] font-extrabold gui-muted",
                            "aria-hidden": "true"
                          }, s(Y), 1))), 128)),
                          (l(!0), o(O, null, N(J(L), (Y, re) => (l(), o(O, { key: re }, [
                            Y ? (l(), o("button", {
                              key: 1,
                              type: "button",
                              disabled: B(Y).disabledDay,
                              "data-day": e(f)(Y),
                              tabindex: W.value === e(f)(Y) && !B(Y).disabledDay ? 0 : -1,
                              "aria-label": A(Y),
                              "aria-pressed": B(Y).isFrom || B(Y).isTo,
                              "aria-current": B(Y).isToday ? "date" : void 0,
                              class: "gui-num gui-day relative grid h-11 place-items-center text-sm font-bold transition-colors disabled:opacity-30",
                              style: P({
                                background: B(Y).isFrom || B(Y).isTo ? "var(--gui-brand)" : B(Y).inRange ? "var(--gui-brand-soft)" : void 0,
                                color: B(Y).isFrom || B(Y).isTo ? "var(--gui-brand-ink)" : B(Y).inRange ? "var(--gui-brand-strong)" : "inherit",
                                borderRadius: B(Y).isFrom && B(Y).isTo ? ".6rem" : B(Y).isFrom ? e(r) === "ar" ? "0 .6rem .6rem 0" : ".6rem 0 0 .6rem" : B(Y).isTo ? e(r) === "ar" ? ".6rem 0 0 .6rem" : "0 .6rem .6rem 0" : B(Y).inRange ? "0" : ".6rem"
                              }),
                              onClick: (Se) => G(Y),
                              onMouseenter: (Se) => y.value = e(f)(Y),
                              onFocus: (Se) => {
                                W.value = e(f)(Y), y.value = e(f)(Y);
                              }
                            }, [
                              R(s(v(Y.getDate(), e(r))) + " ", 1),
                              B(Y).isToday && !B(Y).isFrom && !B(Y).isTo ? (l(), o("span", cd)) : D("", !0)
                            ], 44, dd)) : (l(), o("span", ud))
                          ], 64))), 128))
                        ], 8, rd)
                      ], 2)), 64))
                    ], 32),
                    a("div", vd, [
                      a("span", gd, s(z.value > 0 ? `${F.value} · ${v(z.value, e(r))} ${e(n)(z.value === 1 ? "day" : "days", "يوم")}` : e(n)("No range selected", "مفيش نطاق محدّد")), 1),
                      a("span", md, [
                        p(Z, {
                          size: "sm",
                          variant: "ghost",
                          onClick: _[5] || (_[5] = (L) => c.value = { from: null, to: null })
                        }, {
                          default: w(() => [
                            R(s(e(n)("Clear", "مسح")), 1)
                          ]),
                          _: 1
                        }),
                        p(Z, {
                          size: "sm",
                          disabled: !h.value || !m.value,
                          onClick: _[6] || (_[6] = (L) => g.value = !1)
                        }, {
                          default: w(() => [
                            R(s(e(n)("Apply", "تطبيق")), 1)
                          ]),
                          _: 1
                        }, 8, ["disabled"])
                      ])
                    ])
                  ])
                ])
              ], 12, Qu)) : D("", !0)
            ], 512)
          ]),
          _: 1
        }, 8, ["label", "error", "hint", "html-for"]))
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), fd = { class: "grid gap-3" }, pd = {
  class: "text-[13px] gui-muted",
  "aria-live": "polite"
}, Wm = /* @__PURE__ */ Q({
  __name: "DateRangeSummary",
  props: {
    lang: {},
    locale: {},
    dir: {}
  },
  setup(t) {
    const v = t, { lang: i, tr: u } = se(v), c = U(xt[2].range()), r = j(() => c.value.from && c.value.to ? Math.round((new Date(c.value.to).getTime() - new Date(c.value.from).getTime()) / 864e5) + 1 : 0);
    return (n, d) => (l(), q(ne, {
      lang: e(i),
      dir: t.dir
    }, {
      default: w(() => [
        a("div", fd, [
          p(na, {
            modelValue: c.value,
            "onUpdate:modelValue": d[0] || (d[0] = (f) => c.value = f),
            lang: e(i),
            label: e(u)("Report period", "فترة التقرير"),
            "max-date": (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)
          }, null, 8, ["modelValue", "lang", "label", "max-date"]),
          a("p", pd, s(r.value > 0 ? e(u)(
            `Comparing ${r.value} days against the previous ${r.value}.`,
            `بنقارن ${e(ee)(r.value, e(i))} يوم بالـ${e(ee)(r.value, e(i))} اللي قبلهم.`
          ) : e(u)("Pick both dates to compare periods.", "اختر التاريخين عشان تقارن الفترات.")), 1)
        ])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), hd = { class: "grid gap-4" }, bd = { class: "grid gap-3 sm:grid-cols-2" }, yd = ["id", "type", "dir"], xd = { class: "flex flex-wrap gap-2" }, Hm = /* @__PURE__ */ Q({
  __name: "ErrorSummaryDemo",
  props: {
    lang: {},
    locale: {},
    dir: {}
  },
  setup(t) {
    const v = t, { lang: i, tr: u } = se(v), c = U(yt), r = [
      { id: "gui-demo-name", en: "Customer name", ar: "اسم العميل", type: "text", dir: void 0 },
      { id: "gui-demo-phone", en: "Mobile", ar: "رقم الموبايل", type: "tel", dir: "ltr" },
      { id: "gui-demo-amount", en: "Amount (EGP)", ar: "المبلغ (ج.م)", type: "text", dir: "ltr" },
      { id: "gui-demo-date", en: "Delivery date", ar: "تاريخ التوصيل", type: "date", dir: void 0 }
    ];
    return (n, d) => (l(), q(ne, {
      lang: e(i),
      dir: t.dir
    }, {
      default: w(() => [
        a("div", hd, [
          c.value.length ? (l(), q(rt, {
            key: 0,
            lang: e(i),
            errors: c.value
          }, null, 8, ["lang", "errors"])) : (l(), q(rt, {
            key: 1,
            lang: e(i),
            variant: "success",
            errors: [{ fieldId: "", label: e(u)("Form", "النموذج"), message: e(u)("Every field passes validation.", "كل الحقول عدّت التحقق.") }]
          }, null, 8, ["lang", "errors"])),
          a("div", bd, [
            (l(), o(O, null, N(r, (f) => p(xe, {
              key: f.id,
              label: e(u)(f.en, f.ar),
              "html-for": f.id
            }, {
              default: w(() => [
                a("input", {
                  id: f.id,
                  type: f.type,
                  dir: f.dir,
                  class: "gui-input"
                }, null, 8, yd)
              ]),
              _: 2
            }, 1032, ["label", "html-for"])), 64))
          ]),
          a("div", xd, [
            p(Z, {
              variant: "ghost",
              onClick: d[0] || (d[0] = (f) => c.value = c.value.length ? [] : e(yt))
            }, {
              default: w(() => [
                R(s(c.value.length ? e(u)("Fix all (demo)", "صلّح الكل (تجربة)") : e(u)("Bring errors back", "رجّع الأخطاء")), 1)
              ]),
              _: 1
            }),
            p(Z, {
              class: "ms-auto",
              disabled: c.value.length > 0
            }, {
              default: w(() => [
                R(s(c.value.length ? e(u)(`Fix ${c.value.length} first`, `صلّح ${e(ee)(c.value.length, e(i))} الأول`) : e(u)("Save order", "احفظ الطلب")), 1)
              ]),
              _: 1
            }, 8, ["disabled"])
          ])
        ])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), kd = { class: "flex flex-wrap items-center gap-3" }, $d = { class: "flex-1" }, wd = { class: "font-extrabold" }, Cd = { class: "text-[13px] gui-muted" }, _d = {
  key: 0,
  class: "gui-pop mt-4 grid gap-3 border-t pt-4",
  style: { "border-color": "var(--gui-line)" }
}, Sd = { class: "text-base font-extrabold leading-snug" }, Dd = { class: "mt-1 text-sm leading-relaxed gui-muted" }, zd = ["placeholder", "aria-label"], Ad = ["aria-invalid", "placeholder"], Md = {
  key: 2,
  role: "alert",
  class: "rounded-[.8rem] px-3.5 py-2.5 text-sm font-bold",
  style: { background: "var(--gui-danger-soft)", color: "var(--gui-danger)" }
}, Ed = { class: "flex flex-wrap justify-end gap-2 [&>*]:flex-1 sm:[&>*]:flex-none" }, Td = { class: "grid gap-3" }, Vd = ["placeholder", "aria-label"], qd = ["aria-invalid", "placeholder"], Id = {
  key: 0,
  role: "alert",
  class: "mt-3 rounded-[.8rem] px-3.5 py-2.5 text-sm font-bold",
  style: { background: "var(--gui-danger-soft)", color: "var(--gui-danger)" }
}, Fd = /* @__PURE__ */ Q({
  __name: "ConfirmAction",
  props: /* @__PURE__ */ ie({
    lang: {},
    locale: {},
    dir: {},
    variant: { default: "dialog" },
    title: {},
    description: {},
    confirmLabel: {},
    cancelLabel: {},
    tone: { default: "danger" },
    typeToConfirm: {},
    requireReason: { type: Boolean },
    consequences: {},
    onConfirm: {}
  }, {
    open: { type: Boolean, default: !1 },
    openModifiers: {}
  }),
  emits: /* @__PURE__ */ ie(["confirm", "cancel"], ["update:open"]),
  setup(t, { emit: v }) {
    const i = t, u = ue(t, "open"), c = v, { lang: r, tr: n } = se(i), d = U(""), f = U(""), g = U(!1), y = U(!1), b = U(!1), { toasts: C, push: S, dismiss: $ } = Ee(), E = j(() => i.title ?? n("Delete this order?", "تحذف الطلب دا؟")), W = j(() => i.description ?? n(
      "Order ORD-1042 and everything attached to it will be removed.",
      "طلب ORD-1042 وكل اللي مرتبط بيه هيتشال."
    )), A = j(() => i.confirmLabel ?? n("Yes, delete it", "أيوه، احذفه")), T = j(() => i.cancelLabel ?? n("Keep it", "خلّيه")), h = j(() => i.consequences ?? [
      n("The invoice and payment history go with it", "الفاتورة وسجل المدفوعات هيتشالوا معاه"),
      n("Stock quantities will not be restored automatically", "كميات المخزون مش هترجع تلقائيًا"),
      n("This cannot be undone", "الإجراء دا مفيهوش تراجع")
    ]), m = j(() => i.tone === "danger" ? "var(--gui-danger)" : i.tone === "warning" ? "var(--gui-warning)" : "var(--gui-brand)"), k = j(() => (!i.typeToConfirm || d.value === i.typeToConfirm) && (!i.requireReason || f.value.trim().length > 0) && !g.value);
    async function x() {
      var F;
      if (k.value) {
        g.value = !0, y.value = !1;
        try {
          await ((F = i.onConfirm) == null ? void 0 : F.call(i, f.value.trim() || void 0)), c("confirm", f.value.trim() || void 0), b.value = !0, S({ title: n("Done — action completed", "تم — الإجراء اتنفذ"), tone: i.tone === "danger" ? "danger" : "success" }), setTimeout(() => {
            u.value = !1, b.value = !1, d.value = "", f.value = "";
          }, 700);
        } catch {
          y.value = !0;
        } finally {
          g.value = !1;
        }
      }
    }
    function z() {
      u.value = !1, c("cancel");
    }
    return (F, G) => (l(), q(ne, {
      lang: e(r),
      dir: t.dir
    }, {
      default: w(() => [
        a("span", {
          onClick: G[0] || (G[0] = (J) => u.value = !0)
        }, [
          ce(F.$slots, "trigger", {}, () => [
            p(Z, { variant: "danger-soft" }, {
              default: w(() => [
                p(e(it), {
                  size: 16,
                  "aria-hidden": "true"
                }),
                R(s(e(n)("Delete order", "حذف الطلب")), 1)
              ]),
              _: 1
            })
          ])
        ]),
        t.variant === "inline" ? (l(), q(Me, {
          key: 0,
          class: "mt-3 p-5 sm:p-6",
          style: P({ borderColor: `color-mix(in srgb, ${m.value} 35%, transparent)` })
        }, {
          default: w(() => [
            a("div", kd, [
              a("span", {
                class: "grid size-10 place-items-center rounded-full",
                style: P({ background: `color-mix(in srgb, ${m.value} 12%, transparent)`, color: m.value })
              }, [
                p(e(Pe), {
                  size: 19,
                  "aria-hidden": "true"
                })
              ], 4),
              a("div", $d, [
                a("h3", wd, s(e(n)("Danger zone", "منطقة الخطر")), 1),
                a("p", Cd, s(e(n)("Irreversible actions for this record.", "إجراءات لا يمكن التراجع عنها للسجل دا.")), 1)
              ])
            ]),
            u.value ? (l(), o("div", _d, [
              a("div", null, [
                a("h4", Sd, s(E.value), 1),
                a("p", Dd, s(W.value), 1)
              ]),
              a("ul", {
                class: "grid gap-2 rounded-[.85rem] px-4 py-3.5 text-sm leading-relaxed",
                style: P({
                  background: `color-mix(in srgb, ${m.value} 9%, transparent)`,
                  borderInlineStart: `3px solid color-mix(in srgb, ${m.value} 55%, transparent)`,
                  listStyle: "none",
                  margin: 0
                })
              }, [
                (l(!0), o(O, null, N(h.value, (J) => (l(), o("li", {
                  key: J,
                  class: "flex items-start gap-2"
                }, [
                  p(e(Pe), {
                    size: 14,
                    "aria-hidden": "true",
                    class: "mt-0.5 flex-none",
                    style: P({ color: m.value })
                  }, null, 8, ["style"]),
                  R(s(J), 1)
                ]))), 128))
              ], 4),
              t.typeToConfirm ? (l(), q(xe, {
                key: 0,
                label: `${e(n)("Type", "اكتب")} ${t.typeToConfirm} ${e(n)("to confirm", "للتأكيد")}`
              }, {
                default: w(() => [
                  oe(a("input", {
                    "onUpdate:modelValue": G[1] || (G[1] = (J) => d.value = J),
                    class: "gui-input",
                    dir: "ltr",
                    placeholder: t.typeToConfirm,
                    "aria-label": e(n)("Type to confirm", "اكتب للتأكيد")
                  }, null, 8, zd), [
                    [fe, d.value]
                  ])
                ]),
                _: 1
              }, 8, ["label"])) : D("", !0),
              t.requireReason ? (l(), q(xe, {
                key: 1,
                label: e(n)("Reason (kept in the audit log)", "السبب (هيتسجل في سجل المراجعة)")
              }, {
                default: w(() => [
                  oe(a("textarea", {
                    "onUpdate:modelValue": G[2] || (G[2] = (J) => f.value = J),
                    class: "gui-input",
                    rows: "2",
                    "aria-invalid": f.value.length > 0 && f.value.trim().length < 3,
                    placeholder: e(n)("e.g. Duplicate of ORD-1041", "مثال: تكرار لطلب ORD-1041")
                  }, null, 8, Ad), [
                    [fe, f.value]
                  ])
                ]),
                _: 1
              }, 8, ["label"])) : D("", !0),
              y.value ? (l(), o("p", Md, s(e(n)("It didn't go through — nothing was changed. Try again.", "الإجراء ما اتنفذش — مفيش حاجة اتغيرت. حاول تاني.")), 1)) : D("", !0),
              a("div", Ed, [
                p(Z, {
                  variant: "ghost",
                  class: "min-w-28",
                  disabled: g.value,
                  onClick: z
                }, {
                  default: w(() => [
                    R(s(T.value), 1)
                  ]),
                  _: 1
                }, 8, ["disabled"]),
                p(Z, {
                  variant: t.tone === "danger" ? "danger" : t.tone === "warning" ? "accent" : "primary",
                  class: "min-w-28",
                  disabled: !k.value,
                  loading: g.value,
                  onClick: x
                }, {
                  default: w(() => [
                    R(s(b.value ? e(n)("Done ✓", "تم ✓") : A.value), 1)
                  ]),
                  _: 1
                }, 8, ["variant", "disabled", "loading"])
              ])
            ])) : D("", !0)
          ]),
          _: 1
        }, 8, ["style"])) : (l(), q(ht, {
          key: 1,
          open: u.value,
          lang: e(r),
          title: E.value,
          description: W.value,
          onClose: z
        }, {
          footer: w(() => [
            p(Z, {
              variant: "ghost",
              class: "min-w-28 flex-1 sm:flex-none",
              disabled: g.value,
              onClick: z
            }, {
              default: w(() => [
                R(s(T.value), 1)
              ]),
              _: 1
            }, 8, ["disabled"]),
            p(Z, {
              variant: t.tone === "danger" ? "danger" : t.tone === "warning" ? "accent" : "primary",
              class: "min-w-28 flex-1 sm:flex-none",
              disabled: !k.value,
              loading: g.value,
              onClick: x
            }, {
              default: w(() => [
                R(s(b.value ? e(n)("Done ✓", "تم ✓") : A.value), 1)
              ]),
              _: 1
            }, 8, ["variant", "disabled", "loading"])
          ]),
          default: w(() => [
            a("div", Td, [
              a("span", {
                class: "grid size-11 place-items-center rounded-xl",
                style: P({ background: `color-mix(in srgb, ${m.value} 12%, transparent)`, color: m.value })
              }, [
                p(e(Pe), {
                  size: 22,
                  "aria-hidden": "true"
                })
              ], 4),
              a("ul", {
                class: "grid gap-2 rounded-[.85rem] px-4 py-3.5 text-sm leading-relaxed",
                style: P({
                  background: `color-mix(in srgb, ${m.value} 9%, transparent)`,
                  borderInlineStart: `3px solid color-mix(in srgb, ${m.value} 55%, transparent)`,
                  listStyle: "none",
                  margin: 0
                })
              }, [
                (l(!0), o(O, null, N(h.value, (J) => (l(), o("li", {
                  key: J,
                  class: "flex items-start gap-2"
                }, [
                  p(e(Pe), {
                    size: 14,
                    "aria-hidden": "true",
                    class: "mt-0.5 flex-none",
                    style: P({ color: m.value })
                  }, null, 8, ["style"]),
                  R(s(J), 1)
                ]))), 128))
              ], 4),
              t.typeToConfirm ? (l(), q(xe, {
                key: 0,
                label: `${e(n)("Type", "اكتب")} ${t.typeToConfirm} ${e(n)("to confirm", "للتأكيد")}`
              }, {
                default: w(() => [
                  oe(a("input", {
                    "onUpdate:modelValue": G[3] || (G[3] = (J) => d.value = J),
                    class: "gui-input",
                    dir: "ltr",
                    placeholder: t.typeToConfirm,
                    "aria-label": e(n)("Type to confirm", "اكتب للتأكيد")
                  }, null, 8, Vd), [
                    [fe, d.value]
                  ])
                ]),
                _: 1
              }, 8, ["label"])) : D("", !0),
              t.requireReason ? (l(), q(xe, {
                key: 1,
                label: e(n)("Reason (kept in the audit log)", "السبب (هيتسجل في سجل المراجعة)")
              }, {
                default: w(() => [
                  oe(a("textarea", {
                    "onUpdate:modelValue": G[4] || (G[4] = (J) => f.value = J),
                    class: "gui-input",
                    rows: "2",
                    "aria-invalid": f.value.length > 0 && f.value.trim().length < 3,
                    placeholder: e(n)("e.g. Duplicate of ORD-1041", "مثال: تكرار لطلب ORD-1041")
                  }, null, 8, qd), [
                    [fe, f.value]
                  ])
                ]),
                _: 1
              }, 8, ["label"])) : D("", !0)
            ]),
            y.value ? (l(), o("p", Id, s(e(n)("It didn't go through — nothing was changed. Try again.", "الإجراء ما اتنفذش — مفيش حاجة اتغيرت. حاول تاني.")), 1)) : D("", !0)
          ]),
          _: 1
        }, 8, ["open", "lang", "title", "description"])),
        p(Te, {
          toasts: e(C),
          lang: e(r),
          onDismiss: e($)
        }, null, 8, ["toasts", "lang", "onDismiss"])
      ]),
      _: 3
    }, 8, ["lang", "dir"]));
  }
}), Rd = { class: "flex flex-wrap items-start gap-3.5" }, Pd = { class: "min-w-0 flex-1 leading-tight" }, Bd = { class: "flex flex-wrap items-center gap-2" }, Ud = { class: "text-[13px] gui-muted" }, Od = { class: "mt-1 break-words font-extrabold leading-snug" }, jd = { class: "mt-0.5 text-[13px] gui-faint" }, Ld = {
  dir: "ltr",
  class: "gui-num"
}, Gd = ["datetime"], Nd = {
  key: 0,
  class: "ms-auto grid flex-none text-end leading-tight"
}, Kd = { class: "text-xs font-bold gui-faint" }, Wd = {
  class: "gui-num text-lg",
  style: { color: "var(--gui-warning)" }
}, Hd = {
  key: 0,
  dir: "auto",
  class: "mt-4 break-words rounded-[.85rem] px-4 py-3 text-sm leading-[1.8]",
  style: { background: "var(--gui-surface-2)", border: "1px solid var(--gui-line)", "border-inline-start": "3px solid var(--gui-accent)" }
}, Yd = {
  key: 1,
  class: "mt-4 grid gap-1.5"
}, Jd = { class: "w-full font-bold leading-snug gui-muted sm:w-28 sm:flex-none" }, Xd = { class: "sr-only" }, Qd = {
  class: "gui-num rounded-md px-2.5 py-1 line-through opacity-80",
  style: { background: "var(--gui-danger-soft)", color: "var(--gui-danger)" }
}, Zd = { class: "sr-only" }, ec = {
  class: "gui-num rounded-md px-2.5 py-1 font-extrabold",
  style: { background: "var(--gui-success-soft)", color: "var(--gui-success)" }
}, tc = {
  key: 2,
  class: "mt-3 flex flex-wrap gap-2"
}, ac = ["disabled", "onClick"], lc = {
  dir: "auto",
  class: "min-w-0 truncate"
}, nc = { class: "gui-num flex-none text-[13px] gui-faint" }, sc = {
  key: 3,
  class: "mt-4 grid gap-1.5"
}, ic = {
  dir: "auto",
  class: "min-w-0 flex-1 break-words text-sm font-semibold"
}, oc = {
  key: 5,
  class: "gui-pop mt-4 grid gap-3"
}, rc = {
  key: 0,
  role: "alert",
  class: "rounded-[.8rem] px-3.5 py-2.5 text-sm font-bold",
  style: { background: "var(--gui-danger-soft)", color: "var(--gui-danger)" }
}, uc = ["aria-required", "placeholder", "aria-label"], dc = {
  key: 1,
  class: "text-[13px] font-semibold gui-muted"
}, cc = { class: "flex flex-wrap justify-end gap-2" }, vc = {
  key: 6,
  class: "mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
}, gc = {
  id: "APR-221",
  requester: "سارة محمود",
  role: "مسؤولة مبيعات",
  title: { en: "10% discount on order ORD-1042", ar: "خصم 10٪ على طلب ORD-1042" },
  reason: "العميل أحمد الشاذلي عمل 5 طلبات الشهر دا وإجمالي مشترياته عدّى 20 ألف. الخصم هيخليه يكمل الطلب بدل ما يلغيه.",
  amount: 485,
  changes: [
    { field: "إجمالي الطلب", from: "4,850 ج.م", to: "4,365 ج.م" },
    { field: "هامش الربح", from: "32٪", to: "24٪" }
  ],
  attachments: [
    { name: "سجل-مشتريات-العميل.pdf", size: "240 ك.ب" },
    { name: "عرض-المنافس.png", size: "810 ك.ب" }
  ],
  requestedAt: new Date(Date.now() - 3.2 * 36e5).toISOString(),
  slaHoursLeft: 4.8,
  priority: "high"
}, mc = /* @__PURE__ */ Q({
  __name: "ApprovalCard",
  props: /* @__PURE__ */ ie({
    lang: {},
    locale: {},
    dir: {},
    request: { default: () => gc },
    compact: { type: Boolean },
    onDecide: {}
  }, {
    decision: { default: null },
    decisionModifiers: {}
  }),
  emits: /* @__PURE__ */ ie(["decide"], ["update:decision"]),
  setup(t, { emit: v }) {
    const i = t, u = ue(t, "decision"), c = v, { lang: r, tr: n } = se(i), d = U(null), f = U(""), g = U(!1), y = U(!1), b = U(i.request.slaHoursLeft), { toasts: C, push: S, dismiss: $ } = Ee();
    let E;
    ge(u, (x) => {
      clearInterval(E), x || (E = setInterval(() => b.value -= 1 / 360, 1e4));
    }, { immediate: !0 }), Xe(() => clearInterval(E));
    const W = j(() => typeof i.request.title == "string" ? i.request.title : n(i.request.title.en, i.request.title.ar)), A = j(() => b.value < 0 ? n(
      `SLA breached by ${Math.abs(b.value).toFixed(1)}h`,
      `عدّى وقت الرد بـ${ee(Math.round(Math.abs(b.value) * 10) / 10, r.value)} ساعة`
    ) : n(
      `${b.value.toFixed(1)}h left to respond`,
      `باقي ${ee(Math.round(b.value * 10) / 10, r.value)} ساعة للرد`
    )), T = j(() => b.value < 0 ? "var(--gui-danger)" : b.value < 2 ? "var(--gui-warning)" : "var(--gui-success)"), h = j(() => Math.max(0, Math.min(100, b.value / 8 * 100))), m = j(() => d.value === "approved" || f.value.trim().length >= 3);
    async function k(x) {
      var z;
      if (!g.value) {
        g.value = !0, y.value = !1;
        try {
          await ((z = i.onDecide) == null ? void 0 : z.call(i, x, f.value.trim() || void 0)), u.value = x, c("decide", x, f.value.trim() || void 0), d.value = null, S({
            title: x === "approved" ? n("Request approved", "اتّوافق على الطلب") : x === "rejected" ? n("Request rejected", "اترفض الطلب") : n("Changes requested", "اتطلبت تعديلات"),
            hint: n(`${i.request.requester} was notified.`, `وصل إشعار لـ${i.request.requester}.`),
            tone: x === "rejected" ? "danger" : "success",
            action: { label: n("Undo", "تراجع"), onClick: () => u.value = null }
          });
        } catch {
          y.value = !0;
        } finally {
          g.value = !1;
        }
      }
    }
    return (x, z) => (l(), q(ne, {
      lang: e(r),
      dir: t.dir
    }, {
      default: w(() => [
        p(Me, {
          class: le(t.compact ? "p-4" : "p-5")
        }, {
          default: w(() => {
            var F, G;
            return [
              a("div", Rd, [
                p(_e, {
                  name: t.request.requester,
                  size: 46
                }, null, 8, ["name"]),
                a("div", Pd, [
                  a("p", Bd, [
                    a("strong", null, s(t.request.requester), 1),
                    a("span", Ud, s(t.request.role), 1),
                    t.request.priority && t.request.priority !== "normal" ? (l(), o("span", {
                      key: 0,
                      class: "rounded-full px-2.5 py-1 text-xs font-extrabold",
                      style: P(t.request.priority === "urgent" ? { background: "var(--gui-danger-soft)", color: "var(--gui-danger)" } : { background: "var(--gui-accent-soft)", color: "var(--gui-warning)" })
                    }, s(t.request.priority === "urgent" ? e(n)("Urgent", "عاجل") : e(n)("High priority", "أولوية عالية")), 5)) : D("", !0)
                  ]),
                  a("h3", Od, s(W.value), 1),
                  a("p", jd, [
                    a("code", Ld, s(t.request.id), 1),
                    z[8] || (z[8] = R(" · ", -1)),
                    a("time", {
                      datetime: t.request.requestedAt
                    }, s(e(Ht)(t.request.requestedAt, e(r))), 9, Gd)
                  ])
                ]),
                typeof t.request.amount == "number" ? (l(), o("span", Nd, [
                  a("span", Kd, s(e(n)("Impact", "التأثير")), 1),
                  a("strong", Wd, s(e(de)(-t.request.amount, e(r))), 1)
                ])) : D("", !0)
              ]),
              t.request.reason && !t.compact ? (l(), o("p", Hd, s(t.request.reason), 1)) : D("", !0),
              (F = t.request.changes) != null && F.length ? (l(), o("div", Yd, [
                (l(!0), o(O, null, N(t.request.changes, (J) => (l(), o("p", {
                  key: J.field,
                  class: "flex flex-wrap items-center gap-2 text-sm"
                }, [
                  a("span", Jd, s(J.field), 1),
                  a("span", Xd, s(e(n)("from", "من")), 1),
                  a("span", Qd, s(J.from), 1),
                  p(e(Ba), {
                    size: 15,
                    "aria-hidden": "true",
                    class: "gui-faint ltr:rotate-180"
                  }),
                  a("span", Zd, s(e(n)("to", "إلى")), 1),
                  a("span", ec, s(J.to), 1)
                ]))), 128))
              ])) : D("", !0),
              (G = t.request.attachments) != null && G.length && !t.compact ? (l(), o("div", tc, [
                (l(!0), o(O, null, N(t.request.attachments, (J) => (l(), o("button", {
                  key: J.name,
                  type: "button",
                  disabled: g.value,
                  class: "inline-flex min-h-11 max-w-full items-center gap-2 rounded-[.7rem] px-3 py-2 text-sm font-bold transition-all hover:-translate-y-px disabled:opacity-50",
                  style: { border: "1.5px solid var(--gui-line)", background: "var(--gui-surface)" },
                  onClick: (ae) => e(S)({ title: e(n)(`Opening ${J.name}…`, `بيفتح ${J.name}…`), tone: "info" })
                }, [
                  p(e(Ua), {
                    size: 14,
                    "aria-hidden": "true",
                    style: { color: "var(--gui-brand)" }
                  }),
                  a("span", lc, s(J.name), 1),
                  a("span", nc, s(J.size), 1)
                ], 8, ac))), 128))
              ])) : D("", !0),
              u.value ? D("", !0) : (l(), o("div", sc, [
                a("p", {
                  class: "flex items-center gap-1.5 text-[13px] font-bold",
                  style: P({ color: T.value })
                }, [
                  p(e(Ft), {
                    size: 14,
                    "aria-hidden": "true"
                  }),
                  R(s(A.value), 1)
                ], 4),
                p(ct, {
                  value: h.value,
                  tone: T.value,
                  label: A.value
                }, null, 8, ["value", "tone", "label"])
              ])),
              u.value ? (l(), o("div", {
                key: 4,
                class: "gui-pop mt-4 flex flex-wrap items-center gap-3 rounded-[.9rem] px-4 py-3",
                style: P({ background: u.value === "approved" ? "var(--gui-success-soft)" : u.value === "rejected" ? "var(--gui-danger-soft)" : "var(--gui-accent-soft)" }),
                "aria-live": "polite"
              }, [
                p(ze, {
                  lang: e(r),
                  status: u.value === "approved" ? "approved" : u.value === "rejected" ? "rejected" : "in-review",
                  label: u.value === "changes-requested" ? e(n)("Changes requested", "مطلوب تعديلات") : void 0
                }, null, 8, ["lang", "status", "label"]),
                a("p", ic, s(f.value || e(n)("Decision recorded in the audit log.", "القرار اتسجل في سجل المراجعة.")), 1),
                p(Z, {
                  size: "sm",
                  variant: "ghost",
                  class: "ms-auto",
                  onClick: z[0] || (z[0] = (J) => {
                    u.value = null, f.value = "";
                  })
                }, {
                  default: w(() => [
                    p(e(Ne), {
                      size: 14,
                      "aria-hidden": "true"
                    }),
                    R(s(e(n)("Reopen", "افتح تاني")), 1)
                  ]),
                  _: 1
                })
              ], 4)) : d.value ? (l(), o("div", oc, [
                y.value ? (l(), o("p", rc, s(e(n)("The decision didn't save — try again.", "القرار ما اتحفظش — حاول تاني.")), 1)) : D("", !0),
                oe(a("textarea", {
                  "onUpdate:modelValue": z[1] || (z[1] = (J) => f.value = J),
                  class: "gui-input",
                  rows: "2",
                  autofocus: "",
                  "aria-required": d.value !== "approved" || void 0,
                  onKeydown: z[2] || (z[2] = be((J) => d.value = null, ["escape"])),
                  placeholder: d.value === "rejected" ? e(n)("Why are you rejecting? (required)", "ليه بترفض؟ (مطلوب)") : d.value === "changes-requested" ? e(n)("What should change?", "إيه اللي محتاج يتغير؟") : e(n)("Optional note for the requester…", "ملحوظة اختيارية لصاحب الطلب…"),
                  "aria-label": e(n)("Decision comment", "تعليق القرار")
                }, null, 40, uc), [
                  [fe, f.value]
                ]),
                d.value !== "approved" && f.value.trim().length < 3 ? (l(), o("p", dc, s(e(n)(
                  "Write at least 3 characters so the requester knows what to fix.",
                  "اكتب 3 حروف على الأقل عشان صاحب الطلب يعرف يصلّح إيه."
                )), 1)) : D("", !0),
                a("div", cc, [
                  p(Z, {
                    variant: "ghost",
                    disabled: g.value,
                    onClick: z[3] || (z[3] = (J) => d.value = null)
                  }, {
                    default: w(() => [
                      R(s(e(n)("Back", "رجوع")), 1)
                    ]),
                    _: 1
                  }, 8, ["disabled"]),
                  p(Z, {
                    variant: d.value === "approved" ? "primary" : d.value === "rejected" ? "danger" : "accent",
                    disabled: !m.value,
                    loading: g.value,
                    onClick: z[4] || (z[4] = (J) => k(d.value))
                  }, {
                    default: w(() => [
                      d.value === "approved" ? (l(), q(e(Le), {
                        key: 0,
                        size: 16,
                        "aria-hidden": "true"
                      })) : d.value === "rejected" ? (l(), q(e($e), {
                        key: 1,
                        size: 16,
                        "aria-hidden": "true"
                      })) : (l(), q(e(Wt), {
                        key: 2,
                        size: 16,
                        "aria-hidden": "true"
                      })),
                      R(" " + s(d.value === "approved" ? e(n)("Confirm approval", "تأكيد الموافقة") : d.value === "rejected" ? e(n)("Confirm rejection", "تأكيد الرفض") : e(n)("Send back", "ابعت للمراجعة")), 1)
                    ]),
                    _: 1
                  }, 8, ["variant", "disabled", "loading"])
                ])
              ])) : (l(), o("div", vc, [
                p(Z, {
                  class: "col-span-2 sm:min-w-36 sm:flex-1",
                  onClick: z[5] || (z[5] = (J) => d.value = "approved")
                }, {
                  default: w(() => [
                    p(e(jt), {
                      size: 17,
                      "aria-hidden": "true"
                    }),
                    R(s(e(n)("Approve", "موافقة")), 1)
                  ]),
                  _: 1
                }),
                p(Z, {
                  variant: "ghost",
                  class: "sm:min-w-36 sm:flex-1",
                  onClick: z[6] || (z[6] = (J) => d.value = "changes-requested")
                }, {
                  default: w(() => [
                    R(s(e(n)("Request changes", "طلب تعديلات")), 1)
                  ]),
                  _: 1
                }),
                p(Z, {
                  variant: "danger-soft",
                  class: "sm:min-w-36 sm:flex-1",
                  onClick: z[7] || (z[7] = (J) => d.value = "rejected")
                }, {
                  default: w(() => [
                    p(e($e), {
                      size: 16,
                      "aria-hidden": "true"
                    }),
                    R(s(e(n)("Reject", "رفض")), 1)
                  ]),
                  _: 1
                })
              ]))
            ];
          }),
          _: 1
        }, 8, ["class"]),
        p(Te, {
          toasts: e(C),
          lang: e(r),
          onDismiss: e($)
        }, null, 8, ["toasts", "lang", "onDismiss"])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), fc = { class: "grid gap-5" }, pc = { class: "grid gap-5 lg:grid-cols-3" }, hc = { class: "gui-eyebrow" }, bc = {
  class: "flex flex-wrap items-center gap-3 border-t pt-4",
  style: { "border-color": "var(--gui-line)" }
}, yc = { class: "text-sm font-bold gui-muted" }, Ym = /* @__PURE__ */ Q({
  __name: "StatusBadgeShowcase",
  props: {
    lang: {},
    locale: {},
    dir: {}
  },
  setup(t) {
    const v = t, { lang: i, tr: u } = se(v), c = [
      ["paid", "pending", "overdue", "shipped"],
      ["approved", "in-review", "rejected", "draft"],
      ["active", "partial", "failed", "new"]
    ], r = ["soft", "solid", "dot"];
    return (n, d) => (l(), q(ne, {
      lang: e(i),
      dir: t.dir
    }, {
      default: w(() => [
        a("div", fc, [
          a("div", pc, [
            (l(), o(O, null, N(r, (f) => a("div", {
              key: f,
              class: "grid gap-2.5"
            }, [
              a("p", hc, s(f === "soft" ? e(u)("Soft pill", "خفيف") : f === "solid" ? e(u)("Solid pill", "مملوء") : e(u)("Dot", "نقطة")), 1),
              (l(), o(O, null, N(c, (g, y) => a("div", {
                key: y,
                class: "flex flex-wrap items-center gap-2"
              }, [
                (l(!0), o(O, null, N(g, (b) => (l(), q(ze, {
                  key: b,
                  status: b,
                  lang: e(i),
                  variant: f,
                  pulse: b === "pending" || b === "partial",
                  icon: f === "soft" && y === 0
                }, null, 8, ["status", "lang", "variant", "pulse", "icon"]))), 128))
              ])), 64))
            ])), 64))
          ]),
          a("div", bc, [
            a("span", yc, s(e(u)("Click to change:", "اضغط للتغيير:")), 1),
            p(ot, {
              lang: e(i),
              "model-value": "in-review"
            }, null, 8, ["lang"]),
            p(ot, {
              lang: e(i),
              "model-value": "paid",
              variant: "solid",
              options: ["pending", "partial", "paid", "overdue", "cancelled"]
            }, null, 8, ["lang"])
          ])
        ])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), xc = { class: "gui-eyebrow px-3 pb-1 pt-2" }, kc = { class: "text-[15px] font-bold" }, $c = { class: "text-[13px] gui-muted" }, wc = { class: "grid gap-2" }, Cc = { class: "gui-eyebrow" }, _c = { class: "grid gap-2" }, Sc = { class: "gui-eyebrow" }, Dc = ["aria-label"], zc = ["aria-checked", "tabindex", "onClick"], Ac = { class: "text-[11px] font-medium leading-snug opacity-80" }, Mc = { class: "grid gap-2" }, Ec = { class: "flex items-center gap-2" }, Tc = { class: "gui-eyebrow flex-1" }, Vc = { class: "flex flex-wrap gap-1.5" }, qc = ["data-active", "aria-pressed", "onClick"], Ic = {
  key: 0,
  class: "grid gap-1.5",
  "aria-live": "polite"
}, Fc = { class: "text-[13px] font-bold gui-muted" }, Rc = { class: "flex flex-wrap items-center gap-x-3 gap-y-2" }, Pc = {
  key: 0,
  class: "text-xs gui-muted",
  dir: "ltr"
}, Bc = /* @__PURE__ */ Q({
  __name: "ExportMenu",
  props: {
    lang: {},
    locale: {},
    dir: {},
    rows: {},
    counts: { default: () => ({ filtered: 23, selected: 4, all: 128 }) },
    filename: { default: "orders" },
    variant: { default: "menu" }
  },
  emits: ["export"],
  setup(t, { emit: v }) {
    const i = t, u = v, { lang: c, tr: r } = se(i), n = [
      { key: "id", en: "Order no.", ar: "رقم الطلب" },
      { key: "customer", en: "Customer", ar: "العميل" },
      { key: "phone", en: "Mobile", ar: "الموبايل" },
      { key: "city", en: "City", ar: "المدينة" },
      { key: "items", en: "Items", ar: "المنتجات" },
      { key: "total", en: "Total (EGP)", ar: "الإجمالي (ج.م)" },
      { key: "status", en: "Status", ar: "الحالة" },
      { key: "date", en: "Date", ar: "التاريخ" }
    ], d = j(() => i.rows ?? $t), f = U("csv"), g = U("filtered"), y = U(new Set(n.map((x) => x.key))), b = U(null), C = U(null), S = U(!0), { toasts: $, push: E, dismiss: W } = Ee(), A = j(() => [
      { key: "csv", icon: Oa, en: "CSV", ar: "CSV", hintEn: "Opens in Excel & Sheets", hintAr: "بيفتح في Excel وSheets" },
      { key: "xlsx", icon: ja, en: "Excel", ar: "Excel", hintEn: "Formatted spreadsheet", hintAr: "جدول منسّق" },
      { key: "json", icon: La, en: "JSON", ar: "JSON", hintEn: "For developers / APIs", hintAr: "للمطورين والـAPIs" },
      { key: "pdf", icon: Nt, en: "Print / PDF", ar: "طباعة / PDF", hintEn: "Paper-ready report", hintAr: "تقرير جاهز للطباعة" }
    ]);
    function T() {
      return (g.value === "selected" ? d.value.slice(0, i.counts.selected) : g.value === "filtered" ? d.value.slice(0, Math.min(i.counts.filtered, d.value.length)) : d.value).map((z) => Object.fromEntries(
        n.filter((F) => y.value.has(F.key)).map((F) => [r(F.en, F.ar), z[F.key]])
      ));
    }
    function h(x) {
      b.value = 0;
      const z = Date.now(), F = () => {
        const G = Math.min(100, (Date.now() - z) / 800 * 100);
        if (b.value = G, G < 100) {
          requestAnimationFrame(F);
          return;
        }
        const J = T(), ae = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
        x === "csv" ? nt(`${i.filename}-${ae}.csv`, mt(J), "text/csv;charset=utf-8") : x === "xlsx" ? nt(`${i.filename}-${ae}.xls`, mt(J).replace(/,/g, "	"), "application/vnd.ms-excel") : x === "json" ? nt(`${i.filename}-${ae}.json`, JSON.stringify(J, null, 2), "application/json") : window.print(), b.value = null, C.value = `${i.filename}-${ae}.${x === "pdf" ? "pdf" : x}`, u("export", x, g.value, [...y.value]), E({
          title: r(`Exported ${J.length} rows`, `اتصدّر ${ee(J.length, c.value)} صف`),
          hint: x === "pdf" ? r("Print dialog opened.", "اتفتح حوار الطباعة.") : r("Check your downloads folder.", "شوف مجلد التنزيلات.")
        });
      };
      requestAnimationFrame(F);
    }
    function m(x) {
      var X, B, V;
      if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"].includes(x.key)) return;
      const z = Array.from(x.currentTarget.querySelectorAll('[role="radio"]')), F = z.indexOf(document.activeElement);
      if (F < 0) return;
      x.preventDefault();
      const G = ((X = x.currentTarget.closest("[dir]")) == null ? void 0 : X.getAttribute("dir")) === "rtl", J = x.key === "ArrowDown" ? 1 : x.key === "ArrowUp" ? -1 : x.key === "ArrowRight" ? G ? -1 : 1 : G ? 1 : -1, ae = x.key === "Home" ? 0 : x.key === "End" ? z.length - 1 : (F + J + z.length) % z.length;
      (B = z[ae]) == null || B.focus(), (V = z[ae]) == null || V.click();
    }
    function k(x) {
      const z = new Set(y.value);
      z.has(x) ? z.delete(x) : z.add(x), y.value = z;
    }
    return (x, z) => (l(), q(ne, {
      lang: e(c),
      dir: t.dir,
      class: "min-w-0 max-w-full"
    }, {
      default: w(() => [
        t.variant === "menu" ? (l(), q(je, {
          key: 0,
          label: e(r)("Export", "تصدير")
        }, {
          trigger: w(() => [
            p(Z, {
              variant: "ghost",
              class: "min-h-9! px-2.5! py-0! text-[13px]! font-semibold!",
              loading: b.value !== null
            }, {
              default: w(() => [
                p(e(st), {
                  size: 16,
                  "aria-hidden": "true"
                }),
                R(s(e(r)("Export", "تصدير")), 1)
              ]),
              _: 1
            }, 8, ["loading"])
          ]),
          default: w(({ close: F }) => [
            a("p", xc, s(e(r)(`Export ${t.counts.filtered} filtered rows as`, `صدّر ${e(ee)(t.counts.filtered, e(c))} صف مفلتر كـ`)), 1),
            (l(!0), o(O, null, N(A.value, (G) => (l(), q(ke, {
              key: G.key,
              hint: e(r)(G.hintEn, G.hintAr),
              onClick: (J) => {
                F(), h(G.key);
              }
            }, {
              icon: w(() => [
                (l(), q(pe(G.icon), {
                  size: 17,
                  "aria-hidden": "true"
                }))
              ]),
              default: w(() => [
                R(" " + s(e(r)(G.en, G.ar)), 1)
              ]),
              _: 2
            }, 1032, ["hint", "onClick"]))), 128)),
            z[4] || (z[4] = a("hr", {
              class: "gui-divider",
              style: { margin: ".35rem .4rem" }
            }, null, -1)),
            p(ke, {
              onClick: (G) => {
                F(), g.value = "all", h("csv");
              }
            }, {
              icon: w(() => [
                p(e(Wt), {
                  size: 16,
                  "aria-hidden": "true"
                })
              ]),
              default: w(() => [
                R(" " + s(e(r)(`All ${t.counts.all} rows (CSV)`, `كل الـ${e(ee)(t.counts.all, e(c))} صف (CSV)`)), 1)
              ]),
              _: 1
            }, 8, ["onClick"])
          ]),
          _: 1
        }, 8, ["label"])) : (l(), q(Me, {
          key: 1,
          class: "grid gap-4 p-4"
        }, {
          default: w(() => [
            a("div", null, [
              a("h3", kc, s(e(r)("Export orders", "تصدير الطلبات")), 1),
              a("p", $c, s(e(r)("Arabic headers, UTF-8 — Excel won't mangle the text.", "عناوين عربي بـUTF-8 — Excel مش هيبوّظ النص.")), 1)
            ]),
            a("div", wc, [
              a("p", Cc, s(e(r)("Scope", "النطاق")), 1),
              p(Ct, {
                modelValue: g.value,
                "onUpdate:modelValue": z[0] || (z[0] = (F) => g.value = F),
                class: "[&>button]:min-h-9! [&>button]:px-2.5! [&>button]:py-1! [&>button]:font-semibold!",
                label: e(r)("Export scope", "نطاق التصدير"),
                options: [
                  { value: "filtered", label: `${e(r)("Filtered", "المفلترة")} (${e(ee)(t.counts.filtered, e(c))})` },
                  { value: "selected", label: `${e(r)("Selected", "المحددة")} (${e(ee)(t.counts.selected, e(c))})` },
                  { value: "all", label: `${e(r)("Everything", "الكل")} (${e(ee)(t.counts.all, e(c))})` }
                ]
              }, null, 8, ["modelValue", "label", "options"])
            ]),
            a("div", _c, [
              a("p", Sc, s(e(r)("Format", "الصيغة")), 1),
              a("div", {
                class: "grid grid-cols-2 gap-2 sm:grid-cols-4",
                role: "radiogroup",
                "aria-label": e(r)("Export format", "صيغة التصدير"),
                onKeydown: m
              }, [
                (l(!0), o(O, null, N(A.value, (F) => (l(), o("button", {
                  key: F.key,
                  type: "button",
                  role: "radio",
                  "aria-checked": f.value === F.key,
                  class: "relative grid min-h-[4.5rem] place-items-center content-center gap-0.5 rounded-[.75rem] border px-2 py-2.5 text-[13px] font-semibold transition-colors",
                  tabindex: f.value === F.key ? 0 : -1,
                  style: P(f.value === F.key ? { borderColor: "var(--gui-brand)", background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)" } : { borderColor: "var(--gui-line)", background: "var(--gui-surface)", color: "var(--gui-muted)" }),
                  onClick: (G) => f.value = F.key
                }, [
                  (l(), q(pe(F.icon), {
                    size: 17,
                    "aria-hidden": "true"
                  })),
                  R(s(e(r)(F.en, F.ar)) + " ", 1),
                  a("span", Ac, s(e(r)(F.hintEn, F.hintAr)), 1)
                ], 12, zc))), 128))
              ], 40, Dc)
            ]),
            a("div", Mc, [
              a("div", Ec, [
                a("span", Tc, s(e(r)("Columns", "الأعمدة")), 1),
                a("button", {
                  type: "button",
                  class: "inline-flex min-h-8 items-center text-[13px] font-semibold underline underline-offset-2",
                  style: { color: "var(--gui-brand-strong)" },
                  onClick: z[1] || (z[1] = (F) => y.value = y.value.size === n.length ? /* @__PURE__ */ new Set(["id", "customer", "total", "status"]) : new Set(n.map((G) => G.key)))
                }, s(y.value.size === n.length ? e(r)("Essentials only", "الأساسية بس") : e(r)("Select all", "حدّد الكل")), 1)
              ]),
              a("div", Vc, [
                (l(), o(O, null, N(n, (F) => a("button", {
                  key: F.key,
                  type: "button",
                  class: "gui-chip min-h-8! gap-1.5! px-2.5! py-0.5! text-[13px]! font-semibold! max-sm:min-h-9!",
                  "data-active": y.value.has(F.key),
                  "aria-pressed": y.value.has(F.key),
                  onClick: (G) => k(F.key)
                }, [
                  y.value.has(F.key) ? (l(), q(e(Le), {
                    key: 0,
                    size: 13,
                    "aria-hidden": "true"
                  })) : D("", !0),
                  R(s(e(r)(F.en, F.ar)), 1)
                ], 8, qc)), 64))
              ])
            ]),
            b.value !== null ? (l(), o("div", Ic, [
              a("span", Fc, s(e(r)("Preparing your file…", "بنجهّز الملف…")), 1),
              p(ct, {
                value: b.value,
                label: e(r)("Export progress", "تقدم التصدير")
              }, null, 8, ["value", "label"])
            ])) : D("", !0),
            a("div", Rc, [
              p(Z, {
                class: "min-h-9! px-2.5! py-0! text-[13px]! font-semibold! min-h-10!",
                loading: b.value !== null,
                disabled: !y.value.size,
                onClick: z[2] || (z[2] = (F) => h(f.value))
              }, {
                default: w(() => [
                  p(e(st), {
                    size: 16,
                    "aria-hidden": "true"
                  }),
                  R(" " + s(e(r)(`Download ${t.counts[g.value]} rows`, `نزّل ${e(ee)(t.counts[g.value], e(c))} صف`)), 1)
                ]),
                _: 1
              }, 8, ["loading", "disabled"]),
              p(De, {
                modelValue: S.value,
                "onUpdate:modelValue": z[3] || (z[3] = (F) => S.value = F),
                label: e(r)("Email me a copy", "ابعتلي نسخة بالإيميل")
              }, null, 8, ["modelValue", "label"]),
              C.value ? (l(), o("span", Pc, s(C.value), 1)) : D("", !0)
            ])
          ]),
          _: 1
        })),
        p(Te, {
          toasts: e($),
          lang: e(c),
          onDismiss: e(W)
        }, null, 8, ["toasts", "lang", "onDismiss"])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Uc = { key: 1 }, Oc = ["aria-label"], jc = { class: "gui-num" }, Lc = {
  key: 0,
  class: "mt-0.5 text-[13px] font-semibold leading-snug gui-muted"
}, Gc = ["points", "fill"], Nc = ["points", "stroke"], Kc = /* @__PURE__ */ Q({
  __name: "StatCard",
  props: {
    lang: {},
    locale: {},
    dir: {},
    label: {},
    value: {},
    delta: {},
    hint: {},
    icon: {},
    spark: {},
    variant: { default: "plain" }
  },
  emits: ["click"],
  setup(t) {
    const v = t, { lang: i } = se(v), u = j(() => {
      var n;
      if (!((n = v.spark) != null && n.length)) return "";
      const c = Math.max(...v.spark), r = Math.min(...v.spark);
      return v.spark.map((d, f) => `${f / Math.max(v.spark.length - 1, 1) * 100},${30 - (d - r) / Math.max(c - r, 1) * 26}`).join(" ");
    });
    return (c, r) => (l(), q(ne, {
      lang: e(i),
      dir: t.dir,
      class: "h-full"
    }, {
      default: w(() => [
        (l(), q(pe(c.$attrs.onClick ? "button" : "div"), {
          type: c.$attrs.onClick ? "button" : void 0,
          class: le(["gui-card flex h-full w-full text-start transition-transform", t.variant === "compact" ? "items-center gap-3 p-4" : "flex-col p-5", c.$attrs.onClick && "cursor-pointer hover:-translate-y-0.5"]),
          style: P(t.variant === "gradient" ? { background: "linear-gradient(135deg,var(--gui-brand),color-mix(in srgb,var(--gui-brand) 72%,black))", color: "var(--gui-brand-ink)", borderColor: "transparent" } : void 0),
          onClick: r[0] || (r[0] = (n) => c.$emit("click"))
        }, {
          default: w(() => [
            a("div", {
              class: le(t.variant === "compact" ? "contents" : "flex items-start justify-between gap-3")
            }, [
              t.icon ? (l(), o("span", {
                key: 0,
                class: "order-1 grid size-10 flex-none place-items-center",
                style: P([{ "border-radius": "var(--radius-md)" }, t.variant === "gradient" ? { background: "rgb(255 255 255/.18)" } : { background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)" }])
              }, [
                (l(), q(pe(t.icon), {
                  size: 19,
                  "aria-hidden": "true"
                }))
              ], 4)) : t.variant !== "compact" ? (l(), o("span", Uc)) : D("", !0),
              t.delta !== void 0 ? (l(), o("span", {
                key: 2,
                class: "order-3 inline-flex flex-none items-center gap-1 px-2.5 py-1 text-xs font-extrabold",
                style: P([{ "border-radius": "var(--chip-radius,999px)" }, t.variant === "gradient" ? { background: "rgb(255 255 255/.2)" } : t.delta >= 0 ? { background: "var(--gui-success-soft)", color: "var(--gui-success)" } : { background: "var(--gui-danger-soft)", color: "var(--gui-danger)" }]),
                role: "img",
                "aria-label": `${t.delta >= 0 ? e(i) === "ar" ? "زيادة" : "Up" : e(i) === "ar" ? "نقصان" : "Down"} ${e(Oe)(Math.abs(t.delta), e(i))}`
              }, [
                t.delta >= 0 ? (l(), q(e(Ga), {
                  key: 0,
                  size: 13,
                  "aria-hidden": "true"
                })) : (l(), q(e(Na), {
                  key: 1,
                  size: 13,
                  "aria-hidden": "true"
                })),
                a("span", jc, s(e(Oe)(Math.abs(t.delta), e(i))), 1)
              ], 12, Oc)) : D("", !0)
            ], 2),
            a("div", {
              class: le(t.variant === "compact" ? "order-2 min-w-0 flex-1" : "contents")
            }, [
              a("p", {
                class: le(["break-words text-sm font-bold leading-snug", [t.variant === "compact" ? "" : "mt-3", t.variant === "gradient" ? "opacity-85" : "gui-muted"]])
              }, s(t.label), 3),
              a("p", {
                class: le(["gui-num gui-stat-value break-words font-extrabold", t.variant === "compact" ? "text-xl leading-tight" : "text-[26px] leading-snug"]),
                style: { "unicode-bidi": "isolate" }
              }, s(t.value), 3),
              t.hint && t.variant === "compact" ? (l(), o("p", Lc, s(t.hint), 1)) : D("", !0)
            ], 2),
            t.spark && t.spark.length > 1 ? (l(), o("svg", {
              key: 0,
              viewBox: "0 0 100 32",
              class: le(t.variant === "compact" ? "hidden h-8 w-20 shrink-0 sm:block" : "mt-auto h-9 w-full pt-3"),
              preserveAspectRatio: "none",
              "aria-hidden": "true"
            }, [
              a("polygon", {
                points: `0,32 ${u.value} 100,32`,
                fill: t.variant === "gradient" ? "rgb(255 255 255/.16)" : "color-mix(in srgb,var(--gui-brand) 13%,transparent)"
              }, null, 8, Gc),
              a("polyline", {
                points: u.value,
                fill: "none",
                "stroke-width": "2.5",
                "stroke-linecap": "round",
                "vector-effect": "non-scaling-stroke",
                stroke: t.variant === "gradient" ? "rgb(255 255 255/.9)" : "var(--gui-brand)"
              }, null, 8, Nc)
            ], 2)) : D("", !0),
            t.hint && t.variant !== "compact" ? (l(), o("p", {
              key: 1,
              class: le(["mt-2 text-[13px] font-semibold leading-snug", t.variant === "gradient" ? "opacity-85" : "gui-muted"])
            }, s(t.hint), 3)) : D("", !0)
          ]),
          _: 1
        }, 8, ["type", "class", "style"]))
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Wc = {
  key: 0,
  class: "py-10 text-center text-sm font-semibold gui-muted"
}, Hc = {
  key: 1,
  class: "grid gap-3"
}, Yc = {
  key: 0,
  class: "flex flex-1 flex-wrap items-center gap-5"
}, Jc = ["aria-label"], Xc = ["stroke", "stroke-dasharray", "stroke-dashoffset", "opacity", "onMouseenter"], Qc = {
  x: "21",
  y: "20",
  "text-anchor": "middle",
  "font-size": "6.5",
  "font-weight": "800",
  fill: "var(--gui-ink)"
}, Zc = {
  x: "21",
  y: "25.5",
  "text-anchor": "middle",
  "font-size": "3.4",
  fill: "var(--gui-muted)"
}, ev = {
  class: "grid min-w-44 flex-1 gap-0.5 text-sm",
  style: { "list-style": "none", margin: "0", padding: "0" }
}, tv = ["onMouseenter", "onFocus"], av = ["title"], lv = { class: "gui-num" }, nv = { class: "gui-num text-xs gui-muted" }, sv = ["aria-label"], iv = ["y1", "y2"], ov = ["points"], rv = ["points"], uv = ["aria-label"], dv = {
  "aria-hidden": "true",
  class: "pointer-events-none absolute inset-x-0 bottom-0 top-6 grid"
}, cv = ["onMouseenter"], vv = {
  key: 2,
  class: "pointer-events-none absolute inset-0 flex"
}, gv = ["onMouseenter"], mv = {
  key: 2,
  class: "flex gap-2 text-center text-[11px] font-bold gui-muted"
}, fv = ["title"], pv = /* @__PURE__ */ Q({
  __name: "Chart",
  props: {
    lang: {},
    locale: {},
    dir: {},
    type: { default: "bar" },
    data: {},
    height: { default: 180 },
    format: {}
  },
  setup(t) {
    const v = t, { lang: i, tr: u } = se(v), c = U(null), r = (C) => {
      var S;
      return ((S = v.format) == null ? void 0 : S.call(v, C)) ?? ee(C, i.value);
    }, n = j(() => Math.max(...v.data.map((C) => Math.max(C.value, 0)), 1)), d = j(() => v.data.reduce((C, S) => C + S.value, 0) || 1), f = ["var(--gui-brand)", "#0369a1", "#b45309", "#6d28d9", "#be185d", "#15803d"], g = (C, S) => C.color ?? f[S % f.length], y = j(() => v.data.map((C, S) => {
      const $ = S / Math.max(v.data.length - 1, 1) * 100;
      return `${i.value === "ar" ? 100 - $ : $},${96 - C.value / n.value * 88}`;
    }).join(" ")), b = j(() => {
      let C = 0;
      return v.data.map((S, $) => {
        const E = S.value / d.value, W = { d: S, i: $, dash: `${E * 100} ${100 - E * 100}`, offset: 25 - C * 100 };
        return C += E, W;
      });
    });
    return (C, S) => (l(), q(ne, {
      lang: e(i),
      dir: t.dir
    }, {
      default: w(() => [
        t.data.length ? (l(), o("div", Hc, [
          t.type === "donut" ? (l(), o("div", Yc, [
            (l(), o("svg", {
              viewBox: "0 0 42 42",
              class: "h-auto max-w-full shrink-0",
              style: P({ width: `${t.height}px` }),
              role: "img",
              "aria-label": t.data.map(($) => `${$.label}: ${r($.value)}`).join("، ")
            }, [
              S[5] || (S[5] = a("circle", {
                cx: "21",
                cy: "21",
                r: "15.9",
                fill: "none",
                stroke: "var(--gui-line)",
                "stroke-width": "5"
              }, null, -1)),
              (l(!0), o(O, null, N(b.value, ($) => (l(), o("circle", {
                key: $.i,
                cx: "21",
                cy: "21",
                r: "15.9",
                fill: "none",
                stroke: g($.d, $.i),
                "stroke-width": "5",
                "stroke-dasharray": $.dash,
                "stroke-dashoffset": $.offset,
                opacity: c.value === null || c.value === $.i ? 1 : 0.35,
                class: "cursor-pointer transition-opacity",
                onMouseenter: (E) => c.value = $.i,
                onMouseleave: S[0] || (S[0] = (E) => c.value = null)
              }, [
                a("title", null, s($.d.label) + ": " + s(r($.d.value)), 1)
              ], 40, Xc))), 128)),
              a("text", Qc, s(c.value !== null ? r(t.data[c.value].value) : r(d.value)), 1),
              a("text", Zc, s(c.value !== null ? t.data[c.value].label.length > 16 ? `${t.data[c.value].label.slice(0, 15)}…` : t.data[c.value].label : e(u)("Total", "الإجمالي")), 1)
            ], 12, Jc)),
            a("ul", ev, [
              (l(!0), o(O, null, N(t.data, ($, E) => (l(), o("li", {
                key: $.label
              }, [
                a("button", {
                  type: "button",
                  class: "flex min-h-11 w-full items-center gap-2 rounded-lg px-2 text-start transition-colors",
                  style: P({ background: c.value === E ? "var(--gui-surface-2)" : "transparent" }),
                  onMouseenter: (W) => c.value = E,
                  onMouseleave: S[1] || (S[1] = (W) => c.value = null),
                  onFocus: (W) => c.value = E,
                  onBlur: S[2] || (S[2] = (W) => c.value = null)
                }, [
                  a("span", {
                    class: "gui-dot",
                    style: P({ background: g($, E) }),
                    "aria-hidden": "true"
                  }, null, 4),
                  a("span", {
                    class: "min-w-0 flex-1 truncate font-semibold",
                    title: $.label
                  }, s($.label), 9, av),
                  a("strong", lv, s(r($.value)), 1),
                  a("span", nv, s(e(Oe)(Math.round($.value / d.value * 100), e(i))), 1)
                ], 44, tv)
              ]))), 128))
            ])
          ])) : (l(), o("div", {
            key: 1,
            class: "relative",
            style: P({ height: `${t.height}px` })
          }, [
            t.type === "line" ? (l(), o("svg", {
              key: 0,
              viewBox: "0 0 100 100",
              preserveAspectRatio: "none",
              class: "h-full w-full",
              role: "img",
              "aria-label": t.data.map(($) => `${$.label}: ${r($.value)}`).join("، ")
            }, [
              (l(), o(O, null, N([25, 50, 75], ($) => a("line", {
                key: $,
                x1: "0",
                y1: $,
                x2: "100",
                y2: $,
                stroke: "var(--gui-line)",
                "stroke-width": "0.4",
                "stroke-dasharray": "2 2",
                "vector-effect": "non-scaling-stroke"
              }, null, 8, iv)), 64)),
              a("polygon", {
                points: `${e(i) === "ar" ? 100 : 0},100 ${y.value} ${e(i) === "ar" ? 0 : 100},100`,
                fill: "color-mix(in srgb,var(--gui-brand) 14%,transparent)"
              }, null, 8, ov),
              a("polyline", {
                points: y.value,
                fill: "none",
                stroke: "var(--gui-brand)",
                "stroke-width": "2.2",
                "stroke-linecap": "round",
                "vector-effect": "non-scaling-stroke"
              }, null, 8, rv)
            ], 8, sv)) : (l(), o("div", {
              key: 1,
              class: "relative flex h-full items-end gap-2",
              role: "img",
              "aria-label": t.data.map(($) => `${$.label}: ${r($.value)}`).join("، ")
            }, [
              a("div", dv, [
                (l(), o(O, null, N(3, ($) => a("span", {
                  key: $,
                  class: "border-t border-dashed",
                  style: { "border-color": "var(--gui-line)" }
                })), 64))
              ]),
              (l(!0), o(O, null, N(t.data, ($, E) => (l(), o("div", {
                key: $.label,
                class: "relative flex h-full min-w-0 flex-1 cursor-pointer flex-col items-center justify-end gap-1",
                onMouseenter: (W) => c.value = E,
                onMouseleave: S[3] || (S[3] = (W) => c.value = null)
              }, [
                a("span", {
                  class: "gui-num rounded-md px-1.5 py-0.5 text-[11px] font-extrabold transition-all",
                  style: P(c.value === E ? { background: "var(--gui-ink)", color: "var(--gui-bg)" } : { color: "var(--gui-muted)" })
                }, s(r($.value)), 5),
                a("div", {
                  class: "w-full max-w-14 transition-all duration-500",
                  style: P({
                    height: `${Math.max($.value, 0) / n.value * 78}%`,
                    minHeight: "4px",
                    borderRadius: "var(--radius-sm) var(--radius-sm) 2px 2px",
                    background: $.color ?? (c.value === E ? "var(--gui-brand-strong)" : "var(--gui-brand)"),
                    opacity: c.value === null || c.value === E ? 1 : 0.4
                  })
                }, null, 4)
              ], 40, cv))), 128))
            ], 8, uv)),
            t.type === "line" ? (l(), o("div", vv, [
              (l(!0), o(O, null, N(t.data, ($, E) => (l(), o("div", {
                key: $.label,
                class: "pointer-events-auto relative flex-1 cursor-pointer",
                onMouseenter: (W) => c.value = E,
                onMouseleave: S[4] || (S[4] = (W) => c.value = null)
              }, [
                c.value === E ? (l(), o("span", {
                  key: 0,
                  class: "gui-num absolute start-1/2 -translate-x-1/2 rounded-md px-1.5 py-0.5 text-[11px] font-extrabold rtl:translate-x-1/2",
                  style: P({ top: `max(0px, calc(${(1 - Math.max($.value, 0) / n.value) * 88}% - 1.6rem))`, background: "var(--gui-ink)", color: "var(--gui-bg)" })
                }, s(r($.value)), 5)) : D("", !0)
              ], 40, gv))), 128))
            ])) : D("", !0)
          ], 4)),
          t.type !== "donut" ? (l(), o("div", mv, [
            (l(!0), o(O, null, N(t.data, ($) => (l(), o("span", {
              key: $.label,
              class: "min-w-0 flex-1 truncate",
              title: $.label
            }, s($.label), 9, fv))), 128))
          ])) : D("", !0)
        ])) : (l(), o("p", Wc, s(e(u)("No data to chart yet.", "لسه مفيش بيانات للرسم.")), 1))
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), hv = { class: "gui-card p-4" }, bv = { class: "mb-3 flex items-center gap-2" }, yv = { class: "min-w-0 flex-1 truncate font-extrabold" }, xv = ["aria-label"], kv = ["aria-label"], $v = ["aria-label"], wv = { key: 0 }, Cv = ["disabled", "data-day", "tabindex", "aria-label", "aria-current", "aria-pressed", "onClick"], _v = {
  key: 0,
  class: "absolute bottom-1 flex gap-0.5",
  "aria-hidden": "true"
}, Sv = /* @__PURE__ */ Q({
  __name: "Calendar",
  props: /* @__PURE__ */ ie({
    lang: {},
    locale: {},
    dir: {},
    events: { default: () => ({}) },
    min: {},
    max: {}
  }, {
    modelValue: { default: () => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) },
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ ie(["change"], ["update:modelValue"]),
  setup(t, { emit: v }) {
    const i = t, u = ue(t, "modelValue"), c = v, { lang: r, tr: n } = se(i), d = (h) => `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, "0")}-${String(h.getDate()).padStart(2, "0")}`, f = U((() => {
      const h = /* @__PURE__ */ new Date(`${u.value}T12:00:00`);
      return new Date(h.getFullYear(), h.getMonth(), 1);
    })()), g = j(() => new Intl.DateTimeFormat(r.value === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { month: "long", year: "numeric" }).format(f.value)), y = j(() => r.value === "ar" ? 6 : 1), b = j(() => Array.from({ length: 7 }, (h, m) => new Intl.DateTimeFormat(r.value === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { weekday: "short" }).format(new Date(2026, 11, 13 + (y.value + m) % 7)))), C = j(() => {
      const h = f.value, m = (h.getDay() - y.value + 7) % 7;
      return [
        ...Array.from({ length: m }, () => null),
        ...Array.from(
          { length: new Date(h.getFullYear(), h.getMonth() + 1, 0).getDate() },
          (k, x) => new Date(h.getFullYear(), h.getMonth(), x + 1)
        )
      ];
    }), S = d(/* @__PURE__ */ new Date()), $ = (h) => {
      const m = Ye(h, r.value, { weekday: "long", day: "numeric", month: "long", year: "numeric" }), k = i.events[d(h)];
      return k ? `${m} — ${n(`${k} events`, `${ee(k, r.value)} حدث`)}` : m;
    };
    function E(h) {
      const m = h.target.closest("[data-day]");
      if (!m) return;
      const k = r.value === "ar", x = h.key === "ArrowRight" ? k ? -1 : 1 : h.key === "ArrowLeft" ? k ? 1 : -1 : h.key === "ArrowDown" ? 7 : h.key === "ArrowUp" ? -7 : h.key === "PageDown" ? 30 : h.key === "PageUp" ? -30 : h.key === "Home" ? -(((/* @__PURE__ */ new Date(`${m.dataset.day}T12:00:00`)).getDay() - y.value + 7) % 7) : h.key === "End" ? 6 - ((/* @__PURE__ */ new Date(`${m.dataset.day}T12:00:00`)).getDay() - y.value + 7) % 7 : 0;
      if (!x) return;
      h.preventDefault();
      const z = /* @__PURE__ */ new Date(`${m.dataset.day}T12:00:00`);
      z.setDate(z.getDate() + x), z.getMonth() !== f.value.getMonth() && (f.value = new Date(z.getFullYear(), z.getMonth(), 1)), requestAnimationFrame(() => {
        var F, G;
        return (G = (F = m.closest("[role='grid']")) == null ? void 0 : F.querySelector(`[data-day="${d(z)}"]:not([disabled])`)) == null ? void 0 : G.focus();
      });
    }
    function W(h) {
      u.value = d(h), c("change", u.value);
    }
    function A() {
      const h = /* @__PURE__ */ new Date();
      f.value = new Date(h.getFullYear(), h.getMonth(), 1), W(h);
    }
    const T = (h) => {
      const m = d(h);
      return !!(i.min && m < i.min || i.max && m > i.max);
    };
    return (h, m) => (l(), q(ne, {
      lang: e(r),
      dir: t.dir
    }, {
      default: w(() => [
        a("div", hv, [
          a("div", bv, [
            a("h3", yv, s(g.value), 1),
            p(Z, {
              size: "sm",
              variant: "soft",
              onClick: A
            }, {
              default: w(() => [
                R(s(e(n)("Today", "النهارده")), 1)
              ]),
              _: 1
            }),
            a("button", {
              type: "button",
              class: "gui-icon-btn",
              style: { width: "2.75rem", height: "2.75rem" },
              "aria-label": e(n)("Previous month", "الشهر اللي قبله"),
              onClick: m[0] || (m[0] = (k) => f.value = new Date(f.value.getFullYear(), f.value.getMonth() - 1, 1))
            }, [
              p(e(ut), {
                size: 17,
                "aria-hidden": "true",
                class: "rtl:rotate-180"
              })
            ], 8, xv),
            a("button", {
              type: "button",
              class: "gui-icon-btn",
              style: { width: "2.75rem", height: "2.75rem" },
              "aria-label": e(n)("Next month", "الشهر اللي بعده"),
              onClick: m[1] || (m[1] = (k) => f.value = new Date(f.value.getFullYear(), f.value.getMonth() + 1, 1))
            }, [
              p(e(dt), {
                size: 17,
                "aria-hidden": "true",
                class: "rtl:rotate-180"
              })
            ], 8, kv)
          ]),
          a("div", {
            class: "grid grid-cols-7 gap-1 text-center",
            role: "grid",
            "aria-label": g.value,
            onKeydown: E
          }, [
            (l(!0), o(O, null, N(b.value, (k, x) => (l(), o("span", {
              key: x,
              class: "py-1 text-[11px] font-extrabold gui-faint",
              "aria-hidden": "true"
            }, s(k), 1))), 128)),
            (l(!0), o(O, null, N(C.value, (k, x) => (l(), o(O, { key: x }, [
              k ? (l(), o("button", {
                key: 1,
                type: "button",
                disabled: T(k),
                "data-day": d(k),
                tabindex: u.value === d(k) || d(k) === e(S) && !C.value.some((z) => z && d(z) === u.value) || k.getDate() === 1 && !C.value.some((z) => z && (d(z) === u.value || d(z) === e(S))) ? 0 : -1,
                class: "gui-num relative grid h-11 place-items-center text-sm font-bold transition-all enabled:hover:-translate-y-px disabled:opacity-30",
                style: P([{ "border-radius": "var(--radius-md)" }, u.value === d(k) ? { background: "var(--gui-brand)", color: "var(--gui-brand-ink)", boxShadow: d(k) === e(S) ? "inset 0 0 0 2px var(--gui-brand-ink)" : void 0 } : d(k) === e(S) ? { background: "var(--gui-accent-soft)", color: "var(--gui-ink)", boxShadow: "inset 0 0 0 2px var(--gui-accent)" } : void 0]),
                "aria-label": $(k),
                "aria-current": d(k) === e(S) ? "date" : void 0,
                "aria-pressed": u.value === d(k),
                onClick: (z) => W(k)
              }, [
                R(s(e(ee)(k.getDate(), e(r))) + " ", 1),
                t.events[d(k)] ? (l(), o("span", _v, [
                  (l(!0), o(O, null, N(Math.min(t.events[d(k)], 3), (z) => (l(), o("span", {
                    key: z,
                    class: "size-1 rounded-full",
                    style: P({ background: u.value === d(k) ? "var(--gui-brand-ink)" : "var(--gui-accent)" })
                  }, null, 4))), 128))
                ])) : D("", !0)
              ], 12, Cv)) : (l(), o("span", wv))
            ], 64))), 128))
          ], 40, $v)
        ])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Dv = ["id", "aria-selected", "aria-controls", "tabindex", "onClick", "onKeydown"], zv = ["id", "aria-labelledby"], Av = /* @__PURE__ */ Q({
  __name: "Tabs",
  props: /* @__PURE__ */ ie({
    lang: {},
    locale: {},
    dir: {},
    tabs: {},
    variant: { default: "pills" }
  }, {
    modelValue: { default: "" },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const v = t, i = ue(t, "modelValue"), { lang: u } = se(v);
    !i.value && v.tabs.length && (i.value = v.tabs[0].id);
    const c = U([]), r = Ce();
    function n(d, f) {
      var b;
      const g = u.value === "ar";
      let y = null;
      if (d.key === "ArrowRight" ? y = f + (g ? -1 : 1) : d.key === "ArrowLeft" ? y = f + (g ? 1 : -1) : d.key === "Home" ? y = 0 : d.key === "End" && (y = v.tabs.length - 1), y !== null) {
        d.preventDefault();
        const C = (y + v.tabs.length) % v.tabs.length;
        i.value = v.tabs[C].id, (b = c.value[C]) == null || b.focus();
      }
    }
    return (d, f) => (l(), q(ne, {
      lang: e(u),
      dir: t.dir
    }, {
      default: w(() => [
        a("div", null, [
          a("div", {
            role: "tablist",
            class: le(t.variant === "pills" ? "gui-nav-scroll flex max-w-full gap-2 pb-0.5" : t.variant === "boxed" ? "gui-nav-scroll inline-flex max-w-full gap-1 border p-1" : "gui-nav-scroll flex max-w-full gap-1 border-b"),
            style: P(t.variant === "underline" ? { borderColor: "var(--gui-line)" } : t.variant === "boxed" ? { background: "var(--gui-surface-2)", borderColor: "var(--gui-line)", borderRadius: "calc(var(--chip-radius,999px) + 4px)" } : void 0)
          }, [
            (l(!0), o(O, null, N(t.tabs, (g, y) => (l(), o("button", {
              id: `${e(r)}-tab-${g.id}`,
              key: g.id,
              ref_for: !0,
              ref_key: "buttons",
              ref: c,
              type: "button",
              role: "tab",
              "aria-selected": i.value === g.id,
              "aria-controls": `${e(r)}-panel-${g.id}`,
              tabindex: i.value === g.id ? 0 : -1,
              class: le([
                "inline-flex min-h-11 flex-none items-center gap-1.5 whitespace-nowrap px-4 py-2 text-sm font-extrabold transition-all",
                t.variant === "underline" ? "border-b-2" : ""
              ]),
              style: P({
                borderRadius: t.variant === "underline" ? "var(--radius-sm) var(--radius-sm) 0 0" : "var(--chip-radius,999px)",
                ...i.value === g.id ? t.variant === "underline" ? { borderColor: "var(--gui-brand)", color: "var(--gui-brand-strong)" } : t.variant === "pills" ? { background: "var(--gui-brand)", color: "var(--gui-brand-ink)", boxShadow: "0 6px 16px -6px color-mix(in srgb, var(--gui-brand) 60%, transparent)" } : { background: "var(--gui-surface)", color: "var(--gui-ink)", boxShadow: "var(--gui-shadow)" } : t.variant === "pills" ? { background: "var(--gui-surface)", color: "var(--gui-muted)", border: "1px solid var(--gui-line)" } : { color: "var(--gui-muted)", borderColor: "transparent" }
              }),
              onClick: (b) => i.value = g.id,
              onKeydown: (b) => n(b, y)
            }, [
              R(s(g.label) + " ", 1),
              g.badge !== void 0 ? (l(), o("span", {
                key: 0,
                class: "gui-num rounded-full px-2 py-0.5 text-xs font-black",
                style: P(i.value === g.id && t.variant === "pills" ? { background: "rgb(255 255 255/.25)", color: "var(--gui-brand-ink)" } : { background: "var(--gui-accent-soft)", color: "var(--gui-ink)" })
              }, s(e(ee)(g.badge, e(u))), 5)) : D("", !0)
            ], 46, Dv))), 128))
          ], 6),
          (l(!0), o(O, null, N(t.tabs, (g) => oe((l(), o("div", {
            id: `${e(r)}-panel-${g.id}`,
            key: g.id,
            role: "tabpanel",
            "aria-labelledby": `${e(r)}-tab-${g.id}`,
            class: "pt-4"
          }, [
            ce(d.$slots, `tab-${g.id}`, { tab: g })
          ], 8, zv)), [
            [ma, i.value === g.id]
          ])), 128))
        ])
      ]),
      _: 3
    }, 8, ["lang", "dir"]));
  }
}), Mv = { class: "gui-card overflow-hidden" }, Ev = ["id", "aria-expanded", "aria-controls", "onClick"], Tv = {
  key: 0,
  class: "grid size-8 shrink-0 place-items-center rounded-lg",
  style: { background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)" }
}, Vv = { class: "min-w-0 flex-1 break-words" }, qv = ["id", "aria-labelledby", "inert"], Iv = { class: "overflow-hidden" }, Fv = { class: "break-words px-4 pb-5 text-sm leading-[1.8] gui-muted sm:px-5" }, Rv = /* @__PURE__ */ Q({
  __name: "Accordion",
  props: {
    lang: {},
    locale: {},
    dir: {},
    items: {},
    multiple: { type: Boolean, default: !1 },
    defaultOpen: { default: () => [0] }
  },
  setup(t) {
    const v = t, { lang: i } = se(v), u = U(new Set(v.defaultOpen)), c = Ce();
    function r(n) {
      const d = new Set(v.multiple ? u.value : []);
      u.value.has(n) ? d.delete(n) : d.add(n), u.value = d;
    }
    return (n, d) => (l(), q(ne, {
      lang: e(i),
      dir: t.dir
    }, {
      default: w(() => [
        a("div", Mv, [
          (l(!0), o(O, null, N(t.items, (f, g) => (l(), o("div", {
            key: g,
            class: le(g > 0 && "border-t"),
            style: P({ borderColor: "var(--gui-line)", background: u.value.has(g) ? "color-mix(in srgb, var(--gui-brand) 4%, transparent)" : void 0 })
          }, [
            a("button", {
              type: "button",
              id: `${e(c)}-btn-${g}`,
              class: "flex min-h-14 w-full items-center gap-3 px-4 py-4 text-start font-extrabold leading-snug transition-colors hover:bg-[var(--gui-surface-2)] sm:px-5",
              "aria-expanded": u.value.has(g),
              "aria-controls": `${e(c)}-panel-${g}`,
              onClick: (y) => r(g)
            }, [
              f.icon ? (l(), o("span", Tv, [
                (l(), q(pe(f.icon), {
                  size: 16,
                  "aria-hidden": "true"
                }))
              ])) : D("", !0),
              a("span", Vv, s(f.title), 1),
              p(e(tt), {
                size: 17,
                "aria-hidden": "true",
                class: "shrink-0 gui-muted",
                style: P({ transition: "transform .25s", transform: u.value.has(g) ? "rotate(180deg)" : void 0 })
              }, null, 8, ["style"])
            ], 8, Ev),
            a("div", {
              id: `${e(c)}-panel-${g}`,
              role: "region",
              "aria-labelledby": `${e(c)}-btn-${g}`,
              inert: !u.value.has(g) || void 0,
              class: "grid transition-all duration-300",
              style: P({ gridTemplateRows: u.value.has(g) ? "1fr" : "0fr", opacity: u.value.has(g) ? 1 : 0 })
            }, [
              a("div", Iv, [
                a("div", Fv, [
                  ce(n.$slots, `item-${g}`, { item: f }, () => [
                    R(s(f.body), 1)
                  ])
                ])
              ])
            ], 12, qv)
          ], 6))), 128))
        ])
      ]),
      _: 3
    }, 8, ["lang", "dir"]));
  }
}), Pv = ["title"], sa = /* @__PURE__ */ Q({
  __name: "Avatar",
  props: {
    name: {},
    size: { default: 36 },
    ring: { type: Boolean, default: !0 }
  },
  setup(t) {
    const v = t, i = j(() => Jt(v.name)), u = j(() => [...Yt(v.name)].join("‌"));
    return (c, r) => (l(), o("span", {
      "aria-hidden": "true",
      class: "gui-avatar",
      style: P({
        width: `${t.size}px`,
        height: `${t.size}px`,
        fontSize: `${Math.max(t.size * 0.36, 10)}px`,
        lineHeight: 1,
        background: `linear-gradient(135deg,hsl(${i.value} 52% 36%),hsl(${(i.value + 45) % 360} 55% 28%))`,
        boxShadow: t.ring ? "inset 0 0 0 2px rgb(255 255 255/.35), 0 0 0 2px var(--gui-surface)" : "none"
      }),
      title: t.name
    }, s(u.value), 13, Pv));
  }
}), Bv = ["aria-label", "title"], Uv = /* @__PURE__ */ Q({
  __name: "AvatarStack",
  props: {
    lang: {},
    locale: {},
    dir: {},
    names: {},
    max: { default: 4 },
    size: { default: 36 }
  },
  setup(t) {
    const v = t, { lang: i } = se(v), u = j(() => v.names.slice(0, v.max)), c = j(() => v.names.length - u.value.length);
    return (r, n) => (l(), q(ne, {
      lang: e(i),
      dir: t.dir,
      class: "inline-block"
    }, {
      default: w(() => [
        a("span", {
          class: "inline-flex items-center",
          role: "img",
          "aria-label": t.names.join("، "),
          title: t.names.join("، ")
        }, [
          (l(!0), o(O, null, N(u.value, (d, f) => (l(), o("span", {
            key: d + f,
            "aria-hidden": "true",
            class: "transition-transform hover:-translate-y-1",
            style: P({ marginInlineStart: f ? `${-t.size * 0.32}px` : 0, zIndex: u.value.length - f, position: "relative" })
          }, [
            p(sa, {
              name: d,
              size: t.size
            }, null, 8, ["name", "size"])
          ], 4))), 128)),
          c.value > 0 ? (l(), o("span", {
            key: 0,
            "aria-hidden": "true",
            class: "gui-avatar gui-num",
            style: P({ width: `${t.size}px`, height: `${t.size}px`, fontSize: `${t.size * 0.34}px`, marginInlineStart: `${-t.size * 0.32}px`, background: "var(--gui-surface-2)", color: "var(--gui-muted)", border: "1.5px solid var(--gui-line)" })
          }, " +" + s(e(ee)(c.value, e(i))), 5)) : D("", !0)
        ], 8, Bv)
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Ov = { class: "grid place-items-center gap-1" }, jv = ["aria-valuenow", "aria-valuetext", "aria-label"], Lv = ["width", "height"], Gv = ["stroke", "stroke-dasharray"], Nv = { class: "absolute grid place-items-center text-center" }, Kv = {
  key: 0,
  class: "max-w-36 break-words text-center text-sm font-bold leading-snug gui-muted"
}, Wv = /* @__PURE__ */ Q({
  __name: "ProgressRing",
  props: {
    lang: {},
    locale: {},
    dir: {},
    value: {},
    label: {},
    size: { default: 96 },
    color: {}
  },
  setup(t) {
    const v = t, { lang: i } = se(v), u = j(() => Math.max(0, Math.min(100, v.value)));
    return (c, r) => (l(), q(ne, {
      lang: e(i),
      dir: t.dir,
      class: "inline-block"
    }, {
      default: w(() => [
        a("div", Ov, [
          a("div", {
            class: "relative inline-grid place-items-center",
            role: "progressbar",
            "aria-valuenow": Math.round(u.value),
            "aria-valuemin": "0",
            "aria-valuemax": "100",
            "aria-valuetext": e(Oe)(Math.round(u.value), e(i)),
            "aria-label": t.label
          }, [
            (l(), o("svg", {
              width: t.size,
              height: t.size,
              viewBox: "0 0 42 42",
              "aria-hidden": "true"
            }, [
              r[0] || (r[0] = a("circle", {
                cx: "21",
                cy: "21",
                r: "15.9",
                fill: "none",
                stroke: "var(--gui-line)",
                "stroke-width": "4.5"
              }, null, -1)),
              a("circle", {
                cx: "21",
                cy: "21",
                r: "15.9",
                fill: "none",
                stroke: t.color ?? "var(--gui-brand)",
                "stroke-width": "4.5",
                "stroke-linecap": "round",
                "stroke-dasharray": `${u.value} ${100 - u.value}`,
                "stroke-dashoffset": "25",
                style: { transition: "stroke-dasharray .6s cubic-bezier(.22,1,.36,1)" }
              }, null, 8, Gv)
            ], 8, Lv)),
            a("span", Nv, [
              a("strong", {
                class: "gui-num",
                style: P({ fontSize: `${t.size * 0.24}px` })
              }, s(e(Oe)(Math.round(u.value), e(i))), 5)
            ])
          ], 8, jv),
          t.label ? (l(), o("span", Kv, s(t.label), 1)) : D("", !0)
        ])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Hv = { class: "grid gap-1.5" }, Yv = {
  key: 0,
  class: "flex items-baseline justify-between gap-3 text-[13px] font-extrabold"
}, Jv = { class: "min-w-0 break-words" }, Xv = { class: "gui-num gui-muted" }, Qv = ["aria-valuenow", "aria-valuetext", "aria-label"], Zv = /* @__PURE__ */ Q({
  __name: "ProgressBar",
  props: {
    lang: {},
    locale: {},
    dir: {},
    value: {},
    color: {},
    label: {}
  },
  setup(t) {
    const v = t, { lang: i } = se(v), u = j(() => Math.max(0, Math.min(100, v.value)));
    return (c, r) => (l(), q(ne, {
      lang: e(i),
      dir: t.dir
    }, {
      default: w(() => [
        a("div", Hv, [
          t.label ? (l(), o("div", Yv, [
            a("span", Jv, s(t.label), 1),
            a("span", Xv, s(e(Oe)(Math.round(u.value), e(i))), 1)
          ])) : D("", !0),
          a("div", {
            class: "gui-progress",
            role: "progressbar",
            "aria-valuenow": Math.round(u.value),
            "aria-valuemin": "0",
            "aria-valuemax": "100",
            "aria-valuetext": e(Oe)(Math.round(u.value), e(i)),
            "aria-label": t.label
          }, [
            a("i", {
              style: P({ width: `${u.value}%`, background: t.color })
            }, null, 4)
          ], 8, Qv)
        ])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), eg = ["aria-label", "aria-current", "onClick"], tg = {
  key: 1,
  class: "gui-num"
}, ag = {
  key: 0,
  class: "break-words text-xs font-semibold leading-snug gui-muted"
}, lg = /* @__PURE__ */ Q({
  __name: "Stepper",
  props: /* @__PURE__ */ ie({
    lang: {},
    locale: {},
    dir: {},
    steps: {},
    orientation: { default: "horizontal" }
  }, {
    modelValue: { default: 0 },
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ ie(["step"], ["update:modelValue"]),
  setup(t, { emit: v }) {
    const i = t, u = ue(t, "modelValue"), c = v, { lang: r, tr: n } = se(i), d = (g) => `${ee(g + 1, r.value)}/${ee(i.steps.length, r.value)}: ${i.steps[g].label}` + (g < u.value ? n(" (done)", " (خلصت)") : g === u.value ? n(" (current)", " (الحالية)") : "");
    function f(g) {
      u.value = g, c("step", g);
    }
    return (g, y) => (l(), q(ne, {
      lang: e(r),
      dir: t.dir
    }, {
      default: w(() => [
        a("ol", {
          class: le(t.orientation === "horizontal" ? "gui-nav-scroll flex items-start pb-1" : "grid"),
          style: { "list-style": "none", margin: "0", padding: "0" }
        }, [
          (l(!0), o(O, null, N(t.steps, (b, C) => (l(), o("li", {
            key: C,
            class: le(t.orientation === "horizontal" ? "relative min-w-20 flex-1" : "relative pb-6 last:pb-0")
          }, [
            C < t.steps.length - 1 ? (l(), o("span", {
              key: 0,
              "aria-hidden": "true",
              class: le(t.orientation === "horizontal" ? "absolute top-5 h-0.5 w-full" : "absolute bottom-1 start-[19px] top-11 w-0.5"),
              style: P({
                background: C < u.value ? "var(--gui-brand)" : "var(--gui-line)",
                insetInlineStart: t.orientation === "horizontal" ? "50%" : void 0
              })
            }, null, 6)) : D("", !0),
            a("button", {
              type: "button",
              "aria-label": d(C),
              "aria-current": C === u.value ? "step" : void 0,
              class: le(t.orientation === "horizontal" ? "relative z-10 grid min-h-11 w-full justify-items-center gap-2 px-1 text-center" : "relative z-10 flex min-h-11 w-full items-start gap-3 text-start"),
              onClick: (S) => f(C)
            }, [
              a("span", {
                class: "grid size-10 flex-none place-items-center rounded-full text-sm font-black transition-all",
                style: P(C < u.value ? { background: "var(--gui-brand)", color: "var(--gui-brand-ink)" } : C === u.value ? { background: "var(--gui-surface)", color: "var(--gui-brand-strong)", border: "2.5px solid var(--gui-brand)", boxShadow: "0 0 0 5px var(--gui-brand-soft)" } : { background: "var(--gui-surface)", color: "var(--gui-muted)", border: "2px solid var(--gui-line)" })
              }, [
                C < u.value ? (l(), q(e(Le), {
                  key: 0,
                  size: 16,
                  "aria-hidden": "true"
                })) : (l(), o("span", tg, s(e(ee)(C + 1, e(r))), 1))
              ], 4),
              a("span", {
                class: le(t.orientation === "horizontal" ? "grid max-w-28" : "grid pt-1.5")
              }, [
                a("strong", {
                  class: "break-words text-[13px] leading-snug",
                  style: P({ color: C <= u.value ? "var(--gui-ink)" : "var(--gui-muted)" })
                }, s(b.label), 5),
                b.hint ? (l(), o("span", ag, s(b.hint), 1)) : D("", !0)
              ], 2)
            ], 10, eg)
          ], 2))), 128))
        ], 2)
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), ng = {
  class: "pointer-events-none fixed inset-inline-end-4 z-[90] grid w-[min(22rem,calc(100vw-2rem))] gap-2",
  style: { bottom: "max(1rem, env(safe-area-inset-bottom))" },
  "aria-live": "polite"
}, sg = ["role", "onMouseenter", "onMouseleave", "onFocusin", "onFocusout"], ig = { class: "min-w-0 flex-1" }, og = {
  dir: "auto",
  class: "break-words font-extrabold leading-snug"
}, rg = {
  key: 0,
  dir: "auto",
  class: "mt-0.5 break-words text-sm leading-relaxed gui-muted"
}, ug = ["onClick"], dg = ["aria-label", "onClick"], cg = /* @__PURE__ */ Q({
  __name: "ToastViewport",
  props: {
    lang: {},
    locale: {},
    dir: {},
    toasts: {}
  },
  emits: ["dismiss", "pause", "resume"],
  setup(t, { emit: v }) {
    const i = t, u = v, { lang: c, tr: r } = se(i), n = (f) => f === "error" ? kt : f === "info" ? It : Ie, d = (f) => f === "error" ? "var(--gui-danger)" : f === "info" ? "var(--gui-info)" : "var(--gui-success)";
    return (f, g) => (l(), q(ne, {
      lang: e(c),
      dir: t.dir
    }, {
      default: w(() => [
        a("div", ng, [
          (l(!0), o(O, null, N(t.toasts, (y) => (l(), o("div", {
            key: y.id,
            role: y.kind === "error" ? "alert" : "status",
            class: "gui-toast-in pointer-events-auto flex items-start gap-3 rounded-2xl border p-4",
            style: P({ background: "var(--gui-surface)", borderColor: "var(--gui-line)", borderInlineStart: `4px solid ${d(y.kind)}`, boxShadow: "var(--gui-shadow-lg)" }),
            onMouseenter: (b) => u("pause", y.id),
            onMouseleave: (b) => u("resume", y.id),
            onFocusin: (b) => u("pause", y.id),
            onFocusout: (b) => u("resume", y.id)
          }, [
            (l(), q(pe(n(y.kind)), {
              size: 19,
              "aria-hidden": "true",
              class: "mt-0.5 flex-none",
              style: P({ color: d(y.kind) })
            }, null, 8, ["style"])),
            a("div", ig, [
              a("p", og, s(y.title), 1),
              y.body ? (l(), o("p", rg, s(y.body), 1)) : D("", !0),
              y.actionLabel ? (l(), o("button", {
                key: 1,
                type: "button",
                class: "mt-1 inline-flex min-h-11 items-center px-1 text-sm font-extrabold underline underline-offset-2",
                style: { color: "var(--gui-brand-strong)" },
                onClick: (b) => {
                  var C;
                  (C = y.onAction) == null || C.call(y), u("dismiss", y.id);
                }
              }, s(y.actionLabel), 9, ug)) : D("", !0)
            ]),
            a("button", {
              type: "button",
              class: "gui-icon-btn",
              style: { width: "2.75rem", height: "2.75rem" },
              "aria-label": e(r)("Dismiss", "إغلاق"),
              onClick: (b) => u("dismiss", y.id)
            }, [
              p(e($e), {
                size: 16,
                "aria-hidden": "true"
              })
            ], 8, dg)
          ], 44, sg))), 128))
        ])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
});
function Jm(t = 4200) {
  const v = U([]);
  let i = 0;
  const u = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), r = (y) => {
    const b = u.get(y);
    b && clearTimeout(b), u.delete(y), c.delete(y), v.value = v.value.filter((C) => C.id !== y);
  }, n = (y, b) => {
    c.set(y, { left: b, since: Date.now() }), u.set(y, setTimeout(() => r(y), b));
  };
  return { toasts: v, push: (y) => {
    const b = ++i;
    return v.value = [...v.value.slice(-3), { ...y, id: b }], n(b, y.actionLabel ? Math.max(t, 1e4) : t), b;
  }, dismiss: r, pause: (y) => {
    const b = u.get(y), C = c.get(y);
    !b || !C || (clearTimeout(b), u.delete(y), c.set(y, { left: Math.max(0, C.left - (Date.now() - C.since)), since: Date.now() }));
  }, resume: (y) => {
    const b = c.get(y);
    !b || u.has(y) || n(y, Math.max(b.left, 1500));
  } };
}
const vg = { class: "gui-scroll gui-kanban flex items-start gap-3 overflow-x-auto pb-2" }, gg = {
  role: "status",
  class: "sr-only"
}, mg = ["aria-label", "onDragover", "onDrop"], fg = { class: "mb-3 flex items-center gap-2 px-1" }, pg = { class: "min-w-0 flex-1 truncate text-sm font-extrabold" }, hg = { class: "gui-tag gui-num" }, bg = { class: "grid gap-2" }, yg = ["onDragstart"], xg = {
  dir: "auto",
  class: "break-words text-sm font-bold leading-snug"
}, kg = {
  key: 1,
  class: "mt-1 break-words text-[13px] font-semibold gui-muted"
}, $g = { class: "mt-2.5 flex items-center gap-1" }, wg = { class: "ms-auto flex gap-1" }, Cg = ["disabled", "aria-label", "onClick"], _g = ["disabled", "aria-label", "onClick"], Sg = {
  key: 0,
  class: "rounded-xl border border-dashed px-3 py-5 text-center text-[13px] font-bold gui-muted",
  style: { "border-color": "var(--gui-line-strong)" }
}, Dg = {
  key: 0,
  class: "mt-2 grid gap-2"
}, zg = ["onUpdate:modelValue", "placeholder", "aria-label", "onKeydown"], Ag = { class: "flex gap-2" }, Mg = ["disabled", "onClick"], Eg = ["onClick"], Tg = /* @__PURE__ */ Q({
  __name: "Kanban",
  props: /* @__PURE__ */ ie({
    lang: {},
    locale: {},
    dir: {}
  }, {
    modelValue: { required: !0 },
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ ie(["change"], ["update:modelValue"]),
  setup(t, { emit: v }) {
    const i = t, u = ue(t, "modelValue"), c = v, { lang: r, tr: n } = se(i), d = U(null), f = U(null), g = U(null), y = U({}), b = U("");
    function C(A) {
      u.value = A, c("change", A);
    }
    function S(A, T, h) {
      let m;
      const k = u.value.map((x) => ({
        ...x,
        cards: x.cards.filter((z) => z.id === A ? (m = z, !1) : !0)
      }));
      m && C(k.map((x) => {
        if (x.id !== T) return x;
        const z = [...x.cards];
        return z.splice(z.length, 0, m), { ...x, cards: z };
      }));
    }
    function $(A, T) {
      const h = u.value.findIndex((x) => x.cards.some((z) => z.id === A)), m = h + T;
      if (h < 0 || m < 0 || m >= u.value.length) return;
      const k = u.value[h].cards.find((x) => x.id === A);
      S(A, u.value[m].id), b.value = n(
        `Moved “${(k == null ? void 0 : k.title) ?? ""}” to ${u.value[m].title}.`,
        `اتنقلت «${(k == null ? void 0 : k.title) ?? ""}» لـ${u.value[m].title}.`
      );
    }
    function E(A) {
      const T = (y.value[A] ?? "").trim();
      T && (C(u.value.map((h) => h.id === A ? { ...h, cards: [...h.cards, { id: He(), title: T }] } : h)), y.value[A] = "", g.value = null, b.value = n(`Added “${T}”.`, `اتضافت «${T}».`));
    }
    function W(A) {
      d.value && S(d.value, A), d.value = null, f.value = null;
    }
    return (A, T) => (l(), q(ne, {
      lang: e(r),
      dir: t.dir
    }, {
      default: w(() => [
        a("div", vg, [
          a("p", gg, s(b.value), 1),
          (l(!0), o(O, null, N(u.value, (h, m) => (l(), o("section", {
            key: h.id,
            class: "flex flex-none flex-col rounded-[var(--gui-radius)] border p-3 transition-colors",
            style: P({
              background: f.value === h.id ? "var(--gui-brand-soft)" : "var(--gui-surface-2)",
              borderColor: f.value === h.id ? "var(--gui-brand)" : "var(--gui-line)"
            }),
            "aria-label": h.title,
            onDragover: ye((k) => f.value = h.id, ["prevent"]),
            onDragleave: T[3] || (T[3] = (k) => f.value = null),
            onDrop: ye((k) => W(h.id), ["prevent"])
          }, [
            a("header", fg, [
              a("span", {
                class: "gui-dot",
                style: P({ background: h.color ?? "var(--gui-brand)" }),
                "aria-hidden": "true"
              }, null, 4),
              a("h3", pg, s(h.title), 1),
              a("span", hg, s(e(ee)(h.cards.length, e(r))), 1)
            ]),
            a("div", bg, [
              (l(!0), o(O, null, N(h.cards, (k) => {
                var x, z, F, G, J;
                return l(), o("article", {
                  key: k.id,
                  draggable: "true",
                  class: "gui-card cursor-grab p-3.5 transition-shadow hover:shadow-[var(--gui-shadow-lg)] active:cursor-grabbing",
                  style: P({ opacity: d.value === k.id ? 0.45 : 1 }),
                  onDragstart: (ae) => d.value = k.id,
                  onDragend: T[0] || (T[0] = (ae) => {
                    d.value = null, f.value = null;
                  })
                }, [
                  k.tag ? (l(), o("span", {
                    key: 0,
                    class: "gui-tag mb-2",
                    style: P({ background: `color-mix(in srgb, ${h.color ?? "var(--gui-brand)"} 14%, transparent)`, color: h.color ?? "var(--gui-brand-strong)", borderColor: "transparent" })
                  }, s(k.tag), 5)) : D("", !0),
                  a("p", xg, s(k.title), 1),
                  k.meta ? (l(), o("p", kg, s(k.meta), 1)) : D("", !0),
                  a("div", $g, [
                    (x = k.assignees) != null && x.length ? (l(), q(Al, {
                      key: 0,
                      names: k.assignees,
                      size: 24,
                      max: 3
                    }, null, 8, ["names"])) : D("", !0),
                    a("span", wg, [
                      a("button", {
                        type: "button",
                        class: "gui-icon-btn",
                        style: { width: "2.75rem", height: "2.75rem" },
                        disabled: m === 0,
                        "aria-label": e(n)(`Move “${k.title}” to previous column (${((z = u.value[m - 1]) == null ? void 0 : z.title) ?? ""})`, `انقل «${k.title}» للعمود اللي قبله (${((F = u.value[m - 1]) == null ? void 0 : F.title) ?? ""})`),
                        onClick: (ae) => $(k.id, -1)
                      }, [
                        p(e(ut), {
                          size: 16,
                          "aria-hidden": "true",
                          class: "rtl:rotate-180"
                        })
                      ], 8, Cg),
                      a("button", {
                        type: "button",
                        class: "gui-icon-btn",
                        style: { width: "2.75rem", height: "2.75rem" },
                        disabled: m === u.value.length - 1,
                        "aria-label": e(n)(`Move “${k.title}” to next column (${((G = u.value[m + 1]) == null ? void 0 : G.title) ?? ""})`, `انقل «${k.title}» للعمود اللي بعده (${((J = u.value[m + 1]) == null ? void 0 : J.title) ?? ""})`),
                        onClick: (ae) => $(k.id, 1)
                      }, [
                        p(e(dt), {
                          size: 16,
                          "aria-hidden": "true",
                          class: "rtl:rotate-180"
                        })
                      ], 8, _g)
                    ])
                  ])
                ], 44, yg);
              }), 128)),
              h.cards.length ? D("", !0) : (l(), o("p", Sg, s(e(n)("Drop cards here", "اسحب كروت هنا")), 1))
            ]),
            g.value === h.id ? (l(), o("div", Dg, [
              oe(a("input", {
                "onUpdate:modelValue": (k) => y.value[h.id] = k,
                autofocus: "",
                class: "gui-input",
                style: { "font-size": "1rem" },
                placeholder: e(n)("Card title…", "عنوان الكارت…"),
                "aria-label": e(n)("New card title", "عنوان كارت جديد"),
                onKeydown: [
                  be((k) => E(h.id), ["enter"]),
                  T[1] || (T[1] = be((k) => g.value = null, ["escape"]))
                ]
              }, null, 40, zg), [
                [fe, y.value[h.id]]
              ]),
              a("div", Ag, [
                a("button", {
                  type: "button",
                  class: "gui-btn gui-btn-primary gui-btn-sm min-h-11 flex-1",
                  disabled: !(y.value[h.id] ?? "").trim(),
                  onClick: (k) => E(h.id)
                }, s(e(n)("Add", "أضف")), 9, Mg),
                a("button", {
                  type: "button",
                  class: "gui-btn gui-btn-ghost gui-btn-sm min-h-11",
                  onClick: T[2] || (T[2] = (k) => g.value = null)
                }, s(e(n)("Cancel", "إلغاء")), 1)
              ])
            ])) : (l(), o("button", {
              key: 1,
              type: "button",
              class: "mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-extrabold gui-muted transition-colors hover:bg-[var(--gui-surface)]",
              onClick: (k) => g.value = h.id
            }, [
              p(e(Ke), {
                size: 15,
                "aria-hidden": "true"
              }),
              R(s(e(n)("Add card", "كارت جديد")), 1)
            ], 8, Eg))
          ], 44, mg))), 128))
        ])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Vg = { class: "gui-card flex flex-col overflow-hidden" }, qg = {
  class: "flex items-center gap-3 border-b px-4 py-3",
  style: { "border-color": "var(--gui-line)" }
}, Ig = { class: "min-w-0 flex-1" }, Fg = { class: "truncate font-extrabold" }, Rg = {
  key: 0,
  class: "truncate text-[13px] font-semibold gui-muted"
}, Pg = {
  class: "inline-flex items-center gap-1.5 text-xs font-bold",
  style: { color: "var(--gui-success)" }
}, Bg = ["aria-label"], Ug = {
  key: 0,
  class: "py-8 text-center text-sm font-semibold gui-muted"
}, Og = {
  key: 0,
  class: "mb-0.5 text-[13px] font-extrabold",
  style: { color: "var(--gui-brand-strong)" }
}, jg = {
  dir: "auto",
  class: "break-words"
}, Lg = {
  key: 1,
  class: "mt-1 flex items-center justify-end gap-1 text-xs font-semibold opacity-80"
}, Gg = { class: "gui-num" }, Ng = ["aria-label"], Kg = {
  class: "flex gap-1 rounded-2xl px-3.5 py-3",
  style: { background: "var(--gui-surface-2)", border: "1px solid var(--gui-line)" }
}, Wg = {
  key: 0,
  class: "gui-nav-scroll flex gap-1.5 px-4 pb-2"
}, Hg = ["onClick"], Yg = ["placeholder", "aria-label"], Jg = ["disabled", "aria-label"], Xg = { class: "hidden sm:inline" }, Qg = /* @__PURE__ */ Q({
  __name: "Chat",
  props: /* @__PURE__ */ ie({
    lang: {},
    locale: {},
    dir: {},
    title: {},
    subtitle: {},
    quickReplies: { default: () => [] },
    typing: { type: Boolean }
  }, {
    modelValue: { default: () => [] },
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ ie(["send"], ["update:modelValue"]),
  setup(t, { emit: v }) {
    const i = t, u = ue(t, "modelValue"), c = v, { lang: r, tr: n } = se(i), d = U(""), f = U(null), g = U(!0);
    function y() {
      const C = f.value;
      C && (g.value = C.scrollHeight - C.scrollTop - C.clientHeight < 80);
    }
    ge([() => u.value.length, () => i.typing], async () => {
      var $;
      await Ae();
      const C = f.value;
      if (!C || !g.value) return;
      const S = ($ = window.matchMedia) == null ? void 0 : $.call(window, "(prefers-reduced-motion: reduce)").matches;
      C.scrollTo({ top: C.scrollHeight, behavior: S ? "auto" : "smooth" });
    });
    function b(C = d.value) {
      const S = C.trim();
      S && (u.value = [...u.value, {
        id: He(),
        from: "me",
        text: S,
        time: new Intl.DateTimeFormat(r.value === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { hour: "numeric", minute: "2-digit" }).format(/* @__PURE__ */ new Date())
      }], c("send", S), d.value = "");
    }
    return (C, S) => (l(), q(ne, {
      lang: e(r),
      dir: t.dir
    }, {
      default: w(() => [
        a("div", Vg, [
          a("header", qg, [
            p(_e, {
              name: t.title,
              size: 40
            }, null, 8, ["name"]),
            a("div", Ig, [
              a("h3", Fg, s(t.title), 1),
              t.subtitle ? (l(), o("p", Rg, s(t.subtitle), 1)) : D("", !0)
            ]),
            a("span", Pg, [
              S[2] || (S[2] = a("span", {
                class: "gui-dot gui-dot-pulse",
                style: { background: "var(--gui-success)", color: "var(--gui-success)" },
                "aria-hidden": "true"
              }, null, -1)),
              R(" " + s(e(n)("Online", "متصل")), 1)
            ])
          ]),
          a("div", {
            ref_key: "scroller",
            ref: f,
            class: "gui-scroll grid max-h-96 gap-2.5 overflow-y-auto p-4",
            role: "log",
            "aria-live": "polite",
            "aria-relevant": "additions",
            "aria-label": t.title,
            onScroll: y
          }, [
            !u.value.length && !t.typing ? (l(), o("p", Ug, s(e(n)("No messages yet — say hello.", "لسه مفيش رسائل — ابدأ الكلام.")), 1)) : D("", !0),
            (l(!0), o(O, null, N(u.value, ($) => (l(), o("div", {
              key: $.id,
              class: le(["flex", $.from === "me" ? "justify-end" : "justify-start"])
            }, [
              a("div", {
                class: "max-w-[88%] px-3.5 py-2.5 text-sm leading-[1.75] sm:max-w-[78%]",
                style: P($.from === "me" ? { background: "var(--gui-brand)", color: "var(--gui-brand-ink)", borderRadius: "var(--radius-lg)", borderEndEndRadius: ".35rem" } : { background: "var(--gui-surface-2)", border: "1px solid var(--gui-line)", borderRadius: "var(--radius-lg)", borderEndStartRadius: ".35rem" })
              }, [
                $.name && $.from === "them" ? (l(), o("p", Og, s($.name), 1)) : D("", !0),
                a("p", jg, s($.text), 1),
                $.time ? (l(), o("p", Lg, [
                  a("span", Gg, s($.time), 1),
                  $.from === "me" ? (l(), q(e(Bt), {
                    key: 0,
                    size: 13,
                    "aria-hidden": "true"
                  })) : D("", !0)
                ])) : D("", !0)
              ], 4)
            ], 2))), 128)),
            t.typing ? (l(), o("div", {
              key: 1,
              class: "flex justify-start",
              role: "status",
              "aria-label": e(n)("Typing…", "بيكتب…")
            }, [
              a("div", Kg, [
                (l(), o(O, null, N(3, ($) => a("span", {
                  key: $,
                  class: "gui-dot gui-typing-dot",
                  style: { background: "var(--gui-muted)", color: "var(--gui-muted)" },
                  "aria-hidden": "true"
                })), 64))
              ])
            ], 8, Ng)) : D("", !0)
          ], 40, Bg),
          t.quickReplies.length ? (l(), o("div", Wg, [
            (l(!0), o(O, null, N(t.quickReplies, ($) => (l(), o("button", {
              key: $,
              type: "button",
              class: "gui-chip min-h-11 flex-none",
              onClick: (E) => b($)
            }, s($), 9, Hg))), 128))
          ])) : D("", !0),
          a("form", {
            class: "flex items-center gap-2 border-t p-3",
            style: { "border-color": "var(--gui-line)" },
            onSubmit: S[1] || (S[1] = ye(($) => b(), ["prevent"]))
          }, [
            oe(a("input", {
              "onUpdate:modelValue": S[0] || (S[0] = ($) => d.value = $),
              class: "gui-input min-w-0 flex-1",
              style: { "font-size": "1rem", "border-radius": "999px" },
              placeholder: e(n)("Type a message…", "اكتب رسالة…"),
              "aria-label": e(n)("Message", "الرسالة")
            }, null, 8, Yg), [
              [fe, d.value]
            ]),
            a("button", {
              type: "submit",
              class: "gui-btn gui-btn-primary min-h-11 flex-none",
              disabled: !d.value.trim(),
              "aria-label": e(n)("Send", "ابعت")
            }, [
              p(e(Ot), {
                size: 16,
                "aria-hidden": "true",
                class: "rtl:-scale-x-100"
              }),
              a("span", Xg, s(e(n)("Send", "ابعت")), 1)
            ], 8, Jg)
          ], 32)
        ])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Zg = ["aria-expanded"], em = { class: "min-w-0 flex-1 truncate" }, tm = ["aria-label"], am = {
  class: "flex items-center gap-2.5 border-b px-4 py-3.5",
  style: { "border-color": "var(--gui-line)" }
}, lm = ["placeholder", "aria-label", "aria-activedescendant"], nm = ["aria-label"], sm = {
  key: 0,
  class: "break-words px-3 py-8 text-center text-sm font-semibold gui-muted"
}, im = { class: "gui-eyebrow px-3 pb-1 pt-2.5" }, om = ["id", "aria-selected", "data-highlighted", "onMouseenter", "onClick"], rm = { class: "min-w-0 flex-1 truncate" }, um = {
  key: 1,
  class: "flex-none text-[13px] font-semibold gui-faint"
}, dm = {
  class: "hidden gap-4 border-t px-4 py-2.5 text-xs font-bold gui-muted sm:flex",
  style: { "border-color": "var(--gui-line)" }
}, cm = /* @__PURE__ */ Q({
  __name: "CommandPalette",
  props: /* @__PURE__ */ ie({
    lang: {},
    locale: {},
    dir: {},
    commands: {},
    hotkey: { type: Boolean, default: !0 }
  }, {
    open: { type: Boolean, default: !1 },
    openModifiers: {}
  }),
  emits: ["update:open"],
  setup(t) {
    const v = t, i = ue(t, "open"), { lang: u, tr: c } = se(v), r = U(""), n = U(0), d = U(null), f = U(null);
    wt(i, () => i.value = !1, f, { initialFocus: "input" });
    const g = j(() => {
      const $ = r.value.trim().toLowerCase();
      return $ ? v.commands.filter((E) => `${E.label} ${E.group ?? ""} ${E.keywords ?? ""}`.toLowerCase().includes($)) : v.commands;
    }), y = j(() => {
      const $ = [];
      return g.value.forEach((E, W) => {
        const A = E.group ?? c("Commands", "أوامر"), T = $.find((h) => h.name === A);
        T ? T.items.push({ cmd: E, index: W }) : $.push({ name: A, items: [{ cmd: E, index: W }] });
      }), $;
    });
    ge(i, async ($) => {
      var E;
      $ && (r.value = "", n.value = 0, await Ae(), (E = d.value) == null || E.focus());
    }), ge(r, () => n.value = 0);
    function b($) {
      i.value = !1, $.run();
    }
    function C($) {
      $.key === "ArrowDown" ? ($.preventDefault(), n.value = Math.min(n.value + 1, g.value.length - 1)) : $.key === "ArrowUp" ? ($.preventDefault(), n.value = Math.max(n.value - 1, 0)) : $.key === "Home" ? ($.preventDefault(), n.value = 0) : $.key === "End" ? ($.preventDefault(), n.value = Math.max(0, g.value.length - 1)) : $.key === "PageDown" ? ($.preventDefault(), n.value = Math.min(n.value + 5, g.value.length - 1)) : $.key === "PageUp" && ($.preventDefault(), n.value = Math.max(n.value - 5, 0)), $.key.startsWith("Arrow") || ["Home", "End", "PageDown", "PageUp"].includes($.key) ? Ae(() => {
        var E;
        return (E = document.getElementById(`gui-cmd-${n.value}`)) == null ? void 0 : E.scrollIntoView({ block: "nearest" });
      }) : $.key === "Enter" && g.value[n.value] ? ($.preventDefault(), b(g.value[n.value])) : $.key === "Escape" && (i.value = !1);
    }
    const S = ($) => {
      ($.ctrlKey || $.metaKey) && $.key.toLowerCase() === "k" && ($.preventDefault(), i.value = !i.value);
    };
    return Tt(() => {
      v.hotkey && document.addEventListener("keydown", S);
    }), Xe(() => document.removeEventListener("keydown", S)), ($, E) => (l(), q(ne, {
      lang: e(u),
      dir: t.dir
    }, {
      default: w(() => [
        a("span", {
          onClick: E[0] || (E[0] = (W) => i.value = !0)
        }, [
          ce($.$slots, "trigger", {}, () => [
            a("button", {
              type: "button",
              class: "gui-input flex min-h-11 w-full min-w-0 items-center gap-2 text-start gui-muted",
              "aria-haspopup": "dialog",
              "aria-expanded": i.value
            }, [
              p(e(We), {
                size: 16,
                "aria-hidden": "true"
              }),
              a("span", em, s(e(c)("Search or jump to…", "دوّر أو روح لـ…")), 1),
              E[3] || (E[3] = a("span", {
                class: "gui-kbd",
                dir: "ltr"
              }, "Ctrl K", -1))
            ], 8, Zg)
          ])
        ]),
        i.value ? (l(), o("div", {
          key: 0,
          class: "gui-overlay",
          style: { "place-items": "start center", "padding-top": "12dvh" },
          onMousedown: E[2] || (E[2] = ye((W) => i.value = !1, ["self"]))
        }, [
          a("div", {
            role: "dialog",
            "aria-modal": "true",
            "aria-label": e(c)("Command palette", "لوحة الأوامر"),
            ref_key: "panel",
            ref: f,
            tabindex: "-1",
            class: "gui-modal gui-scroll w-full",
            style: { "max-width": "560px" }
          }, [
            a("label", am, [
              p(e(We), {
                size: 18,
                "aria-hidden": "true",
                style: { color: "var(--gui-faint)" }
              }),
              oe(a("input", {
                ref_key: "input",
                ref: d,
                "onUpdate:modelValue": E[1] || (E[1] = (W) => r.value = W),
                class: "min-h-11 min-w-0 flex-1 bg-transparent font-semibold outline-none",
                style: { "font-size": "1rem" },
                placeholder: e(c)("Type a command or search…", "اكتب أمر أو دوّر…"),
                "aria-label": e(c)("Search commands", "ابحث في الأوامر"),
                role: "combobox",
                "aria-haspopup": "listbox",
                "aria-expanded": "true",
                "aria-controls": "gui-cmd-list",
                "aria-activedescendant": `gui-cmd-${n.value}`,
                onKeydown: C
              }, null, 40, lm), [
                [fe, r.value]
              ]),
              E[4] || (E[4] = a("span", { class: "gui-kbd" }, "Esc", -1))
            ]),
            a("div", {
              id: "gui-cmd-list",
              class: "max-h-[50dvh] overflow-y-auto p-2",
              role: "listbox",
              "aria-label": e(c)("Commands", "أوامر")
            }, [
              g.value.length ? D("", !0) : (l(), o("p", sm, s(e(c)(`No commands match “${r.value}”`, `مفيش أوامر مطابقة لـ«${r.value}»`)), 1)),
              (l(!0), o(O, null, N(y.value, (W) => (l(), o(O, {
                key: W.name
              }, [
                a("p", im, s(W.name), 1),
                (l(!0), o(O, null, N(W.items, ({ cmd: A, index: T }) => (l(), o("button", {
                  id: `gui-cmd-${T}`,
                  key: A.id,
                  type: "button",
                  role: "option",
                  tabindex: "-1",
                  "aria-selected": n.value === T,
                  class: "gui-menu-item",
                  "data-highlighted": n.value === T || void 0,
                  onMouseenter: (h) => n.value = T,
                  onClick: (h) => b(A)
                }, [
                  A.icon ? (l(), q(pe(A.icon), {
                    key: 0,
                    size: 16,
                    "aria-hidden": "true",
                    style: { color: "var(--gui-brand)" }
                  })) : D("", !0),
                  a("span", rm, s(A.label), 1),
                  A.hint ? (l(), o("span", um, s(A.hint), 1)) : D("", !0),
                  n.value === T ? (l(), q(e(Ka), {
                    key: 2,
                    size: 14,
                    "aria-hidden": "true",
                    class: "gui-faint rtl:-scale-x-100"
                  })) : D("", !0)
                ], 40, om))), 128))
              ], 64))), 128))
            ], 8, nm),
            a("footer", dm, [
              a("span", null, [
                E[5] || (E[5] = a("span", { class: "gui-kbd" }, "↑↓", -1)),
                R(" " + s(e(c)("move", "تنقّل")), 1)
              ]),
              a("span", null, [
                E[6] || (E[6] = a("span", { class: "gui-kbd" }, "Enter", -1)),
                R(" " + s(e(c)("run", "نفّذ")), 1)
              ]),
              a("span", null, [
                E[7] || (E[7] = a("span", { class: "gui-kbd" }, "Esc", -1)),
                R(" " + s(e(c)("close", "اقفل")), 1)
              ])
            ])
          ], 8, tm)
        ], 32)) : D("", !0)
      ]),
      _: 3
    }, 8, ["lang", "dir"]));
  }
}), vm = { class: "grid gap-5" }, gm = { class: "flex justify-center" }, mm = { class: "grid items-stretch gap-4 pt-3 sm:grid-cols-2 lg:grid-cols-3" }, fm = {
  key: 0,
  class: "absolute -top-3 start-1/2 inline-flex -translate-x-1/2 items-center gap-1 whitespace-nowrap px-3 py-1 text-xs font-extrabold rtl:translate-x-1/2",
  style: { "border-radius": "var(--chip-radius,999px)", background: "var(--gui-accent)", color: "var(--gui-accent-ink)" }
}, pm = { class: "text-lg font-extrabold" }, hm = {
  key: 0,
  class: "mt-1 break-words text-sm font-semibold leading-snug gui-muted"
}, bm = { class: "flex items-baseline gap-1.5" }, ym = {
  class: "gui-num break-words text-[clamp(1.65rem,7vw,2rem)] font-extrabold leading-tight",
  style: { "unicode-bidi": "isolate" }
}, xm = { class: "text-sm font-bold gui-muted" }, km = {
  class: "grid gap-2 text-sm",
  style: { "list-style": "none", margin: "0", padding: "0" }
}, $m = {
  key: 0,
  class: "sr-only"
}, wm = /* @__PURE__ */ Q({
  __name: "Pricing",
  props: {
    lang: {},
    locale: {},
    dir: {},
    plans: {},
    currency: { default: "EGP" }
  },
  emits: ["choose"],
  setup(t, { emit: v }) {
    const i = t, u = v, { lang: c, tr: r } = se(i), n = U("monthly");
    return (d, f) => (l(), q(ne, {
      lang: e(c),
      dir: t.dir
    }, {
      default: w(() => [
        a("div", vm, [
          a("div", gm, [
            p(Ct, {
              modelValue: n.value,
              "onUpdate:modelValue": f[0] || (f[0] = (g) => n.value = g),
              label: e(r)("Billing period", "فترة الدفع"),
              options: [
                { value: "monthly", label: e(r)("Monthly", "شهري") },
                { value: "yearly", label: e(r)("Yearly", "سنوي") }
              ]
            }, null, 8, ["modelValue", "label", "options"])
          ]),
          a("div", mm, [
            (l(!0), o(O, null, N(t.plans, (g) => (l(), o("article", {
              key: g.name,
              class: le(["gui-card relative grid h-full content-start gap-4 p-6", g.featured && "md:-translate-y-2"]),
              style: P(g.featured ? { borderColor: "var(--gui-brand)", borderWidth: "2px", boxShadow: "var(--gui-shadow-lg)" } : void 0)
            }, [
              g.featured ? (l(), o("span", fm, [
                p(e(Wa), {
                  size: 13,
                  "aria-hidden": "true"
                }),
                R(s(e(r)("Most popular", "الأكثر اختيارًا")), 1)
              ])) : D("", !0),
              a("div", null, [
                a("h3", pm, s(g.name), 1),
                g.blurb ? (l(), o("p", hm, s(g.blurb), 1)) : D("", !0)
              ]),
              a("p", bm, [
                a("strong", ym, s(e(de)(n.value === "yearly" ? g.yearly : g.monthly, e(c), t.currency)), 1),
                a("span", xm, s(n.value === "yearly" ? e(r)("/ year", "/ سنة") : e(r)("/ month", "/ شهر")), 1)
              ]),
              a("ul", km, [
                (l(!0), o(O, null, N(g.features, (y) => (l(), o("li", {
                  key: y.label,
                  class: "flex items-start gap-2 leading-relaxed",
                  style: P({ opacity: y.included ? 1 : 0.78 })
                }, [
                  y.included ? (l(), q(e(Le), {
                    key: 0,
                    size: 16,
                    "aria-hidden": "true",
                    class: "mt-1 shrink-0",
                    style: { color: "var(--gui-success)" }
                  })) : (l(), q(e($e), {
                    key: 1,
                    size: 16,
                    "aria-hidden": "true",
                    class: "mt-1 shrink-0"
                  })),
                  a("span", {
                    class: "min-w-0 break-words",
                    style: P(y.included ? void 0 : { textDecoration: "line-through" })
                  }, [
                    y.included ? D("", !0) : (l(), o("span", $m, s(e(r)("Not included: ", "غير مشمول: ")), 1)),
                    R(s(y.label), 1)
                  ], 4)
                ], 4))), 128))
              ]),
              p(Z, {
                variant: g.featured ? "primary" : "ghost",
                class: "mt-auto min-h-11 w-full",
                onClick: (y) => u("choose", g, n.value === "yearly")
              }, {
                default: w(() => [
                  R(s(g.cta), 1)
                ]),
                _: 2
              }, 1032, ["variant", "onClick"])
            ], 6))), 128))
          ])
        ])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Cm = ["role"], _m = { class: "break-words text-lg font-black leading-snug" }, Sm = { class: "max-w-sm break-words text-sm font-semibold leading-relaxed gui-muted" }, Dm = {
  key: 0,
  class: "mt-2"
}, Xm = /* @__PURE__ */ Q({
  __name: "EmptyState",
  props: {
    lang: {},
    locale: {},
    dir: {},
    variant: { default: "inbox" },
    title: {},
    hint: {},
    compact: { type: Boolean }
  },
  setup(t) {
    const v = t, { lang: i, tr: u } = se(v), c = j(() => ({
      inbox: {
        icon: qt,
        bg: "var(--gui-accent-soft)",
        fg: "var(--gui-accent)",
        title: u("Nothing here yet", "لسه مفيش حاجة هنا"),
        hint: u("When something arrives, it will show up here.", "أول ما يوصل حاجة هتظهر هنا.")
      },
      search: {
        icon: Ya,
        bg: "var(--gui-info-soft)",
        fg: "var(--gui-info)",
        title: u("No matches", "مفيش نتائج مطابقة"),
        hint: u("Try a different search or clear the filters.", "جرّب بحث تاني أو امسح الفلاتر.")
      },
      error: {
        icon: Ha,
        bg: "var(--gui-danger-soft)",
        fg: "var(--gui-danger)",
        title: u("Something went wrong", "حصلت مشكلة"),
        hint: u("We couldn't load this. Try again in a moment.", "معرفناش نحمّل البيانات. حاول تاني بعد شوية.")
      },
      success: {
        icon: Ie,
        bg: "var(--gui-success-soft)",
        fg: "var(--gui-success)",
        title: u("All done", "كله تمام"),
        hint: u("Nothing left waiting on you.", "مفيش حاجة مستنياك.")
      }
    })[v.variant]);
    return (r, n) => (l(), q(ne, {
      lang: e(i),
      dir: t.dir
    }, {
      default: w(() => [
        a("div", {
          role: t.variant === "error" ? "alert" : "status",
          class: le(["grid place-items-center gap-2 px-4 text-center", t.compact ? "py-6" : "py-12"])
        }, [
          a("span", {
            class: "gui-pop grid place-items-center rounded-full",
            style: P({ width: t.compact ? "48px" : "64px", height: t.compact ? "48px" : "64px", background: c.value.bg, color: c.value.fg })
          }, [
            (l(), q(pe(c.value.icon), {
              size: t.compact ? 22 : 28,
              "aria-hidden": "true"
            }, null, 8, ["size"]))
          ], 4),
          a("p", _m, s(t.title ?? c.value.title), 1),
          a("p", Sm, s(t.hint ?? c.value.hint), 1),
          r.$slots.action ? (l(), o("div", Dm, [
            ce(r.$slots, "action")
          ])) : D("", !0)
        ], 10, Cm)
      ]),
      _: 3
    }, 8, ["lang", "dir"]));
  }
}), zm = {
  "aria-busy": "true",
  role: "status"
}, Am = { class: "sr-only" }, Mm = { "aria-hidden": "true" }, Em = {
  key: 0,
  class: "grid gap-2.5"
}, Tm = {
  key: 1,
  class: "gui-card overflow-hidden"
}, Vm = {
  key: 2,
  class: "gui-card grid gap-2.5 p-5"
}, qm = {
  key: 3,
  class: "grid gap-2.5"
}, Im = { class: "grid flex-1 gap-1.5" }, Fm = /* @__PURE__ */ Q({
  __name: "Skeleton",
  props: {
    lang: {},
    locale: {},
    dir: {},
    variant: { default: "lines" },
    rows: { default: 4 }
  },
  setup(t) {
    const v = t, { lang: i, tr: u } = se(v);
    return (c, r) => (l(), q(ne, {
      lang: e(i),
      dir: t.dir
    }, {
      default: w(() => [
        a("div", zm, [
          a("span", Am, s(e(u)("Loading…", "جاري التحميل…")), 1),
          a("div", Mm, [
            t.variant === "lines" ? (l(), o("div", Em, [
              (l(!0), o(O, null, N(t.rows, (n) => (l(), o("div", {
                key: n,
                class: "gui-skeleton",
                style: P({ height: "14px", width: `${Math.max(92 - (n - 1) * 13, 30)}%` })
              }, null, 4))), 128))
            ])) : t.variant === "card" ? (l(), o("div", Tm, [...r[0] || (r[0] = [
              a("div", {
                class: "gui-skeleton",
                style: { height: "150px", "border-radius": "0" }
              }, null, -1),
              a("div", { class: "grid gap-2.5 p-5" }, [
                a("div", {
                  class: "gui-skeleton",
                  style: { height: "16px", width: "65%" }
                }),
                a("div", {
                  class: "gui-skeleton",
                  style: { height: "13px", width: "45%" }
                }),
                a("div", {
                  class: "gui-skeleton",
                  style: { height: "38px", width: "40%", "border-radius": "999px" }
                })
              ], -1)
            ])])) : t.variant === "stat" ? (l(), o("div", Vm, [...r[1] || (r[1] = [
              a("div", {
                class: "gui-skeleton",
                style: { height: "13px", width: "45%" }
              }, null, -1),
              a("div", {
                class: "gui-skeleton",
                style: { height: "30px", width: "65%" }
              }, null, -1),
              a("div", {
                class: "gui-skeleton",
                style: { height: "12px", width: "55%" }
              }, null, -1)
            ])])) : (l(), o("div", qm, [
              (l(!0), o(O, null, N(t.rows, (n) => (l(), o("div", {
                key: n,
                class: "flex items-center gap-3",
                style: P({ opacity: 1 - (n - 1) * 0.14 })
              }, [
                r[2] || (r[2] = a("div", {
                  class: "gui-skeleton",
                  style: { width: "36px", height: "36px", "border-radius": "50%" }
                }, null, -1)),
                a("div", Im, [
                  a("div", {
                    class: "gui-skeleton",
                    style: P({ height: "13px", width: `${Math.max(60 - (n - 1) * 6, 34)}%` })
                  }, null, 4),
                  a("div", {
                    class: "gui-skeleton",
                    style: P({ height: "11px", width: `${Math.max(36 - (n - 1) * 4, 22)}%` })
                  }, null, 4)
                ]),
                r[3] || (r[3] = a("div", {
                  class: "gui-skeleton hidden sm:block",
                  style: { height: "22px", width: "72px", "border-radius": "999px" }
                }, null, -1)),
                r[4] || (r[4] = a("div", {
                  class: "gui-skeleton hidden sm:block",
                  style: { height: "14px", width: "64px" }
                }, null, -1))
              ], 4))), 128))
            ]))
          ])
        ])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Rm = {
  GuiRoot: ne,
  GuiButton: Z,
  GuiCard: Me,
  GuiField: xe,
  GuiInput: fl,
  GuiCheckbox: De,
  GuiSwitch: pt,
  ResourceTable: vs,
  FilterBar: ii,
  SavedViews: Si,
  BulkActions: Pi,
  RowDrawer: tr,
  ResourceForm: Hu,
  AsyncSelect: aa,
  DateRange: na,
  MoneyField: bt,
  PhoneField: la,
  ErrorSummary: rt,
  ConfirmAction: Fd,
  ApprovalCard: mc,
  ActivityTimeline: ea,
  StatusBadge: ze,
  StatusSelect: ot,
  ExportMenu: Bc,
  StatCard: Kc,
  Chart: pv,
  Calendar: Sv,
  Tabs: Av,
  Accordion: Rv,
  Avatar: sa,
  AvatarStack: Uv,
  ProgressRing: Wv,
  ProgressBar: Zv,
  Stepper: lg,
  ToastViewport: cg,
  Kanban: Tg,
  Chat: Qg,
  CommandPalette: cm,
  Pricing: wm,
  Skeleton: Fm
}, Qm = {
  install(t) {
    for (const [v, i] of Object.entries(Rm))
      t.component(v, i);
  }
};
export {
  Rv as Accordion,
  ea as ActivityTimeline,
  mc as ApprovalCard,
  Zt as AsyncBoundary,
  aa as AsyncSelect,
  sa as Avatar,
  Uv as AvatarStack,
  Pi as BulkActions,
  vt as CURRENCIES,
  Sv as Calendar,
  pv as Chart,
  Qg as Chat,
  cm as CommandPalette,
  Fd as ConfirmAction,
  xt as DATE_PRESETS,
  co as DEMO_ACTIVITY,
  gc as DEMO_APPROVAL,
  ta as DEMO_CUSTOMERS,
  yt as DEMO_ERRORS,
  $t as DEMO_ORDERS,
  _i as DEMO_VIEWS,
  na as DateRange,
  Wm as DateRangeSummary,
  Mt as EMPTY_FILTERS,
  Et as EMPTY_ORDER_FORM,
  Rl as EmptyState,
  Ul as ErrorState,
  rt as ErrorSummary,
  Hm as ErrorSummaryDemo,
  Bc as ExportMenu,
  Xm as ExtrasEmptyState,
  ii as FilterBar,
  Qm as GridUiVue,
  _e as GuiAvatar,
  Al as GuiAvatarStack,
  Z as GuiButton,
  Me as GuiCard,
  De as GuiCheckbox,
  Zl as GuiDrawer,
  je as GuiDropdown,
  xe as GuiField,
  Ue as GuiIconButton,
  fl as GuiInput,
  ke as GuiMenuItem,
  ht as GuiModal,
  ct as GuiProgressBar,
  ne as GuiRoot,
  Nm as GuiSelect,
  Km as GuiSpinner,
  pt as GuiSwitch,
  Gm as GuiTextarea,
  Tg as Kanban,
  Vl as LoadingState,
  bt as MoneyField,
  Xa as OPERATORS,
  la as PhoneField,
  wm as Pricing,
  Zv as ProgressBar,
  Wv as ProgressRing,
  Hu as ResourceForm,
  vs as ResourceTable,
  tr as RowDrawer,
  we as STATUS_META,
  Si as SavedViews,
  Ct as SegmentedControl,
  Fm as Skeleton,
  Kc as StatCard,
  ze as StatusBadge,
  Ym as StatusBadgeShowcase,
  ot as StatusSelect,
  lg as Stepper,
  Av as Tabs,
  Te as ToastStack,
  cg as ToastViewport,
  el as amountInWordsAr,
  Om as cn,
  si as countActiveFilters,
  Qm as default,
  br as demoFetcher,
  Um as dirFor,
  nt as download,
  Ye as fmtDate,
  de as fmtMoney,
  ee as fmtNum,
  Oe as fmtPct,
  Za as formatEgyptianPhone,
  Jt as hueFrom,
  Yt as initials,
  ft as isValidEgyptianPhone,
  Je as normalizeEgyptianPhone,
  Qa as operatorOf,
  tl as parseAmount,
  Lm as parseCsv,
  Qt as popoverOpensUp,
  Ht as relTime,
  jm as soft,
  Be as t,
  mt as toCsv,
  Qe as toInternational,
  He as uid,
  Ja as useDebounced,
  se as useLang,
  Xt as useOutsideClose,
  wt as useOverlay,
  Jm as useToast,
  Ee as useToasts
};
