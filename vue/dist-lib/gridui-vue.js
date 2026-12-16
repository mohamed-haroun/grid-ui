import { computed as B, ref as I, watch as de, onBeforeUnmount as Ie, defineComponent as W, openBlock as l, createElementBlock as r, unref as e, renderSlot as ie, normalizeClass as le, createBlock as M, createCommentVNode as S, createElementVNode as a, createTextVNode as z, toDisplayString as s, createVNode as g, useModel as se, withDirectives as ne, mergeProps as Oe, vModelDynamic as Yt, vModelText as re, vModelSelect as Ue, watchEffect as Ht, vModelCheckbox as ft, mergeModels as te, normalizeStyle as F, Fragment as P, renderList as O, withCtx as p, createSlots as Jt, useId as Xt, withModifiers as he, resolveDynamicComponent as ce, withKeys as xe, nextTick as rt, vShow as Qt, onMounted as Zt } from "vue";
import { Loader2 as xt, AlertTriangle as je, Inbox as kt, RotateCcw as qe, Check as Te, X as me, XCircle as ut, Info as $t, CheckCircle2 as _e, Clock3 as wt, PauseCircle as ea, CircleDashed as ta, Search as Ge, Columns3 as aa, Download as Ne, Plus as Re, Eye as la, ArrowUp as na, ArrowDown as sa, ArrowUpDown as ia, MoreHorizontal as Ct, ChevronLeft as He, ChevronRight as Je, CalendarRange as _t, ChevronDown as Xe, Star as oa, Pin as ra, Users as ua, Trash2 as We, CheckCheck as da, UserRoundPlus as St, Tag as ca, Archive as va, SendHorizonal as zt, PencilLine as ga, ShieldCheck as Dt, PackageCheck as ht, Truck as ma, MessageSquareText as fa, Banknote as ha, MessageCircle as Mt, Printer as At, Copy as Et, Phone as pa, Minus as ba, AlertOctagon as ya, ArrowUpRight as xa, ArrowLeft as ka, Paperclip as $a, FileText as Vt, Table2 as wa, FileSpreadsheet as Ca, Braces as _a, TrendingUp as Sa, TrendingDown as za, CornerDownLeft as Da, Sparkles as Ma, TriangleAlert as Aa, SearchX as Ea } from "lucide-vue-next";
function ee(t) {
  const v = B(() => t.lang ?? t.locale ?? "ar"), n = B(() => t.dir ?? (v.value === "ar" ? "rtl" : "ltr"));
  return { lang: v, dir: n, tr: (d, i) => v.value === "ar" ? i : d };
}
const gg = (t, v) => v ?? (t === "ar" ? "rtl" : "ltr"), Ae = (t, v, n) => t === "ar" ? n : v, mg = (...t) => t.filter(Boolean).join(" "), Pe = () => Math.random().toString(36).slice(2, 9), N = (t, v = "ar") => new Intl.NumberFormat(v === "ar" ? "ar-EG" : "en-US").format(t), ae = (t, v = "ar", n = "EGP", u = 0) => new Intl.NumberFormat(v === "ar" ? "ar-EG" : "en-US", {
  style: "currency",
  currency: n,
  minimumFractionDigits: u,
  maximumFractionDigits: u
}).format(t), Ce = (t, v = "ar", n) => new Intl.DateTimeFormat(
  v === "ar" ? "ar-EG" : "en-GB",
  n ?? { day: "numeric", month: "short", year: "numeric" }
).format(new Date(t));
function Tt(t, v = "ar") {
  const n = Math.round((Date.now() - new Date(t).getTime()) / 1e3), u = new Intl.RelativeTimeFormat(v === "ar" ? "ar-EG" : "en", { numeric: "auto" });
  return Math.abs(n) < 60 ? u.format(-n, "second") : Math.abs(n) < 3600 ? u.format(-Math.round(n / 60), "minute") : Math.abs(n) < 86400 ? u.format(-Math.round(n / 3600), "hour") : Math.abs(n) < 86400 * 30 ? u.format(-Math.round(n / 86400), "day") : Ce(t, v);
}
const qt = (t) => t.trim().split(/\s+/).slice(0, 2).map((v) => v[0]).join("").toUpperCase(), Rt = (t) => {
  let v = 0;
  for (let n = 0; n < t.length; n++) v = (v * 31 + t.charCodeAt(n)) % 360;
  return v;
}, fg = (t, v = 12) => `color-mix(in srgb, ${t} ${v}%, transparent)`;
function Le(t, v, n = "text/plain;charset=utf-8") {
  const u = URL.createObjectURL(new Blob(["\uFEFF" + v], { type: n })), d = document.createElement("a");
  d.href = u, d.download = t, d.click(), setTimeout(() => URL.revokeObjectURL(u), 800);
}
const tt = (t) => {
  if (!t.length) return "";
  const v = Object.keys(t[0]), n = (u) => `"${String(u ?? "").replace(/"/g, '""')}"`;
  return [v.join(","), ...t.map((u) => v.map((d) => n(u[d])).join(","))].join(`
`);
};
function hg(t) {
  const v = [];
  let n = [], u = "", d = !1;
  for (let i = 0; i < t.length; i++) {
    const o = t[i];
    d ? o === '"' && t[i + 1] === '"' ? (u += '"', i++) : o === '"' ? d = !1 : u += o : o === '"' ? d = !0 : o === "," || o === ";" ? (n.push(u), u = "") : o === `
` || o === "\r" ? (o === "\r" && t[i + 1] === `
` && i++, n.push(u), u = "", n.some((c) => c.trim() !== "") && v.push(n), n = []) : u += o;
  }
  return n.push(u), n.some((i) => i.trim() !== "") && v.push(n), v;
}
function Va(t, v = 250) {
  const n = I(t.value);
  let u;
  return de(t, (d) => {
    clearTimeout(u), u = setTimeout(() => n.value = d, v);
  }), Ie(() => clearTimeout(u)), n;
}
function dt(t, v) {
  const n = I(null), u = (i) => {
    n.value && !n.value.contains(i.target) && v();
  }, d = (i) => {
    i.key === "Escape" && v();
  };
  return de(t, (i) => {
    i ? (document.addEventListener("mousedown", u), document.addEventListener("keydown", d)) : (document.removeEventListener("mousedown", u), document.removeEventListener("keydown", d));
  }), Ie(() => {
    document.removeEventListener("mousedown", u), document.removeEventListener("keydown", d);
  }), n;
}
function Se(t = 4200) {
  const v = I([]), n = (d) => v.value = v.value.filter((i) => i.id !== d);
  return { toasts: v, push: (d) => {
    const i = Pe();
    return v.value = [...v.value.slice(-3), { ...d, id: i }], setTimeout(() => n(i), t), i;
  }, dismiss: n };
}
const pe = {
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
}, Ta = {
  "010": { name: "Vodafone", ar: "فودافون", color: "#e60000" },
  "011": { name: "Etisalat", ar: "اتصالات", color: "#719500" },
  "012": { name: "Orange", ar: "أورانج", color: "#ff7900" },
  "015": { name: "WE", ar: "وي", color: "#5c2d91" }
};
function Be(t) {
  let v = t.replace(/[٠-٩]/g, (n) => String("٠١٢٣٤٥٦٧٨٩".indexOf(n))).replace(/\D/g, "");
  return v.startsWith("0020") ? v = v.slice(4) : v.startsWith("20") && v.length > 11 && (v = v.slice(2)), v.length === 10 && v.startsWith("1") && (v = `0${v}`), v.slice(0, 11);
}
const at = (t) => /^01[0125]\d{8}$/.test(Be(t)), qa = (t) => Ta[Be(t).slice(0, 3)] ?? null, Ra = (t) => {
  const v = Be(t);
  return [v.slice(0, 4), v.slice(4, 7), v.slice(7)].filter(Boolean).join(" ");
}, Fe = (t) => `+20${Be(t).slice(1)}`, Ze = [
  { code: "EGP", en: "Egyptian pound", ar: "جنيه مصري", symbol: "ج.م" },
  { code: "SAR", en: "Saudi riyal", ar: "ريال سعودي", symbol: "ر.س" },
  { code: "AED", en: "UAE dirham", ar: "درهم إماراتي", symbol: "د.إ" },
  { code: "KWD", en: "Kuwaiti dinar", ar: "دينار كويتي", symbol: "د.ك" },
  { code: "USD", en: "US dollar", ar: "دولار أمريكي", symbol: "$" }
];
function Pa(t) {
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
  ], n = ["", "", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"], u = ["", "مائة", "مائتان", "ثلاثمائة", "أربعمائة", "خمسمائة", "ستمائة", "سبعمائة", "ثمانمائة", "تسعمائة"], d = (C) => {
    const w = [];
    C >= 100 && w.push(u[Math.floor(C / 100)]);
    const y = C % 100;
    if (y >= 20) {
      const V = y % 10;
      w.push(V ? `${v[V]} و${n[Math.floor(y / 10)]}` : n[Math.floor(y / 10)]);
    } else y > 0 && w.push(v[y]);
    return w.join(" و");
  }, i = (C, w, y, V, G) => C === 1 ? w : C === 2 ? y : C >= 3 && C <= 10 ? `${d(C)} ${V}` : `${d(C)} ${G}`, o = Math.floor(Math.abs(t));
  if (o === 0) return "صفر";
  const c = [], f = Math.floor(o / 1e6), x = Math.floor(o % 1e6 / 1e3), h = o % 1e3;
  return f && c.push(i(f, "مليون", "مليونان", "ملايين", "مليونًا")), x && c.push(i(x, "ألف", "ألفان", "آلاف", "ألفًا")), h && c.push(d(h)), c.join(" و");
}
const Ba = (t) => {
  const v = t.replace(/[٠-٩]/g, (u) => String("٠١٢٣٤٥٦٧٨٩".indexOf(u))).replace(/[٬,]/g, "").replace("٫", ".").replace(/[^\d.-]/g, "");
  if (!v || v === "-" || v === ".") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}, ct = [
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
], Ia = ["lang", "dir"], Q = /* @__PURE__ */ W({
  __name: "GuiRoot",
  props: {
    lang: {},
    locale: {},
    dir: {}
  },
  setup(t) {
    const v = t, { lang: n, dir: u } = ee(v);
    return (d, i) => (l(), r("div", {
      class: "gui-root",
      lang: e(n),
      dir: e(u)
    }, [
      ie(d.$slots, "default")
    ], 8, Ia));
  }
}), Fa = ["type", "disabled", "aria-busy"], Y = /* @__PURE__ */ W({
  __name: "GuiButton",
  props: {
    variant: { default: "primary" },
    size: {},
    loading: { type: Boolean },
    disabled: { type: Boolean },
    type: { default: "button" }
  },
  setup(t) {
    return (v, n) => (l(), r("button", {
      type: t.type,
      disabled: t.disabled || t.loading,
      "aria-busy": t.loading || void 0,
      class: le(["gui-btn", `gui-btn-${t.variant}`, t.size && `gui-btn-${t.size}`])
    }, [
      t.loading ? (l(), M(e(xt), {
        key: 0,
        class: "gui-spin",
        size: 16,
        "aria-hidden": "true"
      })) : S("", !0),
      ie(v.$slots, "default")
    ], 10, Fa));
  }
}), Oa = ["aria-label", "title", "disabled"], Ee = /* @__PURE__ */ W({
  __name: "GuiIconButton",
  props: {
    label: {},
    disabled: { type: Boolean }
  },
  setup(t) {
    return (v, n) => (l(), r("button", {
      type: "button",
      class: "gui-icon-btn",
      "aria-label": t.label,
      title: t.label,
      disabled: t.disabled
    }, [
      ie(v.$slots, "default")
    ], 8, Oa));
  }
}), Ua = (t, v) => {
  const n = t.__vccOpts || t;
  for (const [u, d] of v)
    n[u] = d;
  return n;
}, ja = {}, Ga = { class: "gui-card" };
function La(t, v) {
  return l(), r("section", Ga, [
    ie(t.$slots, "default")
  ]);
}
const $e = /* @__PURE__ */ Ua(ja, [["render", La]]), Na = { class: "grid gap-1.5" }, Wa = ["for"], Ka = {
  key: 0,
  style: { color: "var(--gui-danger)" },
  "aria-hidden": "true"
}, Ya = {
  key: 0,
  role: "alert",
  class: "flex items-center gap-1 text-xs font-semibold",
  style: { color: "var(--gui-danger)" }
}, Ha = {
  key: 1,
  class: "text-xs gui-muted"
}, ve = /* @__PURE__ */ W({
  __name: "GuiField",
  props: {
    label: {},
    hint: {},
    error: {},
    required: { type: Boolean },
    htmlFor: {}
  },
  setup(t) {
    return (v, n) => (l(), r("div", Na, [
      a("label", {
        for: t.htmlFor,
        class: "text-sm font-bold"
      }, [
        z(s(t.label), 1),
        t.required ? (l(), r("span", Ka, " *")) : S("", !0)
      ], 8, Wa),
      ie(v.$slots, "default"),
      t.error ? (l(), r("p", Ya, [
        g(e(je), {
          size: 13,
          "aria-hidden": "true"
        }),
        z(s(t.error), 1)
      ])) : t.hint ? (l(), r("p", Ha, s(t.hint), 1)) : S("", !0)
    ]));
  }
}), Ja = /* @__PURE__ */ W({
  inheritAttrs: !1,
  __name: "GuiInput",
  props: {
    modelValue: { default: "" },
    modelModifiers: {}
  },
  emits: ["update:modelValue"],
  setup(t) {
    const v = se(t, "modelValue");
    return (n, u) => ne((l(), r("input", Oe(n.$attrs, {
      "onUpdate:modelValue": u[0] || (u[0] = (d) => v.value = d),
      class: "gui-input"
    }), null, 16)), [
      [Yt, v.value]
    ]);
  }
}), pg = /* @__PURE__ */ W({
  inheritAttrs: !1,
  __name: "GuiTextarea",
  props: {
    modelValue: { default: "" },
    modelModifiers: {}
  },
  emits: ["update:modelValue"],
  setup(t) {
    const v = se(t, "modelValue");
    return (n, u) => ne((l(), r("textarea", Oe(n.$attrs, {
      "onUpdate:modelValue": u[0] || (u[0] = (d) => v.value = d),
      class: "gui-input"
    }), null, 16)), [
      [re, v.value]
    ]);
  }
}), bg = /* @__PURE__ */ W({
  inheritAttrs: !1,
  __name: "GuiSelect",
  props: {
    modelValue: { default: "" },
    modelModifiers: {}
  },
  emits: ["update:modelValue"],
  setup(t) {
    const v = se(t, "modelValue");
    return (n, u) => ne((l(), r("select", Oe(n.$attrs, {
      "onUpdate:modelValue": u[0] || (u[0] = (d) => v.value = d),
      class: "gui-input"
    }), [
      ie(n.$slots, "default")
    ], 16)), [
      [Ue, v.value]
    ]);
  }
}), Xa = {
  key: 0,
  class: "flex cursor-pointer items-center gap-2.5 text-sm font-semibold"
}, Qa = ["disabled"], Za = ["disabled"], ye = /* @__PURE__ */ W({
  inheritAttrs: !1,
  __name: "GuiCheckbox",
  props: /* @__PURE__ */ te({
    label: {},
    indeterminate: { type: Boolean },
    disabled: { type: Boolean }
  }, {
    modelValue: { type: Boolean, default: !1 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const v = t, n = se(t, "modelValue"), u = I(null);
    return Ht(() => {
      u.value && (u.value.indeterminate = !!v.indeterminate);
    }), (d, i) => t.label ? (l(), r("label", Xa, [
      ne(a("input", Oe({
        ref_key: "box",
        ref: u
      }, d.$attrs, {
        "onUpdate:modelValue": i[0] || (i[0] = (o) => n.value = o),
        type: "checkbox",
        class: "gui-check",
        disabled: t.disabled
      }), null, 16, Qa), [
        [ft, n.value]
      ]),
      a("span", null, s(t.label), 1)
    ])) : ne((l(), r("input", Oe({
      key: 1,
      ref_key: "box",
      ref: u
    }, d.$attrs, {
      "onUpdate:modelValue": i[1] || (i[1] = (o) => n.value = o),
      type: "checkbox",
      class: "gui-check",
      disabled: t.disabled
    }), null, 16, Za)), [
      [ft, n.value]
    ]);
  }
}), el = {
  key: 0,
  class: "flex items-center justify-between gap-3"
}, tl = { class: "text-sm font-semibold" }, al = ["aria-checked", "aria-label", "disabled"], ll = ["aria-checked", "disabled"], lt = /* @__PURE__ */ W({
  __name: "GuiSwitch",
  props: /* @__PURE__ */ te({
    label: {},
    disabled: { type: Boolean }
  }, {
    modelValue: { type: Boolean, default: !1 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const v = se(t, "modelValue");
    return (n, u) => t.label ? (l(), r("span", el, [
      a("span", tl, s(t.label), 1),
      a("button", {
        type: "button",
        role: "switch",
        class: "gui-switch",
        "aria-checked": v.value,
        "aria-label": t.label,
        disabled: t.disabled,
        onClick: u[0] || (u[0] = (d) => v.value = !v.value)
      }, null, 8, al)
    ])) : (l(), r("button", {
      key: 1,
      type: "button",
      role: "switch",
      class: "gui-switch",
      "aria-checked": v.value,
      disabled: t.disabled,
      onClick: u[1] || (u[1] = (d) => v.value = !v.value)
    }, null, 8, ll));
  }
}), be = /* @__PURE__ */ W({
  __name: "GuiAvatar",
  props: {
    name: {},
    size: { default: 36 }
  },
  setup(t) {
    const v = t, n = B(() => Rt(v.name));
    return (u, d) => (l(), r("span", {
      "aria-hidden": "true",
      class: "gui-avatar",
      style: F({
        width: `${t.size}px`,
        height: `${t.size}px`,
        fontSize: `${t.size * 0.36}px`,
        background: `linear-gradient(135deg,hsl(${n.value} 55% 42%),hsl(${(n.value + 45) % 360} 60% 34%))`
      })
    }, s(e(qt)(t.name)), 5));
  }
}), nl = ["title"], sl = /* @__PURE__ */ W({
  __name: "GuiAvatarStack",
  props: {
    names: {},
    size: { default: 30 },
    max: { default: 4 }
  },
  setup(t) {
    const v = t, n = B(() => v.names.slice(0, v.max)), u = B(() => v.names.length - n.value.length);
    return (d, i) => (l(), r("span", {
      class: "inline-flex items-center",
      title: t.names.join("، ")
    }, [
      (l(!0), r(P, null, O(n.value, (o, c) => (l(), r("span", {
        key: o + c,
        style: F({ marginInlineStart: c ? `${-t.size * 0.32}px` : 0, zIndex: n.value.length - c, position: "relative" })
      }, [
        g(be, {
          name: o,
          size: t.size
        }, null, 8, ["name", "size"])
      ], 4))), 128)),
      u.value > 0 ? (l(), r("span", {
        key: 0,
        class: "gui-avatar",
        style: F({ width: `${t.size}px`, height: `${t.size}px`, fontSize: `${t.size * 0.34}px`, marginInlineStart: `${-t.size * 0.32}px`, background: "var(--gui-surface-2)", color: "var(--gui-muted)", border: "1.5px solid var(--gui-line)" })
      }, "+" + s(u.value), 5)) : S("", !0)
    ], 8, nl));
  }
}), il = ["aria-valuenow", "aria-label"], Qe = /* @__PURE__ */ W({
  __name: "GuiProgressBar",
  props: {
    value: {},
    label: {},
    tone: {}
  },
  setup(t) {
    const v = t, n = B(() => Math.max(0, Math.min(100, v.value)));
    return (u, d) => (l(), r("div", {
      class: "gui-progress",
      role: "progressbar",
      "aria-valuenow": Math.round(n.value),
      "aria-valuemin": "0",
      "aria-valuemax": "100",
      "aria-label": t.label
    }, [
      a("i", {
        style: F({ width: `${n.value}%`, background: t.tone })
      }, null, 4)
    ], 8, il));
  }
}), yg = /* @__PURE__ */ W({
  __name: "GuiSpinner",
  props: {
    size: { default: 16 }
  },
  setup(t) {
    return (v, n) => (l(), M(e(xt), {
      class: "gui-spin",
      size: t.size,
      "aria-hidden": "true"
    }, null, 8, ["size"]));
  }
}), ol = ["aria-label"], rl = { class: "grid flex-1 gap-1.5" }, ul = /* @__PURE__ */ W({
  __name: "LoadingState",
  props: {
    lang: { default: "ar" },
    rows: { default: 4 },
    label: {}
  },
  setup(t) {
    return (v, n) => (l(), r("div", {
      "aria-busy": "true",
      role: "status",
      "aria-label": t.label ?? e(Ae)(t.lang, "Loading…", "جاري التحميل…"),
      class: "grid gap-2.5 p-1"
    }, [
      (l(!0), r(P, null, O(t.rows, (u) => (l(), r("div", {
        key: u,
        class: "flex items-center gap-3",
        style: F({ opacity: 1 - (u - 1) * 0.16 })
      }, [
        n[0] || (n[0] = a("div", {
          class: "gui-skeleton",
          style: { width: "36px", height: "36px", "border-radius": "50%" }
        }, null, -1)),
        a("div", rl, [
          a("div", {
            class: "gui-skeleton",
            style: F({ height: "13px", width: `${62 - (u - 1) * 7}%` })
          }, null, 4),
          a("div", {
            class: "gui-skeleton",
            style: F({ height: "11px", width: `${38 - (u - 1) * 4}%` })
          }, null, 4)
        ]),
        n[1] || (n[1] = a("div", {
          class: "gui-skeleton",
          style: { height: "22px", width: "72px", "border-radius": "999px" }
        }, null, -1))
      ], 4))), 128))
    ], 8, ol));
  }
}), dl = { class: "grid place-items-center gap-2 px-4 py-12 text-center" }, cl = {
  class: "gui-pop grid place-items-center rounded-full",
  style: { width: "64px", height: "64px", background: "var(--gui-accent-soft)", color: "var(--gui-accent)" }
}, vl = { class: "text-base font-extrabold" }, gl = {
  key: 0,
  class: "max-w-sm text-sm gui-muted"
}, ml = {
  key: 1,
  class: "mt-2"
}, fl = /* @__PURE__ */ W({
  __name: "EmptyState",
  props: {
    lang: { default: "ar" },
    title: {},
    hint: {}
  },
  setup(t) {
    return (v, n) => (l(), r("div", dl, [
      a("span", cl, [
        ie(v.$slots, "icon", {}, () => [
          g(e(kt), {
            size: 28,
            "aria-hidden": "true"
          })
        ])
      ]),
      a("p", vl, s(t.title ?? e(Ae)(t.lang, "Nothing here yet", "لسه مفيش حاجة هنا")), 1),
      t.hint ? (l(), r("p", gl, s(t.hint), 1)) : S("", !0),
      v.$slots.action ? (l(), r("div", ml, [
        ie(v.$slots, "action")
      ])) : S("", !0)
    ]));
  }
}), hl = {
  role: "alert",
  class: "grid place-items-center gap-2 px-4 py-12 text-center"
}, pl = {
  class: "gui-pop grid place-items-center rounded-full",
  style: { width: "64px", height: "64px", background: "var(--gui-danger-soft)", color: "var(--gui-danger)" }
}, bl = { class: "text-base font-extrabold" }, yl = { class: "max-w-sm text-sm gui-muted" }, xl = /* @__PURE__ */ W({
  __name: "ErrorState",
  props: {
    lang: { default: "ar" },
    title: {},
    message: {},
    retryable: { type: Boolean }
  },
  emits: ["retry"],
  setup(t) {
    return (v, n) => (l(), r("div", hl, [
      a("span", pl, [
        g(e(je), {
          size: 28,
          "aria-hidden": "true"
        })
      ]),
      a("p", bl, s(t.title ?? e(Ae)(t.lang, "Something went wrong", "حصلت مشكلة")), 1),
      a("p", yl, s(t.message ?? e(Ae)(t.lang, "We couldn't load this. Check your connection and try again.", "معرفناش نحمّل البيانات. اتأكد من الاتصال وحاول تاني.")), 1),
      t.retryable ? (l(), M(Y, {
        key: 0,
        variant: "ghost",
        size: "sm",
        class: "mt-2",
        onClick: n[0] || (n[0] = (u) => v.$emit("retry"))
      }, {
        default: p(() => [
          g(e(qe), {
            size: 15,
            "aria-hidden": "true"
          }),
          z(s(e(Ae)(t.lang, "Try again", "حاول تاني")), 1)
        ]),
        _: 1
      })) : S("", !0)
    ]));
  }
}), Pt = /* @__PURE__ */ W({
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
    return (v, n) => t.state === "loading" ? (l(), M(ul, {
      key: 0,
      lang: t.lang
    }, null, 8, ["lang"])) : t.state === "error" ? (l(), M(xl, {
      key: 1,
      lang: t.lang,
      retryable: t.retryable,
      onRetry: n[0] || (n[0] = (u) => v.$emit("retry"))
    }, null, 8, ["lang", "retryable"])) : t.state === "empty" ? (l(), M(fl, {
      key: 2,
      lang: t.lang,
      title: t.emptyTitle,
      hint: t.emptyHint
    }, Jt({ _: 2 }, [
      v.$slots.emptyAction ? {
        name: "action",
        fn: p(() => [
          ie(v.$slots, "emptyAction")
        ]),
        key: "0"
      } : void 0
    ]), 1032, ["lang", "title", "hint"])) : ie(v.$slots, "default", {}, void 0, void 0, 3);
  }
}), kl = ["aria-expanded", "aria-label"], Ve = /* @__PURE__ */ W({
  __name: "GuiDropdown",
  props: {
    align: { default: "end" },
    label: {}
  },
  setup(t) {
    const v = I(!1), n = () => v.value = !1, u = dt(v, n);
    return (d, i) => (l(), r("div", {
      ref_key: "wrap",
      ref: u,
      class: "relative inline-block"
    }, [
      a("span", {
        role: "button",
        "aria-haspopup": "menu",
        "aria-expanded": v.value,
        "aria-label": t.label,
        onClick: i[0] || (i[0] = (o) => v.value = !v.value)
      }, [
        ie(d.$slots, "trigger", { open: v.value })
      ], 8, kl),
      v.value ? (l(), r("div", {
        key: 0,
        role: "menu",
        class: "gui-menu gui-scroll",
        style: F({ top: "calc(100% + .45rem)", [t.align === "end" ? "insetInlineEnd" : "insetInlineStart"]: 0, maxHeight: "20rem" })
      }, [
        ie(d.$slots, "default", { close: n })
      ], 4)) : S("", !0)
    ], 512));
  }
}), $l = ["data-danger", "disabled"], wl = { class: "flex-1" }, Cl = {
  key: 0,
  class: "text-xs gui-faint"
}, ge = /* @__PURE__ */ W({
  __name: "GuiMenuItem",
  props: {
    danger: { type: Boolean },
    checked: { type: Boolean },
    hint: {},
    disabled: { type: Boolean }
  },
  setup(t) {
    return (v, n) => (l(), r("button", {
      type: "button",
      role: "menuitem",
      class: "gui-menu-item",
      "data-danger": t.danger || void 0,
      disabled: t.disabled
    }, [
      ie(v.$slots, "icon"),
      a("span", wl, [
        ie(v.$slots, "default")
      ]),
      t.hint ? (l(), r("span", Cl, s(t.hint), 1)) : S("", !0),
      t.checked ? (l(), M(e(Te), {
        key: 1,
        size: 16,
        style: { color: "var(--gui-brand)" },
        "aria-hidden": "true"
      })) : S("", !0)
    ], 8, $l));
  }
}), _l = ["aria-labelledby"], Sl = {
  key: 0,
  class: "flex items-start gap-3 px-6 pt-6"
}, zl = { class: "flex-1" }, Dl = ["id"], Ml = {
  key: 1,
  class: "mt-1 text-sm gui-muted"
}, Al = { class: "px-6 py-5" }, El = {
  key: 1,
  class: "flex flex-wrap justify-end gap-2 px-6 pb-6"
}, nt = /* @__PURE__ */ W({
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
    const n = t, u = v, d = Xt(), i = (o) => {
      o.key === "Escape" && u("close");
    };
    return de(
      () => n.open,
      (o) => {
        o ? (document.addEventListener("keydown", i), document.body.style.overflow = "hidden") : (document.removeEventListener("keydown", i), document.body.style.overflow = "");
      }
    ), Ie(() => {
      document.removeEventListener("keydown", i), document.body.style.overflow = "";
    }), (o, c) => t.open ? (l(), M(Q, {
      key: 0,
      lang: t.lang
    }, {
      default: p(() => [
        a("div", {
          class: "gui-overlay",
          onMousedown: c[1] || (c[1] = he((f) => u("close"), ["self"]))
        }, [
          a("div", {
            role: "dialog",
            "aria-modal": "true",
            "aria-labelledby": t.title ? e(d) : void 0,
            class: "gui-modal gui-scroll",
            style: F({ maxWidth: `${t.width}px` })
          }, [
            t.title || t.description ? (l(), r("header", Sl, [
              a("div", zl, [
                t.title ? (l(), r("h2", {
                  key: 0,
                  id: e(d),
                  class: "text-lg font-extrabold"
                }, s(t.title), 9, Dl)) : S("", !0),
                t.description ? (l(), r("p", Ml, s(t.description), 1)) : S("", !0)
              ]),
              g(Ee, {
                label: e(Ae)(t.lang, "Close", "إغلاق"),
                onClick: c[0] || (c[0] = (f) => u("close"))
              }, {
                default: p(() => [
                  g(e(me), {
                    size: 18,
                    "aria-hidden": "true"
                  })
                ]),
                _: 1
              }, 8, ["label"])
            ])) : S("", !0),
            a("div", Al, [
              ie(o.$slots, "default")
            ]),
            o.$slots.footer ? (l(), r("footer", El, [
              ie(o.$slots, "footer")
            ])) : S("", !0)
          ], 12, _l)
        ], 32)
      ]),
      _: 3
    }, 8, ["lang"])) : S("", !0);
  }
}), Vl = ["aria-label"], Tl = /* @__PURE__ */ W({
  __name: "GuiDrawer",
  props: {
    open: { type: Boolean },
    lang: { default: "ar" },
    label: {}
  },
  emits: ["close"],
  setup(t, { emit: v }) {
    const n = t, u = v, d = (i) => {
      i.key === "Escape" && u("close");
    };
    return de(() => n.open, (i) => {
      i ? (document.addEventListener("keydown", d), document.body.style.overflow = "hidden") : (document.removeEventListener("keydown", d), document.body.style.overflow = "");
    }), Ie(() => {
      document.removeEventListener("keydown", d), document.body.style.overflow = "";
    }), (i, o) => t.open ? (l(), M(Q, {
      key: 0,
      lang: t.lang
    }, {
      default: p(() => [
        a("div", {
          class: "gui-drawer-wrap",
          onMousedown: o[0] || (o[0] = he((c) => u("close"), ["self"]))
        }, [
          a("aside", {
            class: "gui-drawer gui-scroll",
            role: "dialog",
            "aria-modal": "true",
            "aria-label": t.label
          }, [
            ie(i.$slots, "default")
          ], 8, Vl)
        ], 32)
      ]),
      _: 3
    }, 8, ["lang"])) : S("", !0);
  }
}), ql = {
  class: "pointer-events-none fixed bottom-5 inset-inline-end-5 z-[90] grid w-[min(22rem,calc(100vw-2rem))] gap-2",
  "aria-live": "polite"
}, Rl = { class: "min-w-0 flex-1" }, Pl = { class: "text-sm font-extrabold" }, Bl = {
  key: 0,
  class: "text-xs gui-muted"
}, Il = ["onClick"], Fl = ["aria-label", "onClick"], ze = /* @__PURE__ */ W({
  __name: "ToastStack",
  props: {
    toasts: {},
    lang: { default: "ar" }
  },
  emits: ["dismiss"],
  setup(t, { emit: v }) {
    const n = v, u = (i) => i === "danger" ? ut : i === "info" ? $t : _e, d = (i) => i === "danger" ? "var(--gui-danger)" : i === "info" ? "var(--gui-info)" : "var(--gui-success)";
    return (i, o) => (l(), M(Q, { lang: t.lang }, {
      default: p(() => [
        a("div", ql, [
          (l(!0), r(P, null, O(t.toasts, (c) => (l(), r("div", {
            key: c.id,
            class: "gui-toast-in pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5",
            style: { background: "var(--gui-surface)", "border-color": "var(--gui-line)", "box-shadow": "var(--gui-shadow-lg)" },
            role: "status"
          }, [
            (l(), M(ce(u(c.tone)), {
              size: 19,
              style: F({ color: d(c.tone) }),
              "aria-hidden": "true",
              class: "mt-0.5 flex-none"
            }, null, 8, ["style"])),
            a("div", Rl, [
              a("p", Pl, s(c.title), 1),
              c.hint ? (l(), r("p", Bl, s(c.hint), 1)) : S("", !0),
              c.action ? (l(), r("button", {
                key: 1,
                type: "button",
                class: "mt-1 text-xs font-extrabold",
                style: { color: "var(--gui-brand-strong)" },
                onClick: (f) => {
                  c.action.onClick(), n("dismiss", c.id);
                }
              }, s(c.action.label), 9, Il)) : S("", !0)
            ]),
            a("button", {
              type: "button",
              class: "gui-icon-btn",
              style: { width: "1.7rem", height: "1.7rem" },
              "aria-label": e(Ae)(t.lang, "Dismiss", "إغلاق"),
              onClick: (f) => n("dismiss", c.id)
            }, [
              g(e(me), {
                size: 14,
                "aria-hidden": "true"
              })
            ], 8, Fl)
          ]))), 128))
        ])
      ]),
      _: 1
    }, 8, ["lang"]));
  }
}), Ol = ["aria-label"], Ul = ["aria-checked", "onClick"], vt = /* @__PURE__ */ W({
  __name: "SegmentedControl",
  props: /* @__PURE__ */ te({
    options: {},
    label: {}
  }, {
    modelValue: { required: !0 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const v = se(t, "modelValue");
    return (n, u) => (l(), r("div", {
      class: "inline-flex rounded-full border p-1",
      style: { background: "var(--gui-surface-2)", "border-color": "var(--gui-line)" },
      role: "radiogroup",
      "aria-label": t.label
    }, [
      (l(!0), r(P, null, O(t.options, (d) => (l(), r("button", {
        key: d.value,
        type: "button",
        role: "radio",
        "aria-checked": v.value === d.value,
        class: "rounded-full px-3.5 py-1.5 text-[13px] font-bold transition-all",
        style: F(v.value === d.value ? { background: "var(--gui-surface)", color: "var(--gui-ink)", boxShadow: "var(--gui-shadow)" } : { color: "var(--gui-muted)" }),
        onClick: (i) => v.value = d.value
      }, s(d.label), 13, Ul))), 128))
    ], 8, Ol));
  }
}), ke = /* @__PURE__ */ W({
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
    const v = t, { lang: n, tr: u } = ee(v), d = {
      success: { fg: "var(--gui-success)", bg: "var(--gui-success-soft)", solid: "#15803d" },
      warning: { fg: "var(--gui-warning)", bg: "var(--gui-warning-soft)", solid: "#d97706" },
      danger: { fg: "var(--gui-danger)", bg: "var(--gui-danger-soft)", solid: "#c62828" },
      info: { fg: "var(--gui-info)", bg: "var(--gui-info-soft)", solid: "#0369a1" },
      neutral: { fg: "var(--gui-muted)", bg: "var(--gui-surface-2)", solid: "#64748b" },
      brand: { fg: "var(--gui-brand-strong)", bg: "var(--gui-brand-soft)", solid: "var(--gui-brand)" }
    }, i = B(() => pe[v.status]), o = B(() => v.tone ?? i.value.tone), c = B(() => d[o.value]), f = B(() => v.label ?? u(i.value.en, i.value.ar)), x = B(() => o.value === "success" ? _e : o.value === "danger" ? ut : o.value === "warning" ? wt : o.value === "neutral" ? ea : ta);
    return (h, C) => (l(), M(Q, {
      lang: e(n),
      dir: t.dir,
      class: "inline-block"
    }, {
      default: p(() => [
        t.variant === "dot" ? (l(), r("span", {
          key: 0,
          class: le(["inline-flex items-center gap-1.5 font-bold", t.size === "sm" ? "text-xs" : "text-[13px]"]),
          style: F({ color: c.value.fg })
        }, [
          a("span", {
            class: le(["gui-dot", t.pulse && "gui-dot-pulse"]),
            style: F({ background: c.value.fg, color: c.value.fg }),
            "aria-hidden": "true"
          }, null, 6),
          z(" " + s(f.value), 1)
        ], 6)) : (l(), r("span", {
          key: 1,
          class: le(["inline-flex items-center gap-1.5 rounded-full font-extrabold", t.size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs"]),
          style: F(t.variant === "solid" ? { background: c.value.solid, color: "#fff", boxShadow: `0 4px 12px -4px ${c.value.solid}` } : { background: c.value.bg, color: c.value.fg, border: `1px solid color-mix(in srgb, ${c.value.fg} 22%, transparent)` })
        }, [
          t.icon ? (l(), M(ce(x.value), {
            key: 0,
            size: t.size === "sm" ? 12 : 14,
            "aria-hidden": "true"
          }, null, 8, ["size"])) : (l(), r("span", {
            key: 1,
            class: le(["gui-dot", t.pulse && "gui-dot-pulse"]),
            style: F({ width: "6px", height: "6px", background: t.variant === "solid" ? "#fff" : c.value.fg, color: c.value.fg }),
            "aria-hidden": "true"
          }, null, 6)),
          z(" " + s(f.value), 1)
        ], 6))
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), jl = {
  key: 0,
  class: "flex flex-wrap items-center gap-2.5 px-5 pb-4 pt-5"
}, Gl = { class: "me-auto grid leading-tight" }, Ll = { class: "text-lg font-extrabold" }, Nl = {
  class: "text-[13px] gui-muted",
  "aria-live": "polite"
}, Wl = {
  key: 0,
  class: "relative min-w-52 flex-1 sm:max-w-72"
}, Kl = ["placeholder", "aria-label"], Yl = ["aria-label"], Hl = { class: "gui-eyebrow px-3 pb-1 pt-2" }, Jl = {
  key: 1,
  class: "px-5 pt-4 text-sm font-extrabold"
}, Xl = { class: "gui-muted" }, Ql = ["aria-label"], Zl = ["data-active"], en = { class: "gui-count gui-num" }, tn = ["data-active", "onClick"], an = { class: "gui-count gui-num" }, ln = {
  key: 0,
  class: "ms-auto inline-flex items-center gap-2 text-[13px] font-extrabold",
  style: { color: "var(--gui-brand-strong)" },
  "aria-live": "polite"
}, nn = {
  key: 0,
  class: "grid gap-3 px-5 pb-5 sm:grid-cols-2 lg:grid-cols-3"
}, sn = ["data-selected"], on = { class: "flex items-start gap-3" }, rn = { class: "min-w-0 flex-1" }, un = { class: "block truncate" }, dn = { class: "text-[11px] font-bold gui-faint" }, cn = { class: "flex items-center gap-2" }, vn = { class: "gui-num flex-1" }, gn = { class: "text-xs gui-muted" }, mn = {
  key: 1,
  class: "gui-scroll overflow-x-auto"
}, fn = { class: "gui-table" }, hn = {
  key: 0,
  scope: "col",
  style: { width: "44px" }
}, pn = ["aria-sort"], bn = ["aria-label", "onClick"], yn = {
  scope: "col",
  style: { width: "52px" }
}, xn = { class: "sr-only" }, kn = ["data-selected", "onClick"], $n = {
  key: 2,
  class: "flex items-center gap-3"
}, wn = { class: "grid leading-tight" }, Cn = {
  key: 3,
  dir: "ltr",
  class: "gui-num text-[13px] font-bold",
  style: { color: "var(--gui-brand-strong)" }
}, _n = {
  key: 4,
  class: "gui-tag gui-num"
}, Sn = {
  key: 5,
  class: "gui-muted"
}, zn = {
  key: 7,
  class: "gui-num"
}, Dn = ["href"], Mn = {
  class: "flex flex-wrap items-center gap-3 border-t px-5 py-3.5",
  style: { "border-color": "var(--gui-line)" }
}, An = {
  class: "text-[13px] font-bold gui-muted",
  "aria-live": "polite"
}, En = { class: "ms-auto flex items-center gap-2 text-[13px] font-bold gui-muted" }, Vn = ["aria-label"], Tn = ["value"], qn = ["aria-label"], Rn = ["data-active", "aria-label", "aria-current", "onClick"], Pn = /* @__PURE__ */ W({
  __name: "ResourceTable",
  props: /* @__PURE__ */ te({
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
  emits: /* @__PURE__ */ te(["rowClick", "add", "retry", "edit"], ["update:selected"]),
  setup(t, { emit: v }) {
    const n = t, u = se(t, "selected"), d = v, { lang: i, tr: o } = ee(n), c = I(""), f = I("all"), x = I({ key: "date", dir: -1 }), h = I(0), C = I(n.pageSize), w = I(/* @__PURE__ */ new Set()), y = I(/* @__PURE__ */ new Set()), V = B(() => n.rows ?? ct), G = B(() => [
      { key: "customer", header: { en: "Customer", ar: "العميل" }, sortable: !0, value: (L) => L.customer },
      { key: "id", header: { en: "Order", ar: "الطلب" }, sortable: !0 },
      { key: "city", header: { en: "City", ar: "المدينة" }, sortable: !0, hideable: !0 },
      { key: "items", header: { en: "Items", ar: "المنتجات" }, sortable: !0, align: "center", hideable: !0 },
      { key: "date", header: { en: "Date", ar: "التاريخ" }, sortable: !0, hideable: !0 },
      { key: "status", header: { en: "Status", ar: "الحالة" }, sortable: !0 },
      { key: "total", header: { en: "Total", ar: "الإجمالي" }, sortable: !0, align: "end" }
    ]), T = B(() => n.columns ?? G.value), A = B(() => T.value.filter((L) => !w.value.has(L.key))), $ = (L) => typeof L.header == "string" ? L.header : o(L.header.en, L.header.ar), k = (L) => {
      var K;
      return ((K = n.getStatus) == null ? void 0 : K.call(n, L)) ?? L.status;
    }, m = B(() => V.value.filter((L) => !y.value.has(L.id))), b = B(() => {
      const L = c.value.trim().toLowerCase();
      return m.value.filter((K) => {
        var Z;
        return f.value !== "all" && k(K) !== f.value ? !1 : L ? (((Z = n.searchText) == null ? void 0 : Z.call(n, K)) ?? Object.values(K).join(" ")).toLowerCase().includes(L) : !0;
      });
    }), D = B(() => {
      const L = T.value.find((K) => K.key === x.value.key);
      return [...b.value].sort((K, R) => {
        var gt, mt;
        const Z = ((gt = L == null ? void 0 : L.value) == null ? void 0 : gt.call(L, K)) ?? K[x.value.key], Me = ((mt = L == null ? void 0 : L.value) == null ? void 0 : mt.call(L, R)) ?? R[x.value.key];
        return (typeof Z == "number" && typeof Me == "number" ? Z - Me : String(Z ?? "").localeCompare(String(Me ?? ""), i.value)) * x.value.dir;
      });
    }), q = B(() => Math.max(1, Math.ceil(D.value.length / C.value))), E = B(() => Math.min(h.value, q.value - 1)), _ = B(() => D.value.slice(E.value * C.value, E.value * C.value + C.value));
    de([c, f, C], () => h.value = 0);
    const U = B(() => new Set(u.value)), j = B(() => _.value.map((L) => L.id)), X = B(() => j.value.length > 0 && j.value.every((L) => U.value.has(L))), H = B(() => j.value.some((L) => U.value.has(L)));
    function J(L) {
      u.value = U.value.has(L) ? u.value.filter((K) => K !== L) : [...u.value, L];
    }
    function ue() {
      u.value = X.value ? u.value.filter((L) => !j.value.includes(L)) : [.../* @__PURE__ */ new Set([...u.value, ...j.value])];
    }
    const De = B(() => b.value.reduce((L, K) => L + (Number(K.total) || 0), 0)), jt = B(() => {
      const L = /* @__PURE__ */ new Map();
      for (const K of m.value) {
        const R = k(K);
        R && L.set(R, (L.get(R) ?? 0) + 1);
      }
      return L;
    }), Gt = () => {
      c.value = "", f.value = "all";
    };
    function Lt() {
      Le("orders.csv", tt(D.value.map((L) => Object.fromEntries(A.value.map((K) => {
        var R;
        return [
          $(K),
          ((R = K.value) == null ? void 0 : R.call(K, L)) ?? L[K.key] ?? ""
        ];
      })))), "text/csv;charset=utf-8");
    }
    function Nt(L) {
      L.sortable && (x.value = x.value.key === L.key ? { key: L.key, dir: x.value.dir * -1 } : { key: L.key, dir: 1 });
    }
    function Wt(L) {
      const K = new Set(w.value);
      K.has(L) ? K.delete(L) : K.add(L), w.value = K;
    }
    const fe = (L) => L, Kt = (L, K) => String(K[L.key] ?? "—");
    return (L, K) => (l(), M(Q, {
      lang: e(i),
      dir: t.dir
    }, {
      default: p(() => [
        g($e, { class: "overflow-hidden" }, {
          default: p(() => [
            t.variant !== "compact" ? (l(), r("div", jl, [
              a("div", Gl, [
                a("h3", Ll, s(t.title ?? e(o)("Orders", "الطلبات")), 1),
                a("p", Nl, s(t.subtitle ?? e(o)(
                  `${b.value.length} of ${m.value.length} orders · ${e(ae)(De.value, e(i))} total`,
                  `${e(N)(b.value.length, e(i))} من ${e(N)(m.value.length, e(i))} طلب · الإجمالي ${e(ae)(De.value, e(i))}`
                )), 1)
              ]),
              t.searchable ? (l(), r("label", Wl, [
                g(e(Ge), {
                  size: 17,
                  "aria-hidden": "true",
                  class: "absolute top-1/2 -translate-y-1/2",
                  style: { "inset-inline-start": ".8rem", color: "var(--gui-faint)" }
                }),
                ne(a("input", {
                  "onUpdate:modelValue": K[0] || (K[0] = (R) => c.value = R),
                  type: "search",
                  class: "gui-input",
                  style: F({ paddingInlineStart: "2.5rem", paddingInlineEnd: c.value ? "3rem" : void 0 }),
                  placeholder: e(o)("Search name, phone, order…", "دوّر بالاسم أو الموبايل أو رقم الطلب…"),
                  "aria-label": e(o)("Search rows", "ابحث في الصفوف"),
                  onKeydown: K[1] || (K[1] = xe((R) => c.value && (c.value = ""), ["escape"]))
                }, null, 44, Kl), [
                  [re, c.value]
                ]),
                c.value ? (l(), r("button", {
                  key: 0,
                  type: "button",
                  "aria-label": e(o)("Clear search", "امسح البحث"),
                  class: "absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center",
                  style: { "inset-inline-end": ".1rem", color: "var(--gui-faint)" },
                  onClick: K[2] || (K[2] = (R) => c.value = "")
                }, [
                  g(e(me), {
                    size: 16,
                    "aria-hidden": "true"
                  })
                ], 8, Yl)) : S("", !0)
              ])) : S("", !0),
              g(Ve, {
                label: e(o)("Toggle columns", "إظهار الأعمدة")
              }, {
                trigger: p(() => [
                  g(Y, {
                    variant: "ghost",
                    size: "sm"
                  }, {
                    default: p(() => [
                      g(e(aa), {
                        size: 16,
                        "aria-hidden": "true"
                      }),
                      z(s(e(o)("Columns", "الأعمدة")), 1)
                    ]),
                    _: 1
                  })
                ]),
                default: p(() => [
                  a("p", Hl, s(e(o)("Visible columns", "الأعمدة الظاهرة")), 1),
                  (l(!0), r(P, null, O(T.value, (R) => (l(), M(ge, {
                    key: R.key,
                    checked: !w.value.has(R.key),
                    disabled: R.hideable === !1,
                    onClick: (Z) => Wt(R.key)
                  }, {
                    default: p(() => [
                      z(s($(R)), 1)
                    ]),
                    _: 2
                  }, 1032, ["checked", "disabled", "onClick"]))), 128))
                ]),
                _: 1
              }, 8, ["label"]),
              g(Y, {
                variant: "ghost",
                size: "sm",
                onClick: Lt
              }, {
                default: p(() => [
                  g(e(Ne), {
                    size: 16,
                    "aria-hidden": "true"
                  }),
                  K[12] || (K[12] = z("CSV ", -1))
                ]),
                _: 1
              }),
              g(Y, {
                size: "sm",
                onClick: K[3] || (K[3] = (R) => d("add"))
              }, {
                default: p(() => [
                  g(e(Re), {
                    size: 16,
                    "aria-hidden": "true"
                  }),
                  z(s(e(o)("New order", "طلب جديد")), 1)
                ]),
                _: 1
              })
            ])) : (l(), r("p", Jl, [
              z(s(t.title ?? e(o)("Orders", "الطلبات")) + " — ", 1),
              a("span", Xl, s(e(o)(`${b.value.length} rows`, `${e(N)(b.value.length, e(i))} صف`)), 1)
            ])),
            t.variant === "connected" && t.statusFilters.length ? (l(), r("div", {
              key: 2,
              class: "flex flex-wrap items-center gap-2 px-5 pb-4",
              role: "group",
              "aria-label": e(o)("Filter by status", "فلتر بالحالة")
            }, [
              a("button", {
                type: "button",
                class: "gui-chip",
                "data-active": f.value === "all",
                onClick: K[4] || (K[4] = (R) => f.value = "all")
              }, [
                z(s(e(o)("All", "الكل")), 1),
                a("span", en, s(e(N)(m.value.length, e(i))), 1)
              ], 8, Zl),
              (l(!0), r(P, null, O(t.statusFilters, (R) => (l(), r("button", {
                key: R,
                type: "button",
                class: "gui-chip",
                "data-active": f.value === R,
                onClick: (Z) => f.value = f.value === R ? "all" : R
              }, [
                z(s(e(o)(e(pe)[R].en, e(pe)[R].ar)) + " ", 1),
                a("span", an, s(e(N)(jt.value.get(R) ?? 0, e(i))), 1)
              ], 8, tn))), 128)),
              u.value.length ? (l(), r("span", ln, [
                z(s(e(o)(`${u.value.length} selected`, `تم تحديد ${e(N)(u.value.length, e(i))}`)) + " ", 1),
                a("button", {
                  type: "button",
                  class: "gui-muted",
                  onClick: K[5] || (K[5] = (R) => u.value = [])
                }, s(e(o)("Clear", "إلغاء")), 1)
              ])) : S("", !0)
            ], 8, Ql)) : S("", !0),
            g(Pt, {
              state: D.value.length === 0 && t.state === "ready" ? "empty" : t.state,
              lang: e(i),
              retryable: "",
              "empty-title": c.value || f.value !== "all" ? e(o)("No orders match your filters", "مفيش طلبات مطابقة للفلاتر") : e(o)("No orders yet", "لسه مفيش طلبات"),
              "empty-hint": e(o)("Try a different search, or clear the filters to see everything.", "جرّب بحث تاني، أو امسح الفلاتر عشان تشوف كل حاجة."),
              onRetry: K[8] || (K[8] = (R) => d("retry"))
            }, {
              emptyAction: p(() => [
                g(Y, {
                  variant: "soft",
                  size: "sm",
                  onClick: Gt
                }, {
                  default: p(() => [
                    z(s(e(o)("Clear filters", "امسح الفلاتر")), 1)
                  ]),
                  _: 1
                })
              ]),
              default: p(() => [
                t.variant === "cards" ? (l(), r("div", nn, [
                  (l(!0), r(P, null, O(_.value, (R) => (l(), r("article", {
                    key: R.id,
                    class: "gui-inset grid gap-2 p-4",
                    "data-selected": U.value.has(R.id) || void 0
                  }, [
                    a("div", on, [
                      t.selectable ? (l(), M(ye, {
                        key: 0,
                        "model-value": U.value.has(R.id),
                        "aria-label": e(o)(`Select ${R.id}`, `حدّد ${R.id}`),
                        "onUpdate:modelValue": (Z) => J(R.id)
                      }, null, 8, ["model-value", "aria-label", "onUpdate:modelValue"])) : S("", !0),
                      g(be, {
                        name: fe(R).customer ?? String(R.id),
                        size: 40
                      }, null, 8, ["name"]),
                      a("div", rn, [
                        a("strong", un, s(fe(R).customer ?? R.id), 1),
                        a("span", dn, s(R.id) + " · " + s(e(N)(fe(R).items ?? 0, e(i))) + " " + s(e(o)("items", "منتج")), 1)
                      ]),
                      k(R) ? (l(), M(ke, {
                        key: 1,
                        status: k(R),
                        lang: e(i),
                        size: "sm"
                      }, null, 8, ["status", "lang"])) : S("", !0)
                    ]),
                    a("div", cn, [
                      a("strong", vn, s(e(ae)(fe(R).total ?? 0, e(i))), 1),
                      a("span", gn, s(fe(R).city), 1),
                      g(Y, {
                        size: "sm",
                        variant: "soft",
                        onClick: (Z) => d("rowClick", R)
                      }, {
                        default: p(() => [
                          g(e(la), {
                            size: 15,
                            "aria-hidden": "true"
                          }),
                          z(s(e(o)("Details", "التفاصيل")), 1)
                        ]),
                        _: 1
                      }, 8, ["onClick"])
                    ])
                  ], 8, sn))), 128))
                ])) : (l(), r("div", mn, [
                  a("table", fn, [
                    a("thead", null, [
                      a("tr", null, [
                        t.selectable ? (l(), r("th", hn, [
                          g(ye, {
                            "model-value": X.value,
                            indeterminate: H.value && !X.value,
                            "aria-label": e(o)("Select all on this page", "حدّد كل اللي في الصفحة"),
                            "onUpdate:modelValue": ue
                          }, null, 8, ["model-value", "indeterminate", "aria-label"])
                        ])) : S("", !0),
                        (l(!0), r(P, null, O(A.value, (R) => (l(), r("th", {
                          key: R.key,
                          scope: "col",
                          style: F({ textAlign: R.align === "end" ? "end" : R.align === "center" ? "center" : "start" }),
                          "aria-sort": x.value.key === R.key ? x.value.dir === 1 ? "ascending" : "descending" : void 0
                        }, [
                          R.sortable ? (l(), r("button", {
                            key: 0,
                            type: "button",
                            class: "inline-flex items-center gap-1 font-extrabold uppercase",
                            "aria-label": e(o)(`Sort by ${$(R)}`, `رتّب حسب ${$(R)}`),
                            onClick: (Z) => Nt(R)
                          }, [
                            z(s($(R)) + " ", 1),
                            x.value.key === R.key && x.value.dir === 1 ? (l(), M(e(na), {
                              key: 0,
                              size: 13,
                              "aria-hidden": "true"
                            })) : x.value.key === R.key ? (l(), M(e(sa), {
                              key: 1,
                              size: 13,
                              "aria-hidden": "true"
                            })) : (l(), M(e(ia), {
                              key: 2,
                              size: 13,
                              "aria-hidden": "true",
                              class: "opacity-40"
                            }))
                          ], 8, bn)) : (l(), r(P, { key: 1 }, [
                            z(s($(R)), 1)
                          ], 64))
                        ], 12, pn))), 128)),
                        a("th", yn, [
                          a("span", xn, s(e(o)("Actions", "إجراءات")), 1)
                        ])
                      ])
                    ]),
                    a("tbody", null, [
                      (l(!0), r(P, null, O(_.value, (R) => (l(), r("tr", {
                        key: R.id,
                        "data-selected": U.value.has(R.id) || void 0,
                        class: le(t.variant === "compact" ? "[&>td]:py-2" : void 0),
                        onClick: (Z) => d("rowClick", R)
                      }, [
                        t.selectable ? (l(), r("td", {
                          key: 0,
                          onClick: K[6] || (K[6] = he(() => {
                          }, ["stop"]))
                        }, [
                          g(ye, {
                            "model-value": U.value.has(R.id),
                            "aria-label": e(o)(`Select ${R.id}`, `حدّد ${R.id}`),
                            "onUpdate:modelValue": (Z) => J(R.id)
                          }, null, 8, ["model-value", "aria-label", "onUpdate:modelValue"])
                        ])) : S("", !0),
                        (l(!0), r(P, null, O(A.value, (Z) => (l(), r("td", {
                          key: Z.key,
                          style: F({ textAlign: Z.align === "end" ? "end" : Z.align === "center" ? "center" : "start" })
                        }, [
                          ie(L.$slots, `cell-${Z.key}`, {
                            row: R,
                            column: Z
                          }, () => [
                            Z.render && typeof Z.render(R) != "string" ? (l(), M(ce(Z.render(R)), { key: 0 })) : Z.render ? (l(), r(P, { key: 1 }, [
                              z(s(Z.render(R)), 1)
                            ], 64)) : Z.key === "customer" ? (l(), r("span", $n, [
                              g(be, {
                                name: fe(R).customer,
                                size: 38
                              }, null, 8, ["name"]),
                              a("span", wn, [
                                a("strong", null, s(fe(R).customer), 1),
                                a("span", {
                                  class: "text-xs gui-muted",
                                  dir: "ltr",
                                  style: F({ textAlign: e(i) === "ar" ? "right" : "left" })
                                }, s(fe(R).phone), 5)
                              ])
                            ])) : Z.key === "id" ? (l(), r("code", Cn, s(R.id), 1)) : Z.key === "items" ? (l(), r("span", _n, s(e(N)(fe(R).items, e(i))), 1)) : Z.key === "date" ? (l(), r("span", Sn, s(e(Ce)(fe(R).date, e(i))), 1)) : Z.key === "status" && k(R) ? (l(), M(ke, {
                              key: 6,
                              status: k(R),
                              lang: e(i),
                              pulse: k(R) === "pending"
                            }, null, 8, ["status", "lang", "pulse"])) : Z.key === "total" ? (l(), r("strong", zn, s(e(ae)(fe(R).total, e(i))), 1)) : (l(), r(P, { key: 8 }, [
                              z(s(Kt(Z, R)), 1)
                            ], 64))
                          ])
                        ], 4))), 128)),
                        a("td", {
                          onClick: K[7] || (K[7] = he(() => {
                          }, ["stop"]))
                        }, [
                          g(Ve, {
                            label: e(o)("Row actions", "إجراءات الصف")
                          }, {
                            trigger: p(() => [
                              g(Ee, {
                                label: e(o)("Row actions", "إجراءات الصف")
                              }, {
                                default: p(() => [
                                  g(e(Ct), {
                                    size: 18,
                                    "aria-hidden": "true"
                                  })
                                ]),
                                _: 1
                              }, 8, ["label"])
                            ]),
                            default: p(({ close: Z }) => [
                              g(ge, {
                                onClick: (Me) => {
                                  d("rowClick", R), Z();
                                }
                              }, {
                                default: p(() => [
                                  z(s(e(o)("View details", "عرض التفاصيل")), 1)
                                ]),
                                _: 1
                              }, 8, ["onClick"]),
                              g(ge, {
                                onClick: (Me) => {
                                  d("edit", R), Z();
                                }
                              }, {
                                default: p(() => [
                                  z(s(e(o)("Edit", "تعديل")), 1)
                                ]),
                                _: 1
                              }, 8, ["onClick"]),
                              fe(R).phone ? (l(), M(ge, {
                                key: 0,
                                onClick: (Me) => Z()
                              }, {
                                default: p(() => [
                                  a("a", {
                                    href: `tel:${fe(R).phone.replace(/\s/g, "")}`
                                  }, s(e(o)("Call customer", "اتصال بالعميل")), 9, Dn)
                                ]),
                                _: 2
                              }, 1032, ["onClick"])) : S("", !0),
                              K[13] || (K[13] = a("hr", {
                                class: "gui-divider",
                                style: { margin: ".35rem .4rem" }
                              }, null, -1)),
                              g(ge, {
                                danger: "",
                                onClick: (Me) => {
                                  y.value = /* @__PURE__ */ new Set([...y.value, R.id]), Z();
                                }
                              }, {
                                default: p(() => [
                                  z(s(e(o)("Delete", "حذف")), 1)
                                ]),
                                _: 1
                              }, 8, ["onClick"])
                            ]),
                            _: 2
                          }, 1032, ["label"])
                        ])
                      ], 10, kn))), 128))
                    ])
                  ])
                ]))
              ]),
              _: 3
            }, 8, ["state", "lang", "empty-title", "empty-hint"]),
            a("footer", Mn, [
              a("span", An, s(D.value.length === 0 ? e(o)("No rows", "مفيش صفوف") : e(o)(
                `${E.value * C.value + 1}–${Math.min(D.value.length, E.value * C.value + C.value)} of ${D.value.length}`,
                `${e(N)(E.value * C.value + 1, e(i))}–${e(N)(Math.min(D.value.length, E.value * C.value + C.value), e(i))} من ${e(N)(D.value.length, e(i))}`
              )), 1),
              a("label", En, [
                z(s(e(o)("Per page", "في الصفحة")) + " ", 1),
                ne(a("select", {
                  "onUpdate:modelValue": K[9] || (K[9] = (R) => C.value = R),
                  class: "gui-input w-auto py-1.5",
                  "aria-label": e(o)("Rows per page", "عدد الصفوف في الصفحة")
                }, [
                  (l(), r(P, null, O([5, 6, 10, 20], (R) => a("option", {
                    key: R,
                    value: R
                  }, s(e(N)(R, e(i))), 9, Tn)), 64))
                ], 8, Vn), [
                  [
                    Ue,
                    C.value,
                    void 0,
                    { number: !0 }
                  ]
                ])
              ]),
              a("nav", {
                class: "flex items-center gap-1",
                "aria-label": e(o)("Pagination", "الصفحات")
              }, [
                g(Ee, {
                  label: e(o)("Previous page", "الصفحة اللي قبلها"),
                  disabled: E.value === 0,
                  onClick: K[10] || (K[10] = (R) => h.value = E.value - 1)
                }, {
                  default: p(() => [
                    g(e(He), {
                      size: 16,
                      "aria-hidden": "true",
                      class: "rtl:rotate-180"
                    })
                  ]),
                  _: 1
                }, 8, ["label", "disabled"]),
                (l(!0), r(P, null, O(q.value, (R) => (l(), r("button", {
                  key: R,
                  type: "button",
                  class: "gui-chip gui-num",
                  "data-active": E.value === R - 1,
                  "aria-label": e(o)(`Page ${R}`, `صفحة ${e(N)(R, e(i))}`),
                  "aria-current": E.value === R - 1 ? "page" : void 0,
                  onClick: (Z) => h.value = R - 1
                }, s(e(N)(R, e(i))), 9, Rn))), 128)),
                g(Ee, {
                  label: e(o)("Next page", "الصفحة اللي بعدها"),
                  disabled: E.value >= q.value - 1,
                  onClick: K[11] || (K[11] = (R) => h.value = E.value + 1)
                }, {
                  default: p(() => [
                    g(e(Je), {
                      size: 16,
                      "aria-hidden": "true",
                      class: "rtl:rotate-180"
                    })
                  ]),
                  _: 1
                }, 8, ["label", "disabled"])
              ], 8, qn)
            ])
          ]),
          _: 3
        })
      ]),
      _: 3
    }, 8, ["lang", "dir"]));
  }
}), Bn = {
  key: 0,
  class: "grid gap-3"
}, In = { class: "gui-eyebrow" }, Fn = ["aria-label"], On = ["data-active", "aria-pressed", "onClick"], Un = ["data-active", "aria-pressed", "onClick"], jn = ["aria-label"], Gn = ["data-active", "aria-pressed", "onClick"], Ln = { class: "mb-2 flex items-center gap-2" }, Nn = { class: "flex-1 font-extrabold" }, Wn = {
  key: 0,
  class: "gui-tag"
}, Kn = ["aria-expanded", "onClick"], Yn = { class: "flex-1" }, Hn = {
  key: 0,
  class: "gui-tag"
}, Jn = {
  key: 0,
  class: "grid gap-1 pb-2"
}, Xn = ["value", "aria-label"], Qn = { class: "flex justify-between text-xs font-bold gui-muted" }, Zn = {
  class: "gui-num",
  style: { color: "var(--gui-ink)" }
}, es = {
  key: 5,
  class: "flex flex-wrap gap-1.5"
}, ts = ["data-active", "onClick"], as = {
  key: 2,
  class: "grid gap-3"
}, ls = { class: "flex flex-wrap items-center gap-2" }, ns = { class: "gui-input flex min-w-56 flex-1 items-center gap-2" }, ss = ["value", "placeholder", "aria-label"], is = ["aria-label", "value"], os = { value: "" }, rs = ["value"], us = ["aria-label", "value"], ds = { value: "" }, cs = ["value"], vs = ["aria-label", "value"], gs = ["value"], ms = {
  key: 0,
  class: "flex flex-wrap items-center gap-1.5",
  "aria-live": "polite"
}, fs = { class: "text-xs font-extrabold gui-muted" }, hs = ["aria-label", "onClick"], ps = { class: "ms-auto text-xs font-bold gui-muted" }, pt = {
  query: "",
  statuses: [],
  cities: [],
  channels: [],
  assignees: [],
  maxAmount: 15e3,
  datePreset: "all"
}, bs = (t) => (t.query ? 1 : 0) + t.statuses.length + t.cities.length + t.channels.length + t.assignees.length + (t.maxAmount < 15e3 ? 1 : 0) + (t.datePreset !== "all" ? 1 : 0), ys = /* @__PURE__ */ W({
  __name: "FilterBar",
  props: /* @__PURE__ */ te({
    lang: {},
    locale: {},
    dir: {},
    variant: { default: "horizontal" },
    resultCount: {},
    totalCount: { default: 128 }
  }, {
    modelValue: { default: () => ({ ...pt }) },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const v = t, n = se(t, "modelValue"), { lang: u, tr: d } = ee(v), i = I(/* @__PURE__ */ new Set(["status", "city", "amount"])), o = ["القاهرة", "الجيزة", "الإسكندرية", "المنصورة", "طنطا", "أسيوط"], c = [
      { en: "Store", ar: "المتجر" },
      { en: "WhatsApp", ar: "واتساب" },
      { en: "Instagram", ar: "انستجرام" }
    ], f = ["أحمد الشاذلي", "سارة محمود", "كريم سامي", "نورهان خالد"], x = ["paid", "pending", "processing", "shipped", "overdue", "cancelled"], h = [
      { key: "today", en: "Today", ar: "النهارده" },
      { key: "week", en: "This week", ar: "الأسبوع دا" },
      { key: "month", en: "This month", ar: "الشهر دا" },
      { key: "all", en: "All time", ar: "كل الوقت" }
    ], C = B(() => bs(n.value)), w = B(() => v.resultCount ?? Math.max(3, v.totalCount - C.value * 17));
    function y($) {
      n.value = { ...n.value, ...$ };
    }
    function V($, k) {
      return $.includes(k) ? $.filter((m) => m !== k) : [...$, k];
    }
    const G = B(() => {
      const $ = n.value, k = [];
      if ($.query && k.push({ key: "q", label: `“${$.query}”`, clear: () => y({ query: "" }) }), $.statuses.forEach((m) => k.push({
        key: `s-${m}`,
        label: d(pe[m].en, pe[m].ar),
        clear: () => y({ statuses: $.statuses.filter((b) => b !== m) })
      })), $.cities.forEach((m) => k.push({ key: `c-${m}`, label: m, clear: () => y({ cities: $.cities.filter((b) => b !== m) }) })), $.channels.forEach((m) => k.push({ key: `ch-${m}`, label: m, clear: () => y({ channels: $.channels.filter((b) => b !== m) }) })), $.assignees.forEach((m) => k.push({ key: `a-${m}`, label: m, clear: () => y({ assignees: $.assignees.filter((b) => b !== m) }) })), $.maxAmount < 15e3 && k.push({ key: "amt", label: `${d("Up to", "لحد")} ${ae($.maxAmount, u.value)}`, clear: () => y({ maxAmount: 15e3 }) }), $.datePreset !== "all") {
        const m = h.find((b) => b.key === $.datePreset);
        k.push({ key: "date", label: d(m.en, m.ar), clear: () => y({ datePreset: "all" }) });
      }
      return k;
    });
    function T($) {
      const k = new Set(i.value);
      k.has($) ? k.delete($) : k.add($), i.value = k;
    }
    const A = () => n.value = { ...pt };
    return ($, k) => (l(), M(Q, {
      lang: e(u),
      dir: t.dir
    }, {
      default: p(() => [
        t.variant === "chips" ? (l(), r("div", Bn, [
          a("p", In, s(e(d)("Quick filters", "فلاتر سريعة")), 1),
          a("div", {
            class: "flex flex-wrap gap-2",
            role: "group",
            "aria-label": e(d)("Status filters", "فلاتر الحالة")
          }, [
            (l(), r(P, null, O(x, (m) => a("button", {
              key: m,
              type: "button",
              class: "gui-chip",
              "data-active": n.value.statuses.includes(m),
              "aria-pressed": n.value.statuses.includes(m),
              onClick: (b) => y({ statuses: V(n.value.statuses, m) })
            }, s(e(d)(e(pe)[m].en, e(pe)[m].ar)), 9, On)), 64)),
            (l(!0), r(P, null, O(h.filter((m) => m.key !== "all"), (m) => (l(), r("button", {
              key: m.key,
              type: "button",
              class: "gui-chip",
              "data-active": n.value.datePreset === m.key,
              "aria-pressed": n.value.datePreset === m.key,
              onClick: (b) => y({ datePreset: n.value.datePreset === m.key ? "all" : m.key })
            }, [
              g(e(_t), {
                size: 14,
                "aria-hidden": "true"
              }),
              z(s(e(d)(m.en, m.ar)), 1)
            ], 8, Un))), 128))
          ], 8, Fn),
          a("div", {
            class: "flex flex-wrap gap-2",
            role: "group",
            "aria-label": e(d)("City filters", "فلاتر المدينة")
          }, [
            (l(), r(P, null, O(o, (m) => a("button", {
              key: m,
              type: "button",
              class: "gui-chip",
              "data-active": n.value.cities.includes(m),
              "aria-pressed": n.value.cities.includes(m),
              onClick: (b) => y({ cities: V(n.value.cities, m) })
            }, s(m), 9, Gn)), 64))
          ], 8, jn)
        ])) : t.variant === "sidebar" ? (l(), M($e, {
          key: 1,
          class: "p-4"
        }, {
          default: p(() => [
            a("div", Ln, [
              a("h3", Nn, s(e(d)("Filters", "الفلاتر")), 1),
              C.value ? (l(), r("span", Wn, s(e(N)(C.value, e(u))) + " " + s(e(d)("active", "مفعّل")), 1)) : S("", !0),
              g(Y, {
                size: "sm",
                variant: "quiet",
                onClick: A
              }, {
                default: p(() => [
                  g(e(qe), {
                    size: 14,
                    "aria-hidden": "true"
                  }),
                  z(s(e(d)("Reset", "تصفير")), 1)
                ]),
                _: 1
              })
            ]),
            (l(!0), r(P, null, O([
              { key: "status", title: e(d)("Status", "الحالة"), count: n.value.statuses.length },
              { key: "city", title: e(d)("City", "المدينة"), count: n.value.cities.length },
              { key: "channel", title: e(d)("Channel", "القناة"), count: n.value.channels.length },
              { key: "assignee", title: e(d)("Assigned to", "المسؤول"), count: n.value.assignees.length },
              { key: "amount", title: e(d)("Order total", "إجمالي الطلب"), count: n.value.maxAmount < 15e3 ? 1 : 0 },
              { key: "date", title: e(d)("Date", "التاريخ"), count: n.value.datePreset !== "all" ? 1 : 0 }
            ], (m) => (l(), r("div", {
              key: m.key,
              class: "border-t py-1",
              style: { "border-color": "var(--gui-line)" }
            }, [
              a("button", {
                type: "button",
                class: "flex w-full items-center gap-2 py-2 text-start text-sm font-extrabold",
                "aria-expanded": i.value.has(m.key),
                onClick: (b) => T(m.key)
              }, [
                a("span", Yn, s(m.title), 1),
                m.count ? (l(), r("span", Hn, s(e(N)(m.count, e(u))), 1)) : S("", !0),
                g(e(Xe), {
                  size: 15,
                  "aria-hidden": "true",
                  style: F({ transition: "transform .2s", transform: i.value.has(m.key) ? "rotate(180deg)" : void 0 })
                }, null, 8, ["style"])
              ], 8, Kn),
              i.value.has(m.key) ? (l(), r("div", Jn, [
                m.key === "status" ? (l(), r(P, { key: 0 }, O(x, (b) => g(ye, {
                  key: b,
                  label: e(d)(e(pe)[b].en, e(pe)[b].ar),
                  "model-value": n.value.statuses.includes(b),
                  "onUpdate:modelValue": (D) => y({ statuses: V(n.value.statuses, b) })
                }, null, 8, ["label", "model-value", "onUpdate:modelValue"])), 64)) : m.key === "city" ? (l(), r(P, { key: 1 }, O(o, (b) => g(ye, {
                  key: b,
                  label: b,
                  "model-value": n.value.cities.includes(b),
                  "onUpdate:modelValue": (D) => y({ cities: V(n.value.cities, b) })
                }, null, 8, ["label", "model-value", "onUpdate:modelValue"])), 64)) : m.key === "channel" ? (l(), r(P, { key: 2 }, O(c, (b) => g(ye, {
                  key: b.ar,
                  label: e(d)(b.en, b.ar),
                  "model-value": n.value.channels.includes(b.ar),
                  "onUpdate:modelValue": (D) => y({ channels: V(n.value.channels, b.ar) })
                }, null, 8, ["label", "model-value", "onUpdate:modelValue"])), 64)) : m.key === "assignee" ? (l(), r(P, { key: 3 }, O(f, (b) => g(ye, {
                  key: b,
                  label: b,
                  "model-value": n.value.assignees.includes(b),
                  "onUpdate:modelValue": (D) => y({ assignees: V(n.value.assignees, b) })
                }, null, 8, ["label", "model-value", "onUpdate:modelValue"])), 64)) : m.key === "amount" ? (l(), r(P, { key: 4 }, [
                  a("input", {
                    type: "range",
                    min: "500",
                    max: "15000",
                    step: "250",
                    value: n.value.maxAmount,
                    "aria-label": e(d)("Maximum order total", "أقصى إجمالي للطلب"),
                    class: "w-full",
                    style: { "accent-color": "var(--gui-brand)" },
                    onInput: k[0] || (k[0] = (b) => y({ maxAmount: Number(b.target.value) }))
                  }, null, 40, Xn),
                  a("p", Qn, [
                    a("span", null, s(e(d)("Up to", "لحد")), 1),
                    a("span", Zn, s(e(ae)(n.value.maxAmount, e(u))), 1)
                  ])
                ], 64)) : (l(), r("div", es, [
                  (l(), r(P, null, O(h, (b) => a("button", {
                    key: b.key,
                    type: "button",
                    class: "gui-chip",
                    "data-active": n.value.datePreset === b.key,
                    onClick: (D) => y({ datePreset: b.key })
                  }, s(e(d)(b.en, b.ar)), 9, ts)), 64))
                ]))
              ])) : S("", !0)
            ]))), 128)),
            g(Y, { class: "mt-3 w-full" }, {
              default: p(() => [
                z(s(e(d)(`Show ${w.value} results`, `اعرض ${e(N)(w.value, e(u))} نتيجة`)), 1)
              ]),
              _: 1
            })
          ]),
          _: 1
        })) : (l(), r("div", as, [
          a("div", ls, [
            a("label", ns, [
              g(e(Ge), {
                size: 16,
                "aria-hidden": "true",
                style: { color: "var(--gui-faint)" }
              }),
              a("input", {
                value: n.value.query,
                type: "search",
                class: "min-w-0 flex-1 bg-transparent outline-none",
                placeholder: e(d)("Search orders, customers, phones…", "دوّر في الطلبات أو العملاء أو الموبايلات…"),
                "aria-label": e(d)("Search", "بحث"),
                onInput: k[1] || (k[1] = (m) => y({ query: m.target.value }))
              }, null, 40, ss)
            ]),
            a("select", {
              class: "gui-input w-auto",
              "aria-label": e(d)("Status", "الحالة"),
              value: n.value.statuses[0] ?? "",
              onChange: k[2] || (k[2] = (m) => y({ statuses: m.target.value ? [m.target.value] : [] }))
            }, [
              a("option", os, s(e(d)("All statuses", "كل الحالات")), 1),
              (l(), r(P, null, O(x, (m) => a("option", {
                key: m,
                value: m
              }, s(e(d)(e(pe)[m].en, e(pe)[m].ar)), 9, rs)), 64))
            ], 40, is),
            a("select", {
              class: "gui-input w-auto",
              "aria-label": e(d)("City", "المدينة"),
              value: n.value.cities[0] ?? "",
              onChange: k[3] || (k[3] = (m) => y({ cities: m.target.value ? [m.target.value] : [] }))
            }, [
              a("option", ds, s(e(d)("All cities", "كل المدن")), 1),
              (l(), r(P, null, O(o, (m) => a("option", {
                key: m,
                value: m
              }, s(m), 9, cs)), 64))
            ], 40, us),
            a("select", {
              class: "gui-input w-auto",
              "aria-label": e(d)("Date range", "النطاق الزمني"),
              value: n.value.datePreset,
              onChange: k[4] || (k[4] = (m) => y({ datePreset: m.target.value }))
            }, [
              (l(), r(P, null, O(h, (m) => a("option", {
                key: m.key,
                value: m.key
              }, s(e(d)(m.en, m.ar)), 9, gs)), 64))
            ], 40, vs),
            g(Y, {
              variant: "ghost",
              onClick: A
            }, {
              default: p(() => [
                g(e(qe), {
                  size: 16,
                  "aria-hidden": "true"
                }),
                z(s(e(d)("Reset", "تصفير")), 1)
              ]),
              _: 1
            })
          ]),
          G.value.length ? (l(), r("div", ms, [
            a("span", fs, s(e(d)("Active:", "المفعّلة:")), 1),
            (l(!0), r(P, null, O(G.value, (m) => (l(), r("span", {
              key: m.key,
              class: "gui-tag",
              style: { "padding-inline-end": ".3rem" }
            }, [
              z(s(m.label) + " ", 1),
              a("button", {
                type: "button",
                "aria-label": e(d)(`Remove filter ${m.label}`, `شيل فلتر ${m.label}`),
                class: "grid size-5 place-items-center rounded-full hover:opacity-70",
                onClick: m.clear
              }, [
                g(e(me), {
                  size: 12,
                  "aria-hidden": "true"
                })
              ], 8, hs)
            ]))), 128)),
            a("button", {
              type: "button",
              class: "text-xs font-extrabold",
              style: { color: "var(--gui-danger)" },
              onClick: A
            }, s(e(d)("Clear all", "امسح الكل")), 1),
            a("span", ps, s(e(d)(`${w.value} of ${t.totalCount} results`, `${e(N)(w.value, e(u))} من ${e(N)(t.totalCount, e(u))} نتيجة`)), 1)
          ])) : S("", !0)
        ]))
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), xs = { class: "grid gap-3" }, ks = { class: "flex flex-wrap items-center gap-3" }, $s = { class: "flex-1" }, ws = { class: "font-extrabold" }, Cs = { class: "text-[13px] gui-muted" }, _s = ["aria-label"], Ss = {
  key: 0,
  class: "inline-flex items-center gap-1"
}, zs = ["aria-label", "onKeydown"], Ds = ["aria-selected", "data-active", "onClick"], Ms = { "aria-hidden": "true" }, As = {
  key: 3,
  class: "gui-count gui-num"
}, Es = ["title"], Vs = {
  class: "gui-icon-btn",
  style: { width: "1.8rem", height: "1.8rem" }
}, Ts = {
  key: 0,
  class: "gui-inset flex flex-wrap items-center gap-3 px-4 py-3 text-sm",
  "aria-live": "polite"
}, qs = { class: "flex-1 font-semibold" }, Rs = { class: "grid gap-3" }, Ps = ["aria-label"], Bs = ["aria-checked", "onClick"], Is = ["placeholder", "aria-label"], Fs = [
  { id: "all", name: "كل الطلبات", icon: "🗂️", count: 128, isDefault: !0 },
  { id: "unpaid", name: "غير مدفوعة", icon: "💸", color: "#c62828", count: 23, pinned: !0, filters: { statuses: ["pending", "overdue", "partial"] } },
  { id: "today", name: "طلبات النهارده", icon: "☀️", color: "#d97706", count: 14, filters: { datePreset: "today" } },
  { id: "cairo", name: "القاهرة والجيزة", icon: "🏙️", color: "#0369a1", count: 83, shared: !0, filters: { cities: ["القاهرة", "الجيزة"] } },
  { id: "big", name: "طلبات كبيرة +٥٠٠٠", icon: "🐋", color: "#6d28d9", count: 9 }
], Os = /* @__PURE__ */ W({
  __name: "SavedViews",
  props: /* @__PURE__ */ te({
    lang: {},
    locale: {},
    dir: {},
    dirty: { type: Boolean }
  }, {
    modelValue: { default: () => Fs.map((t) => ({ ...t })) },
    modelModifiers: {},
    activeId: { default: "unpaid" },
    activeIdModifiers: {}
  }),
  emits: /* @__PURE__ */ te(["select", "saveCurrent"], ["update:modelValue", "update:activeId"]),
  setup(t, { emit: v }) {
    const n = t, u = se(t, "modelValue"), d = se(t, "activeId"), i = v, { lang: o, tr: c } = ee(n), f = I(null), x = I(""), h = I(!1), C = I(""), w = I("📌"), y = I(null), { toasts: V, push: G, dismiss: T } = Se(), A = ["📌", "💸", "☀️", "🏙️", "🐋", "⭐", "🔥", "📦"], $ = B(() => [...u.value].sort((X, H) => Number(H.pinned ?? !1) - Number(X.pinned ?? !1))), k = B(() => u.value.find((X) => X.id === d.value));
    function m(X) {
      u.value = X;
    }
    function b(X) {
      d.value = X.id, i("select", X);
    }
    function D(X) {
      x.value.trim() && (m(u.value.map((H) => H.id === X ? { ...H, name: x.value.trim() } : H)), f.value = null);
    }
    function q(X) {
      const H = { ...X, id: Pe(), name: `${X.name} ${c("(copy)", "(نسخة)")}`, isDefault: !1 };
      m([...u.value, H]), G({ title: c("View duplicated", "اتعملت نسخة من العرض") });
    }
    function E(X) {
      m(u.value.map((H) => H.id === X.id ? { ...H, pinned: !H.pinned } : H));
    }
    function _(X) {
      m(u.value.map((H) => ({ ...H, isDefault: H.id === X.id })));
    }
    function U(X) {
      var J;
      const H = u.value;
      m(u.value.filter((ue) => ue.id !== X.id)), d.value === X.id && (d.value = ((J = u.value[0]) == null ? void 0 : J.id) ?? ""), y.value = null, G({
        title: c(`Deleted “${X.name}”`, `اتحذف «${X.name}»`),
        tone: "danger",
        action: { label: c("Undo", "تراجع"), onClick: () => m(H) }
      });
    }
    function j() {
      const X = C.value.trim();
      if (!X) return;
      const H = { id: Pe(), name: X, icon: w.value, count: 0 };
      m([...u.value, H]), b(H), h.value = !1, C.value = "", G({
        title: c(`Saved view “${X}”`, `اتحفظ العرض «${X}»`),
        hint: c("Current filters were stored with it.", "الفلاتر الحالية اتحفظت معاه.")
      });
    }
    return (X, H) => (l(), M(Q, {
      lang: e(o),
      dir: t.dir
    }, {
      default: p(() => [
        a("div", xs, [
          a("div", ks, [
            a("div", $s, [
              a("h3", ws, s(e(c)("Saved views", "العروض المحفوظة")), 1),
              a("p", Cs, s(e(c)("One click back to the filters you use daily", "ضغطة واحدة ترجعك للفلاتر اللي بتستخدمها كل يوم")), 1)
            ]),
            g(Y, {
              size: "sm",
              variant: "soft",
              onClick: H[0] || (H[0] = (J) => h.value = !0)
            }, {
              default: p(() => [
                g(e(Re), {
                  size: 15,
                  "aria-hidden": "true"
                }),
                z(s(e(c)("Save current", "احفظ الحالي")), 1)
              ]),
              _: 1
            })
          ]),
          a("div", {
            class: "flex flex-wrap items-center gap-2",
            role: "tablist",
            "aria-label": e(c)("Saved views", "العروض المحفوظة")
          }, [
            (l(!0), r(P, null, O($.value, (J) => (l(), r("span", {
              key: J.id,
              class: "inline-flex items-center"
            }, [
              f.value === J.id ? (l(), r("span", Ss, [
                ne(a("input", {
                  "onUpdate:modelValue": H[1] || (H[1] = (ue) => x.value = ue),
                  class: "gui-input w-40 py-1.5",
                  "aria-label": e(c)("View name", "اسم العرض"),
                  onKeydown: [
                    xe((ue) => D(J.id), ["enter"]),
                    H[2] || (H[2] = xe((ue) => f.value = null, ["escape"]))
                  ]
                }, null, 40, zs), [
                  [re, x.value]
                ]),
                g(Ee, {
                  label: e(c)("Save name", "احفظ الاسم"),
                  onClick: (ue) => D(J.id)
                }, {
                  default: p(() => [
                    g(e(Te), {
                      size: 15,
                      "aria-hidden": "true"
                    })
                  ]),
                  _: 1
                }, 8, ["label", "onClick"]),
                g(Ee, {
                  label: e(c)("Cancel", "إلغاء"),
                  onClick: H[3] || (H[3] = (ue) => f.value = null)
                }, {
                  default: p(() => [
                    g(e(me), {
                      size: 15,
                      "aria-hidden": "true"
                    })
                  ]),
                  _: 1
                }, 8, ["label"])
              ])) : (l(), r(P, { key: 1 }, [
                a("button", {
                  type: "button",
                  role: "tab",
                  "aria-selected": d.value === J.id,
                  class: "gui-chip",
                  "data-active": d.value === J.id,
                  onClick: (ue) => b(J)
                }, [
                  a("span", Ms, s(J.icon ?? "📌"), 1),
                  z(s(J.name) + " ", 1),
                  J.isDefault ? (l(), M(e(oa), {
                    key: 0,
                    size: 13,
                    "aria-label": e(c)("Default view", "العرض الافتراضي")
                  }, null, 8, ["aria-label"])) : S("", !0),
                  J.pinned ? (l(), M(e(ra), {
                    key: 1,
                    size: 12,
                    "aria-hidden": "true"
                  })) : S("", !0),
                  J.shared ? (l(), M(e(ua), {
                    key: 2,
                    size: 12,
                    "aria-hidden": "true"
                  })) : S("", !0),
                  J.count !== void 0 ? (l(), r("span", As, s(e(N)(J.count, e(o))), 1)) : S("", !0),
                  t.dirty && d.value === J.id ? (l(), r("span", {
                    key: 4,
                    class: "size-2 rounded-full",
                    style: { background: "var(--gui-accent)" },
                    title: e(c)("Unsaved filter changes", "في تغييرات فلاتر لسه ما اتحفظتش"),
                    "aria-hidden": "true"
                  }, null, 8, Es)) : S("", !0)
                ], 8, Ds),
                g(Ve, {
                  align: "start",
                  label: e(c)(`Actions for ${J.name}`, `إجراءات ${J.name}`)
                }, {
                  trigger: p(() => [
                    a("span", Vs, [
                      g(e(Ct), {
                        size: 15,
                        "aria-hidden": "true"
                      })
                    ])
                  ]),
                  default: p(({ close: ue }) => [
                    g(ge, {
                      onClick: (De) => {
                        f.value = J.id, x.value = J.name, ue();
                      }
                    }, {
                      default: p(() => [
                        z(s(e(c)("Rename", "إعادة تسمية")), 1)
                      ]),
                      _: 1
                    }, 8, ["onClick"]),
                    g(ge, {
                      onClick: (De) => {
                        q(J), ue();
                      }
                    }, {
                      default: p(() => [
                        z(s(e(c)("Duplicate", "تكرار")), 1)
                      ]),
                      _: 1
                    }, 8, ["onClick"]),
                    g(ge, {
                      onClick: (De) => {
                        E(J), ue();
                      }
                    }, {
                      default: p(() => [
                        z(s(J.pinned ? e(c)("Unpin", "إلغاء التثبيت") : e(c)("Pin first", "ثبّت في الأول")), 1)
                      ]),
                      _: 2
                    }, 1032, ["onClick"]),
                    g(ge, {
                      onClick: (De) => {
                        _(J), ue();
                      }
                    }, {
                      default: p(() => [
                        z(s(e(c)("Make default", "خليه الافتراضي")), 1)
                      ]),
                      _: 1
                    }, 8, ["onClick"]),
                    g(ge, {
                      danger: "",
                      onClick: (De) => {
                        y.value = J, ue();
                      }
                    }, {
                      default: p(() => [
                        z(s(e(c)("Delete view", "حذف العرض")), 1)
                      ]),
                      _: 1
                    }, 8, ["onClick"])
                  ]),
                  _: 2
                }, 1032, ["label"])
              ], 64))
            ]))), 128)),
            a("button", {
              type: "button",
              class: "gui-chip",
              onClick: H[4] || (H[4] = (J) => h.value = !0)
            }, [
              g(e(Re), {
                size: 15,
                "aria-hidden": "true"
              }),
              z(s(e(c)("New view", "عرض جديد")), 1)
            ])
          ], 8, _s),
          t.dirty && k.value ? (l(), r("div", Ts, [
            a("span", qs, s(e(c)("Filters changed since this view was saved.", "الفلاتر اتغيرت من آخر مرة اتحفظ فيها العرض دا.")), 1),
            g(Y, {
              size: "sm",
              onClick: H[5] || (H[5] = (J) => {
                i("saveCurrent"), e(G)({ title: e(c)("View updated", "اتحدّث العرض") });
              })
            }, {
              default: p(() => [
                z(s(e(c)("Update view", "حدّث العرض")), 1)
              ]),
              _: 1
            })
          ])) : S("", !0)
        ]),
        g(nt, {
          open: h.value,
          lang: e(o),
          title: e(c)("Save current filters as a view", "احفظ الفلاتر الحالية كعرض"),
          description: e(c)("Give it a name you'll recognise in one glance.", "ادّيله اسم تعرفه من أول نظرة."),
          onClose: H[8] || (H[8] = (J) => h.value = !1)
        }, {
          footer: p(() => [
            g(Y, {
              variant: "ghost",
              onClick: H[7] || (H[7] = (J) => h.value = !1)
            }, {
              default: p(() => [
                z(s(e(c)("Cancel", "إلغاء")), 1)
              ]),
              _: 1
            }),
            g(Y, {
              disabled: !C.value.trim(),
              onClick: j
            }, {
              default: p(() => [
                z(s(e(c)("Save view", "احفظ العرض")), 1)
              ]),
              _: 1
            }, 8, ["disabled"])
          ]),
          default: p(() => [
            a("div", Rs, [
              a("div", {
                class: "flex gap-2",
                role: "radiogroup",
                "aria-label": e(c)("Icon", "الأيقونة")
              }, [
                (l(), r(P, null, O(A, (J) => a("button", {
                  key: J,
                  type: "button",
                  role: "radio",
                  "aria-checked": w.value === J,
                  class: "grid size-10 place-items-center rounded-xl border text-lg",
                  style: F(w.value === J ? { borderColor: "var(--gui-brand)", background: "var(--gui-brand-soft)" } : { borderColor: "var(--gui-line)" }),
                  onClick: (ue) => w.value = J
                }, s(J), 13, Bs)), 64))
              ], 8, Ps),
              ne(a("input", {
                "onUpdate:modelValue": H[6] || (H[6] = (J) => C.value = J),
                class: "gui-input",
                placeholder: e(c)("e.g. Unpaid Cairo orders", "مثال: طلبات القاهرة غير المدفوعة"),
                "aria-label": e(c)("View name", "اسم العرض"),
                onKeydown: xe(j, ["enter"])
              }, null, 40, Is), [
                [re, C.value]
              ])
            ])
          ]),
          _: 1
        }, 8, ["open", "lang", "title", "description"]),
        g(nt, {
          open: !!y.value,
          lang: e(o),
          title: e(c)("Delete this view?", "تحذف العرض دا؟"),
          description: y.value ? e(c)(`“${y.value.name}” will be removed. Your orders are not affected.`, `«${y.value.name}» هيتشال. طلباتك مش هتتأثر.`) : void 0,
          onClose: H[11] || (H[11] = (J) => y.value = null)
        }, {
          footer: p(() => [
            g(Y, {
              variant: "ghost",
              onClick: H[9] || (H[9] = (J) => y.value = null)
            }, {
              default: p(() => [
                z(s(e(c)("Keep it", "خلّيه")), 1)
              ]),
              _: 1
            }),
            g(Y, {
              variant: "danger",
              onClick: H[10] || (H[10] = (J) => y.value && U(y.value))
            }, {
              default: p(() => [
                g(e(We), {
                  size: 16,
                  "aria-hidden": "true"
                }),
                z(s(e(c)("Delete", "حذف")), 1)
              ]),
              _: 1
            })
          ]),
          _: 1
        }, 8, ["open", "lang", "title", "description"]),
        g(ze, {
          toasts: e(V),
          lang: e(o),
          onDismiss: e(T)
        }, null, 8, ["toasts", "lang", "onDismiss"])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Us = {
  key: 0,
  class: "gui-inset flex flex-wrap items-center gap-3 px-4 py-3 text-sm gui-muted"
}, js = ["aria-label"], Gs = { class: "flex items-center gap-2 ps-2 text-sm font-extrabold" }, Ls = {
  class: "gui-num grid size-7 place-items-center rounded-full text-[13px]",
  style: { background: "var(--gui-accent)", color: "var(--gui-accent-ink)" }
}, Ns = { class: "grid leading-tight" }, Ws = {
  key: 0,
  class: "gui-num text-[11px] font-bold opacity-70"
}, Ks = {
  key: 0,
  class: "min-w-36 flex-1 px-2"
}, Ys = { class: "text-sm font-extrabold" }, Hs = { class: "gui-eyebrow px-3 pb-1 pt-2" }, Js = { class: "gui-eyebrow px-3 pb-1 pt-2" }, Xs = ["aria-label"], Qs = /* @__PURE__ */ W({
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
    const n = t, u = v, { lang: d, tr: i } = ee(n), o = ["أحمد الشاذلي", "سارة محمود", "كريم سامي", "نورهان خالد"], c = ["أولوية عالية", "عميل VIP", "يحتاج متابعة", "شحن سريع"], f = I(4), x = B(() => n.count ?? f.value), h = I(!1), C = I(null), w = I(0), { toasts: y, push: V, dismiss: G } = Se();
    de(x, ($) => {
      $ === 0 && (h.value = !1);
    });
    function T($, k) {
      C.value = $, w.value = 0;
      const m = Date.now(), b = x.value, D = () => {
        const q = Math.min(100, (Date.now() - m) / 900 * 100);
        if (w.value = q, q < 100) requestAnimationFrame(D);
        else {
          C.value = null, h.value = !1, u("action", $, k);
          const E = {
            assign: [`Assigned ${b} orders to ${k}`, `اتعيّن ${N(b, d.value)} طلب لـ${k}`],
            tag: [`Tagged ${b} orders “${k}”`, `اتوسم ${N(b, d.value)} طلب بـ«${k}»`],
            export: [`Exported ${b} orders to CSV`, `اتصدّر ${N(b, d.value)} طلب لملف CSV`],
            archive: [`Archived ${b} orders`, `اتأرشف ${N(b, d.value)} طلب`],
            delete: [`Deleted ${b} orders`, `اتحذف ${N(b, d.value)} طلب`]
          };
          V({
            title: i(E[$][0], E[$][1]),
            tone: $ === "delete" ? "danger" : "success",
            action: { label: i("Undo", "تراجع"), onClick: () => {
              n.count === void 0 && (f.value = b);
            } }
          }), n.count === void 0 && $ !== "export" && (f.value = 0), $ !== "export" && u("clear");
        }
      };
      requestAnimationFrame(D);
    }
    function A() {
      n.count === void 0 && (f.value = 0), u("clear");
    }
    return ($, k) => (l(), M(Q, {
      lang: e(d),
      dir: t.dir
    }, {
      default: p(() => [
        x.value === 0 ? (l(), r("div", Us, [
          g(e(da), {
            size: 17,
            "aria-hidden": "true",
            style: { color: "var(--gui-brand)" }
          }),
          z(" " + s(e(i)("Select rows in the table and bulk actions appear here.", "حدّد صفوف من الجدول وهتظهر هنا الإجراءات الجماعية.")) + " ", 1),
          g(Y, {
            size: "sm",
            variant: "soft",
            class: "ms-auto",
            onClick: k[0] || (k[0] = (m) => f.value = 4)
          }, {
            default: p(() => [
              z(s(e(i)("Try selecting 4", "جرّب تحديد ٤")), 1)
            ]),
            _: 1
          })
        ])) : (l(), r("div", {
          key: 1,
          role: "toolbar",
          "aria-label": e(i)("Bulk actions", "إجراءات جماعية"),
          class: le(["gui-pop flex flex-wrap items-center gap-2 px-3 py-2.5", t.variant === "floating" ? "rounded-full" : "rounded-[.9rem]"]),
          style: F(t.variant === "floating" ? { background: "var(--gui-ink)", color: "var(--gui-bg)", boxShadow: "var(--gui-shadow-lg)", border: "1px solid color-mix(in srgb,var(--gui-ink) 70%,white)" } : { background: "var(--gui-brand-soft)", border: "1.5px solid color-mix(in srgb,var(--gui-brand) 30%,transparent)" })
        }, [
          a("span", Gs, [
            a("span", Ls, s(e(N)(x.value, e(d))), 1),
            a("span", Ns, [
              a("span", null, s(e(i)("selected", "محدّد")), 1),
              t.totalAmount ? (l(), r("span", Ws, s(e(ae)(t.totalAmount, e(d))), 1)) : S("", !0)
            ])
          ]),
          C.value ? (l(), r("span", Ks, [
            g(Qe, {
              value: w.value,
              label: e(i)("Working…", "جاري التنفيذ…")
            }, null, 8, ["value", "label"])
          ])) : h.value ? (l(), r(P, { key: 1 }, [
            a("span", Ys, s(e(i)(`Delete ${x.value} orders for good?`, `تحذف ${e(N)(x.value, e(d))} طلب نهائيًا؟`)), 1),
            g(Y, {
              size: "sm",
              variant: "danger",
              onClick: k[1] || (k[1] = (m) => T("delete"))
            }, {
              default: p(() => [
                g(e(We), {
                  size: 15,
                  "aria-hidden": "true"
                }),
                z(s(e(i)("Yes, delete", "أيوه، احذف")), 1)
              ]),
              _: 1
            }),
            g(Y, {
              size: "sm",
              variant: "ghost",
              onClick: k[2] || (k[2] = (m) => h.value = !1)
            }, {
              default: p(() => [
                z(s(e(i)("Keep them", "خلّيهم")), 1)
              ]),
              _: 1
            })
          ], 64)) : (l(), r(P, { key: 2 }, [
            g(Ve, {
              align: "start",
              label: e(i)("Assign to", "عيّن لـ")
            }, {
              trigger: p(() => [
                a("span", {
                  class: "gui-btn gui-btn-quiet gui-btn-sm",
                  style: F(t.variant === "floating" ? { color: "inherit" } : void 0)
                }, [
                  g(e(St), {
                    size: 16,
                    "aria-hidden": "true"
                  }),
                  z(s(e(i)("Assign", "تعيين")), 1)
                ], 4)
              ]),
              default: p(({ close: m }) => [
                a("p", Hs, s(e(i)("Assign to", "عيّن لـ")), 1),
                (l(), r(P, null, O(o, (b) => g(ge, {
                  key: b,
                  onClick: (D) => {
                    T("assign", b), m();
                  }
                }, {
                  default: p(() => [
                    z(s(b), 1)
                  ]),
                  _: 2
                }, 1032, ["onClick"])), 64))
              ]),
              _: 1
            }, 8, ["label"]),
            g(Ve, {
              align: "start",
              label: e(i)("Add tag", "أضف وسم")
            }, {
              trigger: p(() => [
                a("span", {
                  class: "gui-btn gui-btn-quiet gui-btn-sm",
                  style: F(t.variant === "floating" ? { color: "inherit" } : void 0)
                }, [
                  g(e(ca), {
                    size: 16,
                    "aria-hidden": "true"
                  }),
                  z(s(e(i)("Tag", "وسم")), 1)
                ], 4)
              ]),
              default: p(({ close: m }) => [
                a("p", Js, s(e(i)("Add tag", "أضف وسم")), 1),
                (l(), r(P, null, O(c, (b) => g(ge, {
                  key: b,
                  onClick: (D) => {
                    T("tag", b), m();
                  }
                }, {
                  default: p(() => [
                    z(s(b), 1)
                  ]),
                  _: 2
                }, 1032, ["onClick"])), 64))
              ]),
              _: 1
            }, 8, ["label"]),
            g(Y, {
              size: "sm",
              variant: "quiet",
              style: F(t.variant === "floating" ? { color: "inherit" } : void 0),
              onClick: k[3] || (k[3] = (m) => T("export"))
            }, {
              default: p(() => [
                g(e(Ne), {
                  size: 16,
                  "aria-hidden": "true"
                }),
                z(s(e(i)("Export", "تصدير")), 1)
              ]),
              _: 1
            }, 8, ["style"]),
            g(Y, {
              size: "sm",
              variant: "quiet",
              style: F(t.variant === "floating" ? { color: "inherit" } : void 0),
              onClick: k[4] || (k[4] = (m) => T("archive"))
            }, {
              default: p(() => [
                g(e(va), {
                  size: 16,
                  "aria-hidden": "true"
                }),
                z(s(e(i)("Archive", "أرشفة")), 1)
              ]),
              _: 1
            }, 8, ["style"]),
            g(Y, {
              size: "sm",
              variant: "danger-soft",
              onClick: k[5] || (k[5] = (m) => h.value = !0)
            }, {
              default: p(() => [
                g(e(We), {
                  size: 16,
                  "aria-hidden": "true"
                }),
                z(s(e(i)("Delete", "حذف")), 1)
              ]),
              _: 1
            })
          ], 64)),
          a("button", {
            type: "button",
            class: "gui-icon-btn ms-auto",
            "aria-label": e(i)("Clear selection", "إلغاء التحديد"),
            style: F(t.variant === "floating" ? { color: "inherit" } : void 0),
            onClick: A
          }, [
            g(e(me), {
              size: 16,
              "aria-hidden": "true"
            })
          ], 12, Xs)
        ], 14, js)),
        g(ze, {
          toasts: e(y),
          lang: e(d),
          onDismiss: e(G)
        }, null, 8, ["toasts", "lang", "onDismiss"])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Zs = { class: "inline-flex cursor-pointer items-center gap-1 transition-transform hover:scale-[1.04]" }, ei = { class: "gui-eyebrow px-3 pb-1 pt-2" }, Ke = /* @__PURE__ */ W({
  __name: "StatusSelect",
  props: /* @__PURE__ */ te({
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
  emits: /* @__PURE__ */ te(["change"], ["update:modelValue"]),
  setup(t, { emit: v }) {
    const n = t, u = se(t, "modelValue"), d = v, { lang: i, tr: o } = ee(n), c = B(() => n.options ?? ["pending", "processing", "approved", "rejected", "archived"]), f = I(u.value), x = B(() => u.value ?? f.value);
    function h(C, w) {
      f.value = C, u.value = C, d("change", C), w();
    }
    return (C, w) => t.disabled ? (l(), M(ke, {
      key: 0,
      status: x.value,
      lang: e(i),
      dir: t.dir,
      variant: t.variant
    }, null, 8, ["status", "lang", "dir", "variant"])) : (l(), M(Q, {
      key: 1,
      lang: e(i),
      dir: t.dir,
      class: "inline-block"
    }, {
      default: p(() => [
        g(Ve, {
          align: "start",
          label: e(o)("Change status", "غيّر الحالة")
        }, {
          trigger: p(() => [
            a("span", Zs, [
              g(ke, {
                status: x.value,
                lang: e(i),
                variant: t.variant
              }, null, 8, ["status", "lang", "variant"])
            ])
          ]),
          default: p(({ close: y }) => [
            a("p", ei, s(e(o)("Change status", "غيّر الحالة")), 1),
            (l(!0), r(P, null, O(c.value, (V) => (l(), M(ge, {
              key: V,
              checked: V === x.value,
              onClick: (G) => h(V, y)
            }, {
              default: p(() => [
                g(ke, {
                  status: V,
                  lang: e(i),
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
}), ti = {
  key: 0,
  class: "mb-4 font-extrabold"
}, ai = {
  key: 1,
  class: "mb-4 flex items-start gap-3"
}, li = { class: "grid flex-1 gap-2" }, ni = ["placeholder", "aria-label", "onKeydown"], si = { class: "flex items-center gap-2" }, ii = { class: "flex-1 text-xs gui-muted" }, oi = ["aria-label"], ri = ["data-active"], ui = ["data-active", "onClick"], di = {
  key: 0,
  class: "py-8 text-center text-sm gui-muted"
}, ci = { class: "gui-eyebrow mb-2" }, vi = {
  class: "relative grid gap-4",
  style: { "list-style": "none", margin: "0", padding: "0" }
}, gi = { class: "min-w-0 flex-1" }, mi = { class: "text-sm" }, fi = {
  key: 0,
  class: "gui-num",
  style: { color: "var(--gui-success)" }
}, hi = {
  key: 0,
  class: "mt-0.5 text-[13px] leading-relaxed gui-muted"
}, pi = { class: "mt-0.5 text-xs gui-faint" }, we = (t) => new Date(Date.now() - t * 36e5).toISOString(), bi = [
  {
    id: "a1",
    kind: "comment",
    actor: "سارة محمود",
    at: we(0.4),
    title: { en: "left a note", ar: "كتبت ملحوظة" },
    detail: "العميل طلب التوصيل بعد الساعة ٦ عشان بيكون في الشغل، ويفضّل الدفع كاش عند الاستلام."
  },
  {
    id: "a2",
    kind: "paid",
    actor: "أحمد الشاذلي",
    at: we(2),
    amount: 2425,
    title: { en: "paid half the order", ar: "دفع نص قيمة الطلب" },
    detail: "تحويل بنكي — رقم العملية 884120"
  },
  {
    id: "a3",
    kind: "status",
    actor: "كريم سامي",
    at: we(5),
    title: { en: "moved the order to Processing", ar: "نقل الطلب لقيد التنفيذ" }
  },
  {
    id: "a4",
    kind: "assigned",
    actor: "نورهان خالد",
    at: we(26),
    title: { en: "assigned the order to كريم سامي", ar: "عيّنت الطلب لكريم سامي" }
  },
  {
    id: "a5",
    kind: "approved",
    actor: "محمد هارون",
    at: we(30),
    title: { en: "approved a 10% discount", ar: "وافق على خصم ١٠٪" },
    detail: "عميل دائم — خامس طلب الشهر دا"
  },
  {
    id: "a6",
    kind: "edited",
    actor: "سارة محمود",
    at: we(49),
    title: { en: "updated the delivery address", ar: "عدّلت عنوان التوصيل" },
    detail: "من مدينة نصر لشقة ٤، عمارة ١٢، شارع مصطفى النحاس"
  },
  {
    id: "a7",
    kind: "shipped",
    actor: "شركة الشحن",
    at: we(74),
    title: { en: "picked up the parcel", ar: "استلمت الشحنة" },
    detail: "رقم التتبع EG-991204"
  },
  {
    id: "a8",
    kind: "created",
    actor: "أحمد الشاذلي",
    at: we(96),
    amount: 4850,
    title: { en: "placed the order from the store", ar: "عمل الطلب من المتجر" }
  }
], Bt = /* @__PURE__ */ W({
  __name: "ActivityTimeline",
  props: /* @__PURE__ */ te({
    lang: {},
    locale: {},
    dir: {},
    state: { default: "ready" },
    composer: { type: Boolean, default: !0 },
    currentUser: { default: "محمد هارون" },
    pageSize: { default: 5 },
    bare: { type: Boolean }
  }, {
    modelValue: { default: () => bi.map((t) => ({ ...t })) },
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ te(["retry", "addNote"], ["update:modelValue"]),
  setup(t, { emit: v }) {
    const n = t, u = se(t, "modelValue"), d = v, { lang: i, tr: o } = ee(n), c = I("all"), f = I(n.pageSize), x = I(""), h = {
      created: { icon: ht, color: "var(--gui-brand-strong)", bg: "var(--gui-brand-soft)", en: "Created", ar: "إنشاء" },
      paid: { icon: ha, color: "var(--gui-success)", bg: "var(--gui-success-soft)", en: "Payments", ar: "مدفوعات" },
      status: { icon: _e, color: "var(--gui-info)", bg: "var(--gui-info-soft)", en: "Status", ar: "حالة" },
      comment: { icon: fa, color: "var(--gui-accent)", bg: "var(--gui-accent-soft)", en: "Notes", ar: "ملحوظات" },
      assigned: { icon: St, color: "#6d28d9", bg: "#ede9fe", en: "Assignment", ar: "تعيين" },
      shipped: { icon: ma, color: "var(--gui-info)", bg: "var(--gui-info-soft)", en: "Shipping", ar: "شحن" },
      delivered: { icon: ht, color: "var(--gui-success)", bg: "var(--gui-success-soft)", en: "Delivered", ar: "توصيل" },
      approved: { icon: Dt, color: "var(--gui-success)", bg: "var(--gui-success-soft)", en: "Approvals", ar: "موافقات" },
      edited: { icon: ga, color: "var(--gui-muted)", bg: "var(--gui-surface-2)", en: "Edits", ar: "تعديلات" }
    }, C = B(() => [...new Set(u.value.map(($) => $.kind))]), w = B(() => c.value === "all" ? u.value : u.value.filter(($) => $.kind === c.value)), y = B(() => w.value.slice(0, f.value));
    function V($) {
      const k = new Date($), m = /* @__PURE__ */ new Date(), b = new Date(Date.now() - 864e5);
      return k.toDateString() === m.toDateString() ? o("Today", "النهارده") : k.toDateString() === b.toDateString() ? o("Yesterday", "امبارح") : Ce(k, i.value, { weekday: "long", day: "numeric", month: "long" });
    }
    const G = B(() => {
      const $ = [];
      for (const k of y.value) {
        const m = V(k.at), b = $.find((D) => D.label === m);
        b ? b.events.push(k) : $.push({ label: m, events: [k] });
      }
      return $;
    });
    function T() {
      const $ = x.value.trim();
      $ && (u.value = [{
        id: Pe(),
        kind: "comment",
        actor: n.currentUser,
        title: { en: "left a note", ar: "كتب ملحوظة" },
        detail: $,
        at: (/* @__PURE__ */ new Date()).toISOString()
      }, ...u.value], d("addNote", $), x.value = "", c.value = "all");
    }
    const A = ($) => typeof $.title == "string" ? $.title : o($.title.en, $.title.ar);
    return ($, k) => (l(), M(Q, {
      lang: e(i),
      dir: t.dir
    }, {
      default: p(() => [
        (l(), M(ce(t.bare ? "div" : $e), {
          class: le(t.bare ? void 0 : "p-5")
        }, {
          default: p(() => [
            t.bare ? S("", !0) : (l(), r("h3", ti, s(e(o)("Activity", "سجل النشاط")), 1)),
            t.composer ? (l(), r("div", ai, [
              g(be, {
                name: t.currentUser,
                size: 38
              }, null, 8, ["name"]),
              a("div", li, [
                ne(a("textarea", {
                  "onUpdate:modelValue": k[0] || (k[0] = (m) => x.value = m),
                  class: "gui-input",
                  rows: "2",
                  placeholder: e(o)("Write a note for the team… (Ctrl+Enter to post)", "اكتب ملحوظة للفريق… (Ctrl+Enter للنشر)"),
                  "aria-label": e(o)("Add a note", "أضف ملحوظة"),
                  onKeydown: [
                    xe(he(T, ["ctrl"]), ["enter"]),
                    xe(he(T, ["meta"]), ["enter"])
                  ]
                }, null, 40, ni), [
                  [re, x.value]
                ]),
                a("div", si, [
                  a("span", ii, s(e(o)("Visible to everyone on this order", "ظاهرة لكل اللي شغالين على الطلب")), 1),
                  g(Y, {
                    size: "sm",
                    disabled: !x.value.trim(),
                    onClick: T
                  }, {
                    default: p(() => [
                      g(e(zt), {
                        size: 14,
                        "aria-hidden": "true",
                        class: "rtl:-scale-x-100"
                      }),
                      z(" " + s(e(o)("Post note", "انشر الملحوظة")), 1)
                    ]),
                    _: 1
                  }, 8, ["disabled"])
                ])
              ])
            ])) : S("", !0),
            a("div", {
              class: "mb-4 flex flex-wrap gap-1.5",
              role: "group",
              "aria-label": e(o)("Filter activity", "فلتر النشاط")
            }, [
              a("button", {
                type: "button",
                class: "gui-chip",
                "data-active": c.value === "all",
                onClick: k[1] || (k[1] = (m) => {
                  c.value = "all", f.value = t.pageSize;
                })
              }, s(e(o)("All activity", "كل النشاط")), 9, ri),
              (l(!0), r(P, null, O(C.value, (m) => (l(), r("button", {
                key: m,
                type: "button",
                class: "gui-chip",
                "data-active": c.value === m,
                onClick: (b) => {
                  c.value = m, f.value = t.pageSize;
                }
              }, s(e(o)(h[m].en, h[m].ar)), 9, ui))), 128))
            ], 8, oi),
            g(Pt, {
              state: t.state,
              lang: e(i),
              retryable: "",
              "empty-title": e(o)("No activity yet", "لسه مفيش نشاط"),
              "empty-hint": e(o)("Payments, status changes and notes will show up here.", "المدفوعات وتغييرات الحالة والملحوظات هتظهر هنا."),
              onRetry: k[3] || (k[3] = (m) => d("retry"))
            }, {
              default: p(() => [
                w.value.length ? S("", !0) : (l(), r("p", di, s(e(o)("Nothing of this type yet.", "مفيش حاجة من النوع دا لسه.")), 1)),
                (l(!0), r(P, null, O(G.value, (m) => (l(), r("div", {
                  key: m.label,
                  class: "mb-4"
                }, [
                  a("p", ci, s(m.label), 1),
                  a("ol", vi, [
                    (l(!0), r(P, null, O(m.events, (b) => (l(), r("li", {
                      key: b.id,
                      class: "relative flex gap-3"
                    }, [
                      a("span", {
                        class: "z-10 grid size-9 flex-none place-items-center rounded-full",
                        style: F({ background: h[b.kind].bg, color: h[b.kind].color })
                      }, [
                        (l(), M(ce(h[b.kind].icon), {
                          size: 16,
                          "aria-hidden": "true"
                        }))
                      ], 4),
                      a("div", gi, [
                        a("p", mi, [
                          a("strong", null, s(b.actor), 1),
                          z(" " + s(A(b)) + " ", 1),
                          b.amount ? (l(), r("strong", fi, " · " + s(e(ae)(b.amount, e(i))), 1)) : S("", !0)
                        ]),
                        b.detail ? (l(), r("p", hi, s(b.detail), 1)) : S("", !0),
                        a("p", pi, s(e(Tt)(b.at, e(i))) + " · " + s(e(Ce)(b.at, e(i))), 1)
                      ]),
                      g(be, {
                        name: b.actor,
                        size: 28
                      }, null, 8, ["name"])
                    ]))), 128))
                  ])
                ]))), 128)),
                f.value < w.value.length ? (l(), M(Y, {
                  key: 1,
                  variant: "ghost",
                  size: "sm",
                  class: "w-full",
                  onClick: k[2] || (k[2] = (m) => f.value += t.pageSize)
                }, {
                  default: p(() => [
                    z(s(e(o)(
                      `Show ${Math.min(t.pageSize, w.value.length - f.value)} more`,
                      `اعرض ${e(N)(Math.min(t.pageSize, w.value.length - f.value), e(i))} كمان`
                    )), 1)
                  ]),
                  _: 1
                })) : S("", !0)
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
}), yi = { class: "grid gap-5 p-5" }, xi = { class: "flex items-start gap-3" }, ki = { class: "min-w-0 flex-1" }, $i = { class: "truncate text-lg font-extrabold" }, wi = { class: "text-[13px] gui-muted" }, Ci = {
  dir: "ltr",
  class: "gui-num"
}, _i = {
  dir: "ltr",
  class: "gui-num"
}, Si = { class: "flex flex-wrap gap-2" }, zi = ["href"], Di = {
  key: 0,
  class: "grid gap-5"
}, Mi = { class: "grid gap-3" }, Ai = { class: "gui-eyebrow" }, Ei = { class: "flex items-center justify-between gap-3" }, Vi = { class: "text-sm font-bold" }, Ti = { class: "grid gap-1.5" }, qi = { class: "flex justify-between text-sm" }, Ri = { class: "gui-muted" }, Pi = { class: "gui-num" }, Bi = { class: "flex justify-between text-sm" }, Ii = { class: "gui-muted" }, Fi = { class: "gui-num" }, Oi = { class: "grid gap-3" }, Ui = { class: "gui-eyebrow" }, ji = { class: "text-[13px] gui-muted" }, Gi = { class: "grid gap-2" }, Li = { class: "gui-eyebrow" }, Ni = { class: "gui-muted" }, Wi = { class: "gui-num font-bold" }, Ki = {
  class: "flex justify-between border-t pt-2 font-extrabold",
  style: { "border-color": "var(--gui-line)" }
}, Yi = { class: "gui-num" }, Hi = {
  key: 1,
  class: "grid gap-3"
}, Ji = { class: "min-w-0 flex-1" }, Xi = { class: "block truncate text-sm" }, Qi = { class: "text-xs gui-muted" }, Zi = { dir: "ltr" }, eo = { class: "gui-num text-sm" }, to = { class: "flex justify-between text-sm" }, ao = { class: "gui-muted" }, lo = { class: "gui-num" }, no = {
  class: "sticky bottom-0 flex gap-2 border-t pt-4",
  style: { "border-color": "var(--gui-line)", background: "var(--gui-surface)" }
}, bt = 85, so = /* @__PURE__ */ W({
  __name: "RowDrawer",
  props: /* @__PURE__ */ te({
    lang: {},
    locale: {},
    dir: {},
    row: { default: () => ct[0] }
  }, {
    open: { type: Boolean, default: !1 },
    openModifiers: {}
  }),
  emits: /* @__PURE__ */ te(["close", "statusChange", "save"], ["update:open"]),
  setup(t, { emit: v }) {
    const n = t, u = se(t, "open"), d = v, { lang: i, tr: o } = ee(n), c = [
      { name: "سماعات بلوتوث برو", sku: "AUD-220", qty: 1, price: 2450 },
      { name: "جراب حماية جلد طبيعي", sku: "ACC-118", qty: 2, price: 650 },
      { name: "شاحن سريع ٦٥ واط", sku: "PWR-065", qty: 1, price: 1100 }
    ], f = I("details"), x = I(n.row.status), h = I(n.row.city), C = I("شقة ٤، عمارة ١٢، شارع مصطفى النحاس، مدينة نصر"), w = I(Math.round(n.row.total / 2)), y = I(!1), { toasts: V, push: G, dismiss: T } = Se();
    de(() => n.row, (E) => {
      x.value = E.status, h.value = E.city, w.value = Math.round(E.total / 2);
    });
    const A = c.reduce((E, _) => E + _.qty * _.price, 0), $ = B(() => n.row.total - w.value), k = B(() => h.value !== n.row.city || x.value !== n.row.status);
    function m() {
      u.value = !1, d("close");
    }
    async function b() {
      y.value = !0, await new Promise((E) => setTimeout(E, 600)), y.value = !1, d("save", { ...n.row, status: x.value, city: h.value }), G({
        title: o("Changes saved", "اتحفظت التعديلات"),
        hint: o("The customer was notified on WhatsApp.", "العميل وصله إشعار على واتساب.")
      }), m();
    }
    function D() {
      var E;
      (E = navigator.clipboard) == null || E.writeText(`${h.value} — ${C.value}`), G({ title: o("Address copied", "اتنسخ العنوان") });
    }
    function q(E) {
      x.value = E, d("statusChange", E, n.row);
    }
    return (E, _) => (l(), M(Q, {
      lang: e(i),
      dir: t.dir
    }, {
      default: p(() => [
        a("span", {
          onClick: _[0] || (_[0] = (U) => u.value = !0)
        }, [
          ie(E.$slots, "trigger", {}, () => [
            g(Y, { variant: "soft" }, {
              default: p(() => [
                z(s(e(o)(`Open ${t.row.id} details`, `افتح تفاصيل ${t.row.id}`)), 1)
              ]),
              _: 1
            })
          ])
        ]),
        g(Tl, {
          open: u.value,
          lang: e(i),
          label: e(o)(`Order ${t.row.id} details`, `تفاصيل الطلب ${t.row.id}`),
          onClose: m
        }, {
          default: p(() => [
            a("div", yi, [
              a("header", xi, [
                g(be, {
                  name: t.row.customer,
                  size: 48
                }, null, 8, ["name"]),
                a("div", ki, [
                  a("h3", $i, s(t.row.customer), 1),
                  a("p", wi, [
                    a("span", Ci, s(t.row.id), 1),
                    z(" · " + s(e(Ce)(t.row.date, e(i))) + " · ", 1),
                    a("span", _i, s(t.row.phone), 1)
                  ])
                ]),
                g(ke, {
                  status: x.value,
                  lang: e(i)
                }, null, 8, ["status", "lang"]),
                g(Ee, {
                  label: e(o)("Close", "إغلاق"),
                  onClick: m
                }, {
                  default: p(() => [
                    g(e(me), {
                      size: 19,
                      "aria-hidden": "true"
                    })
                  ]),
                  _: 1
                }, 8, ["label"])
              ]),
              a("div", Si, [
                a("a", {
                  href: `https://wa.me/20${t.row.phone.replace(/\D/g, "").slice(1)}`,
                  target: "_blank",
                  rel: "noreferrer",
                  class: "gui-btn gui-btn-sm",
                  style: { background: "#25d366", color: "#07331a" },
                  onClick: _[1] || (_[1] = (U) => e(G)({ title: e(o)("Opening WhatsApp…", "بيفتح واتساب…"), tone: "info" }))
                }, [
                  g(e(Mt), {
                    size: 15,
                    "aria-hidden": "true"
                  }),
                  _[7] || (_[7] = z("واتساب ", -1))
                ], 8, zi),
                g(Y, {
                  size: "sm",
                  variant: "ghost",
                  onClick: _[2] || (_[2] = (U) => e(G)({ title: e(o)("Invoice sent to printer", "الفاتورة اتبعتت للطابعة"), tone: "info" }))
                }, {
                  default: p(() => [
                    g(e(At), {
                      size: 15,
                      "aria-hidden": "true"
                    }),
                    z(s(e(o)("Invoice", "الفاتورة")), 1)
                  ]),
                  _: 1
                })
              ]),
              g(vt, {
                modelValue: f.value,
                "onUpdate:modelValue": _[3] || (_[3] = (U) => f.value = U),
                label: e(o)("Drawer sections", "أقسام الدرج"),
                options: [
                  { value: "details", label: e(o)("Details", "التفاصيل") },
                  { value: "items", label: `${e(o)("Items", "المنتجات")} (${e(N)(c.length, e(i))})` },
                  { value: "activity", label: e(o)("Activity", "النشاط") }
                ]
              }, null, 8, ["modelValue", "label", "options"]),
              f.value === "details" ? (l(), r("div", Di, [
                a("section", Mi, [
                  a("h3", Ai, s(e(o)("Status & payment", "الحالة والدفع")), 1),
                  a("div", Ei, [
                    a("span", Vi, s(e(o)("Order status", "حالة الطلب")), 1),
                    g(Ke, {
                      lang: e(i),
                      "model-value": x.value,
                      options: ["pending", "processing", "shipped", "delivered", "cancelled"],
                      onChange: q
                    }, null, 8, ["lang", "model-value"])
                  ]),
                  a("div", Ti, [
                    a("div", qi, [
                      a("span", Ri, s(e(o)("Paid so far", "المدفوع لحد دلوقتي")), 1),
                      a("strong", Pi, s(e(ae)(w.value, e(i))), 1)
                    ]),
                    g(Qe, {
                      value: t.row.total ? w.value / t.row.total * 100 : 0,
                      label: e(o)("Paid portion", "نسبة المدفوع")
                    }, null, 8, ["value", "label"]),
                    a("div", Bi, [
                      a("span", Ii, s(e(o)("Remaining on delivery", "الباقي عند الاستلام")), 1),
                      a("strong", Fi, s(e(ae)($.value, e(i))), 1)
                    ])
                  ]),
                  $.value > 0 ? (l(), M(Y, {
                    key: 0,
                    variant: "soft",
                    onClick: _[4] || (_[4] = (U) => {
                      w.value = t.row.total, e(G)({ title: e(o)("Marked as fully paid", "اتعلّم كمدفوع بالكامل") });
                    })
                  }, {
                    default: p(() => [
                      z(s(e(o)(`Collect ${e(ae)($.value, e(i))}`, `حصّل ${e(ae)($.value, e(i))}`)), 1)
                    ]),
                    _: 1
                  })) : S("", !0)
                ]),
                a("section", Oi, [
                  a("h3", Ui, s(e(o)("Delivery", "التوصيل")), 1),
                  g(ve, {
                    label: e(o)("City", "المدينة")
                  }, {
                    default: p(() => [
                      ne(a("input", {
                        "onUpdate:modelValue": _[5] || (_[5] = (U) => h.value = U),
                        class: "gui-input"
                      }, null, 512), [
                        [re, h.value]
                      ])
                    ]),
                    _: 1
                  }, 8, ["label"]),
                  g(ve, {
                    label: e(o)("Address", "العنوان")
                  }, {
                    default: p(() => [
                      ne(a("textarea", {
                        "onUpdate:modelValue": _[6] || (_[6] = (U) => C.value = U),
                        class: "gui-input",
                        rows: "2"
                      }, null, 512), [
                        [re, C.value]
                      ])
                    ]),
                    _: 1
                  }, 8, ["label"]),
                  a("p", ji, s(e(o)("Courier arrives tomorrow between 12:00 and 15:00.", "المندوب هيوصل بكرة بين ١٢ و٣ العصر.")), 1),
                  g(Y, {
                    size: "sm",
                    variant: "ghost",
                    class: "justify-self-start",
                    onClick: D
                  }, {
                    default: p(() => [
                      g(e(Et), {
                        size: 14,
                        "aria-hidden": "true"
                      }),
                      z(s(e(o)("Copy address", "انسخ العنوان")), 1)
                    ]),
                    _: 1
                  })
                ]),
                a("section", Gi, [
                  a("h3", Li, s(e(o)("Summary", "الملخص")), 1),
                  (l(!0), r(P, null, O([
                    [e(o)("Subtotal", "المجموع الفرعي"), e(ae)(e(A), e(i))],
                    [e(o)("Shipping", "الشحن"), e(ae)(bt, e(i))],
                    [e(o)("Discount (10%)", "خصم (١٠٪)"), `− ${e(ae)(e(A) + bt - t.row.total, e(i))}`]
                  ], ([U, j]) => (l(), r("div", {
                    key: U,
                    class: "flex justify-between text-sm"
                  }, [
                    a("span", Ni, s(U), 1),
                    a("span", Wi, s(j), 1)
                  ]))), 128)),
                  a("div", Ki, [
                    a("span", null, s(e(o)("Total", "الإجمالي")), 1),
                    a("span", Yi, s(e(ae)(t.row.total, e(i))), 1)
                  ])
                ])
              ])) : f.value === "items" ? (l(), r("div", Hi, [
                (l(), r(P, null, O(c, (U) => a("div", {
                  key: U.sku,
                  class: "gui-inset flex items-center gap-3 p-3.5"
                }, [
                  a("div", Ji, [
                    a("strong", Xi, s(U.name), 1),
                    a("span", Qi, [
                      a("span", Zi, s(U.sku), 1),
                      z(" · ×" + s(e(N)(U.qty, e(i))), 1)
                    ])
                  ]),
                  a("strong", eo, s(e(ae)(U.qty * U.price, e(i))), 1)
                ])), 64)),
                a("div", to, [
                  a("span", ao, s(e(o)("Items subtotal", "مجموع المنتجات")), 1),
                  a("strong", lo, s(e(ae)(e(A), e(i))), 1)
                ])
              ])) : (l(), M(Bt, {
                key: 2,
                lang: e(i),
                bare: "",
                composer: !1,
                "page-size": 4
              }, null, 8, ["lang"])),
              a("footer", no, [
                g(Y, {
                  variant: "ghost",
                  class: "flex-1",
                  onClick: m
                }, {
                  default: p(() => [
                    z(s(e(o)("Close", "إغلاق")), 1)
                  ]),
                  _: 1
                }),
                g(Y, {
                  class: "flex-1",
                  disabled: !k.value,
                  loading: y.value,
                  onClick: b
                }, {
                  default: p(() => [
                    z(s(k.value ? e(o)("Save changes", "احفظ التعديلات") : e(o)("No changes", "مفيش تعديلات")), 1)
                  ]),
                  _: 1
                }, 8, ["disabled", "loading"])
              ])
            ])
          ]),
          _: 1
        }, 8, ["open", "lang", "label"]),
        g(ze, {
          toasts: e(V),
          lang: e(i),
          onDismiss: e(T)
        }, null, 8, ["toasts", "lang", "onDismiss"])
      ]),
      _: 3
    }, 8, ["lang", "dir"]));
  }
}), io = ["aria-expanded", "aria-label"], oo = ["aria-label", "disabled", "onClick"], ro = ["disabled", "placeholder", "aria-label"], uo = ["aria-label"], co = ["aria-label"], vo = ["aria-label"], go = {
  key: 1,
  class: "grid place-items-center gap-1.5 px-4 py-8 text-center",
  role: "alert"
}, mo = { class: "text-sm font-bold" }, fo = { class: "text-xs gui-muted" }, ho = ["aria-selected", "disabled", "data-highlighted", "onMouseenter", "onClick"], po = { class: "min-w-0 flex-1" }, bo = { class: "block truncate" }, yo = {
  key: 0,
  style: { background: "var(--gui-accent-soft)", color: "inherit", "border-radius": "3px", padding: "0 1px" }
}, xo = {
  key: 0,
  class: "block truncate text-xs gui-muted"
}, ko = {
  key: 0,
  class: "px-3 py-6 text-center text-sm gui-muted"
}, $o = {
  key: 2,
  class: "border-t px-3 py-2 text-[11px] gui-faint",
  style: { "border-color": "var(--gui-line)" }
}, wo = [
  { id: "c1", label: "أحمد الشاذلي", hint: "0100 123 4567 · القاهرة · ١٢ طلب", avatar: !0 },
  { id: "c2", label: "سارة محمود", hint: "0111 987 6543 · الجيزة · ٧ طلبات", avatar: !0 },
  { id: "c3", label: "محمود عبد الرحمن", hint: "0122 555 0184 · الإسكندرية · ٢١ طلب", avatar: !0 },
  { id: "c4", label: "نورهان خالد", hint: "0155 321 7788 · المنصورة · ٣ طلبات", avatar: !0 },
  { id: "c5", label: "كريم سامي", hint: "0109 876 1122 · طنطا · ٩ طلبات", avatar: !0 },
  { id: "c6", label: "هبة الله مصطفى", hint: "0114 222 9900 · أسيوط · ٥ طلبات", avatar: !0 },
  { id: "c7", label: "عمر فاروق", hint: "0127 654 3321 · القاهرة · ١٥ طلب", avatar: !0 },
  { id: "c8", label: "ريم أشرف", hint: "0106 111 4455 · الزقازيق · طلبين", avatar: !0 },
  { id: "c9", label: "شركة النور للتجارة", hint: "عميل جملة · حد ائتمان ٥٠٬٠٠٠ ج.م", avatar: !0 },
  { id: "c10", label: "مكتب الأمل للمحاسبة", hint: "عميل جملة · حد ائتمان ٣٠٬٠٠٠ ج.م", avatar: !0 }
], Co = (t) => new Promise((v, n) => {
  setTimeout(() => {
    /خطأ|error/i.test(t) && n(new Error("network"));
    const u = t.trim().toLowerCase();
    v(wo.filter((d) => !u || `${d.label} ${d.hint ?? ""}`.toLowerCase().includes(u)));
  }, 550);
}), It = /* @__PURE__ */ W({
  __name: "AsyncSelect",
  props: /* @__PURE__ */ te({
    lang: {},
    locale: {},
    dir: {},
    label: {},
    placeholder: {},
    fetcher: { type: Function, default: Co },
    multiple: { type: Boolean },
    allowCreate: { type: Boolean },
    error: {},
    hint: {},
    disabled: { type: Boolean },
    required: { type: Boolean }
  }, {
    modelValue: { default: null },
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ te(["change", "create"], ["update:modelValue"]),
  setup(t, { emit: v }) {
    const n = t, u = se(t, "modelValue"), d = v, { lang: i, tr: o } = ee(n), c = I(!1), f = I(""), x = Va(f, 280), h = I([]), C = I(/* @__PURE__ */ new Map()), w = I(!1), y = I(!1), V = I(0), G = I(0), T = dt(c, () => c.value = !1), A = B(() => Array.isArray(u.value) ? u.value : u.value ? [u.value] : []), $ = B(() => A.value.map((_) => C.value.get(_)).filter((_) => !!_));
    let k = 0;
    de([c, x, G], async () => {
      if (!c.value) return;
      const _ = ++k;
      w.value = !0, y.value = !1;
      try {
        const U = await n.fetcher(x.value);
        if (_ !== k) return;
        h.value = U, U.forEach((j) => C.value.set(j.id, j)), V.value = 0;
      } catch {
        _ === k && (y.value = !0);
      } finally {
        _ === k && (w.value = !1);
      }
    });
    function m(_) {
      if (!_.disabled)
        if (C.value.set(_.id, _), n.multiple) {
          const U = A.value.includes(_.id) ? A.value.filter((j) => j !== _.id) : [...A.value, _.id];
          u.value = U, d("change", U, U.map((j) => C.value.get(j)).filter(Boolean)), f.value = "";
        } else
          u.value = _.id, d("change", _.id, _), f.value = "", c.value = !1;
    }
    function b(_) {
      if (n.multiple) {
        const U = A.value.filter((j) => j !== _);
        u.value = U, d("change", U);
      } else
        u.value = null, d("change", null);
    }
    function D() {
      const _ = f.value.trim();
      if (!_) return;
      const U = { id: `new-${Date.now()}`, label: _, hint: o("Just created", "اتعمل دلوقتي"), avatar: !0 };
      d("create", _), m(U);
    }
    function q(_) {
      _.key === "ArrowDown" ? (_.preventDefault(), c.value = !0, V.value = Math.min(V.value + 1, h.value.length - 1)) : _.key === "ArrowUp" ? (_.preventDefault(), V.value = Math.max(V.value - 1, 0)) : _.key === "Enter" && c.value && h.value[V.value] ? (_.preventDefault(), m(h.value[V.value])) : _.key === "Escape" ? c.value = !1 : _.key === "Backspace" && !f.value && A.value.length && b(A.value[A.value.length - 1]);
    }
    const E = (_) => {
      const U = x.value.trim();
      if (!U) return [{ text: _, mark: !1 }];
      const j = _.toLowerCase().indexOf(U.toLowerCase());
      return j < 0 ? [{ text: _, mark: !1 }] : [
        { text: _.slice(0, j), mark: !1 },
        { text: _.slice(j, j + U.length), mark: !0 },
        { text: _.slice(j + U.length), mark: !1 }
      ];
    };
    return (_, U) => (l(), M(Q, {
      lang: e(i),
      dir: t.dir
    }, {
      default: p(() => [
        (l(), M(ce(t.label ? ve : "div"), {
          label: t.label,
          error: t.error,
          hint: t.hint,
          required: t.required
        }, {
          default: p(() => [
            a("div", {
              ref_key: "wrap",
              ref: T,
              class: "relative"
            }, [
              a("div", {
                class: "gui-input flex flex-wrap items-center gap-1.5",
                role: "combobox",
                "aria-expanded": c.value,
                "aria-haspopup": "listbox",
                "aria-label": t.label ?? e(o)("Select", "اختيار"),
                style: F({ borderColor: t.error ? "var(--gui-danger)" : void 0, opacity: t.disabled ? 0.55 : 1 })
              }, [
                g(e(Ge), {
                  size: 16,
                  "aria-hidden": "true",
                  style: { color: "var(--gui-faint)", flex: "none" }
                }),
                (l(!0), r(P, null, O($.value, (j) => (l(), r("span", {
                  key: j.id,
                  class: "inline-flex items-center gap-1.5 rounded-full py-0.5 ps-1 pe-2 text-[13px] font-bold",
                  style: { background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)" }
                }, [
                  j.avatar ? (l(), M(be, {
                    key: 0,
                    name: j.label,
                    size: 20
                  }, null, 8, ["name"])) : S("", !0),
                  z(s(j.label) + " ", 1),
                  a("button", {
                    type: "button",
                    "aria-label": e(o)(`Remove ${j.label}`, `شيل ${j.label}`),
                    disabled: t.disabled,
                    onClick: (X) => b(j.id)
                  }, [
                    g(e(me), {
                      size: 12,
                      "aria-hidden": "true"
                    })
                  ], 8, oo)
                ]))), 128)),
                ne(a("input", {
                  "onUpdate:modelValue": U[0] || (U[0] = (j) => f.value = j),
                  disabled: t.disabled,
                  autocomplete: "off",
                  placeholder: A.value.length && !t.multiple ? "" : t.placeholder ?? e(o)("Search customers…", "دوّر على عميل…"),
                  "aria-label": t.placeholder ?? e(o)("Search", "بحث"),
                  class: "min-w-28 flex-1 bg-transparent outline-none",
                  onFocus: U[1] || (U[1] = (j) => c.value = !0),
                  onKeydown: q
                }, null, 40, ro), [
                  [re, f.value]
                ]),
                A.value.length && !t.disabled ? (l(), r("button", {
                  key: 0,
                  type: "button",
                  "aria-label": e(o)("Clear selection", "امسح الاختيار"),
                  class: "gui-muted",
                  onClick: U[2] || (U[2] = (j) => {
                    u.value = t.multiple ? [] : null, d("change", t.multiple ? [] : null);
                  })
                }, [
                  g(e(me), {
                    size: 15,
                    "aria-hidden": "true"
                  })
                ], 8, uo)) : (l(), M(e(Xe), {
                  key: 1,
                  size: 16,
                  "aria-hidden": "true",
                  style: { color: "var(--gui-faint)", flex: "none" }
                }))
              ], 12, io),
              c.value && !t.disabled ? (l(), r("div", {
                key: 0,
                class: "gui-menu gui-scroll",
                role: "listbox",
                "aria-label": t.label,
                style: { top: "calc(100% + .45rem)", "inset-inline": "0", "max-height": "19rem" }
              }, [
                w.value ? (l(), r("div", {
                  key: 0,
                  class: "grid gap-1 p-1",
                  "aria-busy": "true",
                  "aria-label": e(o)("Searching…", "جاري البحث…")
                }, [
                  (l(), r(P, null, O(4, (j) => a("div", {
                    key: j,
                    class: "flex items-center gap-3 px-2 py-2",
                    style: F({ opacity: 1 - j * 0.15 })
                  }, [...U[4] || (U[4] = [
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
                ], 8, vo)) : y.value ? (l(), r("div", go, [
                  g(e(je), {
                    size: 22,
                    "aria-hidden": "true",
                    style: { color: "var(--gui-danger)" }
                  }),
                  a("p", mo, s(e(o)("Search failed", "البحث فشل")), 1),
                  a("p", fo, s(e(o)("The server didn't answer. Try again.", "السيرفر مردش. حاول تاني.")), 1),
                  g(Y, {
                    size: "sm",
                    variant: "ghost",
                    class: "mt-1",
                    onClick: U[3] || (U[3] = (j) => G.value++)
                  }, {
                    default: p(() => [
                      g(e(qe), {
                        size: 14,
                        "aria-hidden": "true"
                      }),
                      z(s(e(o)("Retry", "حاول تاني")), 1)
                    ]),
                    _: 1
                  })
                ])) : (l(), r(P, { key: 2 }, [
                  (l(!0), r(P, null, O(h.value, (j, X) => (l(), r("button", {
                    key: j.id,
                    type: "button",
                    role: "option",
                    "aria-selected": A.value.includes(j.id),
                    disabled: j.disabled,
                    class: "gui-menu-item",
                    "data-highlighted": X === V.value || void 0,
                    onMouseenter: (H) => V.value = X,
                    onClick: (H) => m(j)
                  }, [
                    j.avatar ? (l(), M(be, {
                      key: 0,
                      name: j.label,
                      size: 32
                    }, null, 8, ["name"])) : S("", !0),
                    a("span", po, [
                      a("span", bo, [
                        (l(!0), r(P, null, O(E(j.label), (H, J) => (l(), r(P, { key: J }, [
                          H.mark ? (l(), r("mark", yo, s(H.text), 1)) : (l(), r(P, { key: 1 }, [
                            z(s(H.text), 1)
                          ], 64))
                        ], 64))), 128))
                      ]),
                      j.hint ? (l(), r("span", xo, s(j.hint), 1)) : S("", !0)
                    ]),
                    A.value.includes(j.id) ? (l(), M(e(Te), {
                      key: 1,
                      size: 17,
                      "aria-hidden": "true",
                      style: { color: "var(--gui-brand)" }
                    })) : S("", !0)
                  ], 40, ho))), 128)),
                  h.value.length ? S("", !0) : (l(), r("p", ko, s(e(o)(`No matches for “${e(x)}”`, `مفيش نتائج لـ«${e(x)}»`)), 1)),
                  t.allowCreate && f.value.trim() ? (l(), r("button", {
                    key: 1,
                    type: "button",
                    class: "gui-menu-item",
                    onClick: D
                  }, [
                    g(e(Re), {
                      size: 16,
                      "aria-hidden": "true"
                    }),
                    z(" " + s(e(o)(`Create “${f.value.trim()}”`, `اعمل «${f.value.trim()}» جديد`)), 1)
                  ])) : S("", !0),
                  h.value.length ? (l(), r("p", $o, s(e(o)(`${h.value.length} results · ↑↓ to move · Enter to pick`, `${e(N)(h.value.length, e(i))} نتيجة · ↑↓ للتنقل · Enter للاختيار`)), 1)) : S("", !0)
                ], 64))
              ], 8, co)) : S("", !0)
            ], 512)
          ]),
          _: 1
        }, 8, ["label", "error", "hint", "required"]))
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), _o = { class: "grid gap-2" }, So = ["disabled", "value", "aria-label", "aria-invalid"], zo = {
  class: "flex flex-wrap items-center gap-2",
  "aria-live": "polite"
}, Do = {
  key: 0,
  class: "flex items-center gap-1",
  "aria-hidden": "true"
}, Mo = {
  key: 1,
  class: "text-[13px] gui-muted"
}, Ao = {
  dir: "ltr",
  class: "gui-num font-bold",
  style: { color: "var(--gui-ink)" }
}, Eo = {
  key: 2,
  class: "ms-auto flex gap-1.5"
}, Vo = ["href"], To = ["href"], Ft = /* @__PURE__ */ W({
  __name: "PhoneField",
  props: /* @__PURE__ */ te({
    lang: {},
    locale: {},
    dir: {},
    label: {},
    error: {},
    hint: {},
    disabled: { type: Boolean },
    required: { type: Boolean },
    actions: { type: Boolean, default: !0 }
  }, {
    modelValue: { default: "01001234567" },
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ te(["change"], ["update:modelValue"]),
  setup(t, { emit: v }) {
    const n = t, u = se(t, "modelValue"), d = v, { lang: i, tr: o } = ee(n), c = I(!1), f = I(!1), { toasts: x, push: h, dismiss: C } = Se(), w = B(() => Be(u.value ?? "")), y = B(() => at(w.value)), V = B(() => qa(w.value)), G = B(() => {
      if (n.error) return n.error;
      if (f.value && w.value.length > 0 && !y.value)
        return w.value.length < 11 ? o(
          `Missing ${11 - w.value.length} digit(s) — Egyptian mobiles are 11 digits`,
          `ناقص ${11 - w.value.length} رقم — الموبايل المصري ١١ رقم`
        ) : o("Must start with 010, 011, 012 or 015", "لازم يبدأ بـ010 أو 011 أو 012 أو 015");
      if (f.value && n.required && !w.value)
        return o("Mobile number is required", "رقم الموبايل مطلوب");
    });
    de(w, ($) => d("change", $, Fe($), at($)));
    function T($) {
      u.value = Be($.target.value);
    }
    function A() {
      var $;
      ($ = navigator.clipboard) == null || $.writeText(Fe(w.value)), h({ title: o("Number copied", "اتنسخ الرقم") });
    }
    return ($, k) => (l(), M(Q, {
      lang: e(i),
      dir: t.dir
    }, {
      default: p(() => [
        (l(), M(ce(t.label ? ve : "div"), {
          label: t.label,
          error: G.value,
          hint: t.hint,
          required: t.required
        }, {
          default: p(() => [
            a("div", _o, [
              a("div", {
                class: "gui-input flex items-center gap-2 p-0",
                dir: "ltr",
                style: F({
                  borderColor: G.value ? "var(--gui-danger)" : c.value ? "var(--gui-brand)" : y.value && f.value ? "var(--gui-success)" : void 0,
                  boxShadow: c.value ? "0 0 0 3px color-mix(in srgb,var(--gui-brand) 18%,transparent)" : void 0,
                  opacity: t.disabled ? 0.55 : 1
                })
              }, [
                k[2] || (k[2] = a("span", {
                  class: "flex flex-none items-center gap-1.5 self-stretch px-3 font-extrabold",
                  style: { background: "var(--gui-surface-2)", "border-inline-end": "1px solid var(--gui-line)", "border-radius": ".6rem 0 0 .6rem" }
                }, [
                  a("span", { "aria-hidden": "true" }, "🇪🇬"),
                  a("span", { class: "gui-num text-sm" }, "+20")
                ], -1)),
                a("input", {
                  type: "tel",
                  inputmode: "tel",
                  dir: "ltr",
                  autocomplete: "tel",
                  disabled: t.disabled,
                  value: e(Ra)(w.value),
                  placeholder: "0100 123 4567",
                  "aria-label": t.label ?? e(o)("Egyptian mobile number", "رقم موبايل مصري"),
                  "aria-invalid": !!G.value,
                  class: "gui-num min-w-0 flex-1 bg-transparent py-2.5 text-start text-base font-extrabold tracking-wide outline-none placeholder:font-semibold",
                  onInput: T,
                  onFocus: k[0] || (k[0] = (m) => c.value = !0),
                  onBlur: k[1] || (k[1] = (m) => {
                    c.value = !1, f.value = !0;
                  })
                }, null, 40, So),
                V.value && w.value.length >= 3 ? (l(), r("span", {
                  key: 0,
                  class: "gui-pop me-2 flex flex-none items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold text-white",
                  style: F({ background: V.value.color })
                }, s(e(i) === "ar" ? V.value.ar : V.value.name), 5)) : S("", !0),
                y.value ? (l(), M(e(_e), {
                  key: 1,
                  size: 19,
                  "aria-hidden": "true",
                  class: "me-3 flex-none",
                  style: { color: "var(--gui-success)" }
                })) : S("", !0)
              ], 4),
              a("div", zo, [
                w.value.length > 0 && !y.value ? (l(), r("span", Do, [
                  (l(), r(P, null, O(11, (m) => a("span", {
                    key: m,
                    class: "h-1.5 rounded-full transition-all",
                    style: F({ width: `${m <= w.value.length ? 14 : 8}px`, background: m <= w.value.length ? "var(--gui-brand)" : "var(--gui-line)" })
                  }, null, 4)), 64))
                ])) : S("", !0),
                y.value ? (l(), r("span", Mo, [
                  z(s(e(o)("International:", "الدولي:")) + " ", 1),
                  a("code", Ao, s(e(Fe)(w.value)), 1)
                ])) : S("", !0),
                t.actions && y.value && !t.disabled ? (l(), r("span", Eo, [
                  a("a", {
                    href: `https://wa.me/${e(Fe)(w.value).replace("+", "")}`,
                    target: "_blank",
                    rel: "noreferrer",
                    class: "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-extrabold transition-transform hover:-translate-y-px",
                    style: { background: "#25d366", color: "#07331a" }
                  }, [
                    g(e(Mt), {
                      size: 14,
                      "aria-hidden": "true"
                    }),
                    k[3] || (k[3] = z("واتساب ", -1))
                  ], 8, Vo),
                  a("a", {
                    href: `tel:${e(Fe)(w.value)}`,
                    class: "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-extrabold",
                    style: { background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)" }
                  }, [
                    g(e(pa), {
                      size: 14,
                      "aria-hidden": "true"
                    }),
                    z(s(e(o)("Call", "اتصال")), 1)
                  ], 8, To),
                  a("button", {
                    type: "button",
                    class: "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-extrabold",
                    style: { border: "1.5px solid var(--gui-line)", color: "var(--gui-muted)" },
                    onClick: A
                  }, [
                    g(e(Et), {
                      size: 14,
                      "aria-hidden": "true"
                    }),
                    z(s(e(o)("Copy", "نسخ")), 1)
                  ])
                ])) : S("", !0)
              ])
            ])
          ]),
          _: 1
        }, 8, ["label", "error", "hint", "required"])),
        g(ze, {
          toasts: e(x),
          lang: e(i),
          onDismiss: e(C)
        }, null, 8, ["toasts", "lang", "onDismiss"])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), qo = { class: "grid gap-2" }, Ro = ["disabled", "aria-label"], Po = ["disabled", "value", "placeholder", "aria-label", "aria-invalid"], Bo = {
  key: 0,
  class: "flex-none px-2 text-sm font-extrabold gui-muted"
}, Io = ["disabled", "aria-label"], Fo = ["value"], Oo = ["disabled", "aria-label"], Uo = ["aria-label"], jo = ["data-active", "onClick"], Go = { class: "gui-num" }, Lo = {
  key: 1,
  class: "gui-pop text-[13px] leading-relaxed gui-muted",
  "aria-live": "polite"
}, No = { style: { color: "var(--gui-ink)" } }, st = /* @__PURE__ */ W({
  __name: "MoneyField",
  props: /* @__PURE__ */ te({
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
    placeholder: {}
  }, {
    modelValue: { default: 4850 },
    modelModifiers: {},
    currency: { default: "EGP" },
    currencyModifiers: {}
  }),
  emits: /* @__PURE__ */ te(["change"], ["update:modelValue", "update:currency"]),
  setup(t, { emit: v }) {
    const n = t, u = se(t, "modelValue"), d = se(t, "currency"), i = v, { lang: o, tr: c } = ee(n), f = I(u.value == null ? "" : String(u.value)), x = I(!1), h = I(!1);
    de([u, x], () => {
      x.value || (f.value = u.value == null ? "" : N(u.value, "en"));
    }), de([u, d], () => i("change", u.value, d.value));
    const C = B(() => {
      if (!(!h.value && !n.error)) {
        if (n.error) return n.error;
        if (u.value == null) return n.required ? c("Amount is required", "المبلغ مطلوب") : void 0;
        if (n.min !== void 0 && u.value < n.min)
          return c(`Minimum is ${ae(n.min, o.value, d.value)}`, `الحد الأدنى ${ae(n.min, o.value, d.value)}`);
        if (n.max !== void 0 && u.value > n.max)
          return c(`Maximum is ${ae(n.max, o.value, d.value)}`, `الحد الأقصى ${ae(n.max, o.value, d.value)}`);
      }
    }), w = B(() => {
      var T;
      return ((T = Ze.find((A) => A.code === d.value)) == null ? void 0 : T.symbol) ?? d.value;
    });
    function y(T) {
      f.value = T, u.value = Ba(T);
    }
    function V(T) {
      u.value = Math.max(n.min ?? -1 / 0, Math.min(n.max ?? 1 / 0, (u.value ?? 0) + T)), h.value = !0;
    }
    function G(T) {
      x.value = !0, f.value = u.value == null ? "" : String(u.value), T.target.select();
    }
    return (T, A) => (l(), M(Q, {
      lang: e(o),
      dir: t.dir
    }, {
      default: p(() => [
        (l(), M(ce(t.label ? ve : "div"), {
          label: t.label,
          error: C.value,
          hint: t.hint,
          required: t.required
        }, {
          default: p(() => {
            var $;
            return [
              a("div", qo, [
                a("div", {
                  class: "gui-input flex items-center gap-1 p-0",
                  dir: "ltr",
                  style: F({
                    borderColor: C.value ? "var(--gui-danger)" : x.value ? "var(--gui-brand)" : void 0,
                    boxShadow: x.value ? "0 0 0 3px color-mix(in srgb,var(--gui-brand) 18%,transparent)" : void 0,
                    opacity: t.disabled ? 0.55 : 1
                  })
                }, [
                  a("button", {
                    type: "button",
                    disabled: t.disabled,
                    "aria-label": e(c)(`Decrease by ${t.step}`, `قلّل ${e(N)(t.step, e(o))}`),
                    class: "grid h-full w-10 flex-none place-items-center self-stretch transition-colors disabled:opacity-40",
                    style: { "border-inline-end": "1px solid var(--gui-line)", "border-radius": ".6rem 0 0 .6rem", color: "var(--gui-muted)" },
                    onClick: A[0] || (A[0] = (k) => V(-t.step))
                  }, [
                    g(e(ba), {
                      size: 16,
                      "aria-hidden": "true"
                    })
                  ], 8, Ro),
                  a("input", {
                    inputmode: "decimal",
                    dir: "ltr",
                    disabled: t.disabled,
                    value: f.value,
                    placeholder: t.placeholder ?? "0",
                    "aria-label": t.label ?? e(c)("Amount", "المبلغ"),
                    "aria-invalid": !!C.value,
                    class: "gui-num min-w-0 flex-1 bg-transparent px-2 py-2.5 text-start text-base font-extrabold outline-none placeholder:font-semibold",
                    onInput: A[1] || (A[1] = (k) => y(k.target.value)),
                    onFocus: G,
                    onBlur: A[2] || (A[2] = (k) => {
                      x.value = !1, h.value = !0;
                    })
                  }, null, 40, Po),
                  t.fixedCurrency ? (l(), r("span", Bo, s(w.value), 1)) : ne((l(), r("select", {
                    key: 1,
                    "onUpdate:modelValue": A[3] || (A[3] = (k) => d.value = k),
                    disabled: t.disabled,
                    "aria-label": e(c)("Currency", "العملة"),
                    class: "flex-none cursor-pointer bg-transparent py-2.5 pe-1 ps-2 text-sm font-extrabold outline-none",
                    style: { color: "var(--gui-brand-strong)" }
                  }, [
                    (l(!0), r(P, null, O(e(Ze), (k) => (l(), r("option", {
                      key: k.code,
                      value: k.code
                    }, s(k.symbol) + " " + s(k.code), 9, Fo))), 128))
                  ], 8, Io)), [
                    [Ue, d.value]
                  ]),
                  a("button", {
                    type: "button",
                    disabled: t.disabled,
                    "aria-label": e(c)(`Increase by ${t.step}`, `زوّد ${e(N)(t.step, e(o))}`),
                    class: "grid h-full w-10 flex-none place-items-center self-stretch transition-colors disabled:opacity-40",
                    style: { "border-inline-start": "1px solid var(--gui-line)", "border-radius": "0 .6rem .6rem 0", color: "var(--gui-muted)" },
                    onClick: A[4] || (A[4] = (k) => V(t.step))
                  }, [
                    g(e(Re), {
                      size: 16,
                      "aria-hidden": "true"
                    })
                  ], 8, Oo)
                ], 4),
                t.quickAmounts.length > 0 && !t.disabled ? (l(), r("div", {
                  key: 0,
                  class: "flex flex-wrap gap-1.5",
                  role: "group",
                  "aria-label": e(c)("Quick amounts", "مبالغ سريعة")
                }, [
                  (l(!0), r(P, null, O(t.quickAmounts, (k) => (l(), r("button", {
                    key: k,
                    type: "button",
                    class: "gui-chip",
                    "data-active": u.value === k,
                    style: { padding: ".28rem .7rem", "font-size": ".78rem" },
                    onClick: (m) => {
                      u.value = k, h.value = !0;
                    }
                  }, [
                    a("span", Go, s(e(ae)(k, e(o), d.value)), 1)
                  ], 8, jo))), 128)),
                  u.value != null && u.value > 0 ? (l(), r("button", {
                    key: 0,
                    type: "button",
                    class: "gui-chip",
                    style: { padding: ".28rem .7rem", "font-size": ".78rem" },
                    onClick: A[5] || (A[5] = (k) => u.value = Math.round(u.value * 1.14 * 100) / 100)
                  }, s(e(c)("+14% VAT", "+١٤٪ ضريبة")), 1)) : S("", !0)
                ], 8, Uo)) : S("", !0),
                t.showWords && u.value != null && u.value > 0 && !C.value ? (l(), r("p", Lo, [
                  e(o) === "ar" ? (l(), r(P, { key: 0 }, [
                    A[6] || (A[6] = z("فقط ", -1)),
                    a("strong", No, s(e(Pa)(u.value)), 1),
                    z(" " + s(w.value) + " لا غير", 1)
                  ], 64)) : (l(), r(P, { key: 1 }, [
                    z(s(e(ae)(u.value, e(o), d.value, 2)) + " — " + s(($ = e(Ze).find((k) => k.code === d.value)) == null ? void 0 : $.en), 1)
                  ], 64))
                ])) : S("", !0)
              ])
            ];
          }),
          _: 1
        }, 8, ["label", "error", "hint", "required"]))
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Wo = ["role", "aria-live"], Ko = { class: "flex items-center gap-2.5" }, Yo = ["aria-expanded", "aria-label"], Ho = ["aria-label"], Jo = ["aria-hidden"], Xo = { class: "overflow-hidden" }, Qo = { class: "grid gap-3 pt-3" }, Zo = {
  class: "grid gap-1",
  style: { "list-style": "none", margin: "0", padding: "0" }
}, er = ["onClick"], tr = { class: "font-extrabold" }, ar = { class: "flex-1" }, lr = {
  key: 0,
  class: "text-xs gui-muted"
}, it = [
  { fieldId: "gui-demo-name", label: "اسم العميل", message: "الاسم مطلوب", section: "بيانات العميل" },
  { fieldId: "gui-demo-phone", label: "رقم الموبايل", message: "الرقم ناقص رقمين — الموبايل المصري ١١ رقم", section: "بيانات العميل" },
  { fieldId: "gui-demo-amount", label: "المبلغ", message: "المبلغ أكبر من حد الائتمان المتاح (٥٬٠٠٠ ج.م)", section: "الدفع" },
  { fieldId: "gui-demo-date", label: "تاريخ التوصيل", message: "التاريخ في الماضي — اختر بكرة أو بعده", section: "التوصيل" }
], Ye = /* @__PURE__ */ W({
  __name: "ErrorSummary",
  props: {
    lang: {},
    locale: {},
    dir: {},
    errors: { default: () => it },
    title: {},
    variant: { default: "error" },
    dismissible: { type: Boolean, default: !0 },
    autoFocus: { type: Boolean }
  },
  emits: ["dismiss", "jump"],
  setup(t, { emit: v }) {
    const n = t, u = v, { lang: d, tr: i } = ee(n), o = I(!1), c = I(!1), f = I(0), x = I(null);
    de(() => n.errors, (T) => {
      T.length && (o.value = !1, f.value++);
    }), de([() => n.autoFocus, () => n.errors.length], async () => {
      var T;
      n.autoFocus && n.errors.length && (await rt(), (T = x.value) == null || T.focus());
    }, { immediate: !0 });
    const h = B(() => n.variant === "error"), C = B(() => h.value ? "var(--gui-danger)" : "var(--gui-success)"), w = B(() => h.value ? "var(--gui-danger-soft)" : "var(--gui-success-soft)"), y = B(() => n.title ?? (h.value ? i(
      `${n.errors.length} thing${n.errors.length === 1 ? "" : "s"} to fix before saving`,
      `${N(n.errors.length, d.value)} ${n.errors.length === 1 ? "حاجة محتاجة تتصلح" : "حاجات محتاجة تتصلح"} قبل الحفظ`
    ) : i("All good — ready to save", "كله تمام — جاهز للحفظ"))), V = B(() => [...new Set(n.errors.map((T) => T.section ?? ""))]);
    function G(T) {
      var k;
      u("jump", T);
      const A = document.getElementById(T.fieldId), $ = A && !/^(INPUT|SELECT|TEXTAREA|BUTTON|A)$/.test(A.tagName) ? A.querySelector("input,select,textarea,button,[tabindex]") ?? A : A;
      if ($) {
        const m = (k = window.matchMedia) == null ? void 0 : k.call(window, "(prefers-reduced-motion: reduce)").matches;
        $.scrollIntoView({ behavior: m ? "auto" : "smooth", block: "center" }), setTimeout(() => $.focus({ preventScroll: !0 }), m ? 0 : 350), !m && $.animate && $.animate(
          [
            { boxShadow: "0 0 0 0 transparent" },
            { boxShadow: `0 0 0 4px color-mix(in srgb, ${C.value} 45%, transparent)` },
            { boxShadow: "0 0 0 0 transparent" }
          ],
          { duration: 1100, iterations: 2 }
        );
      }
    }
    return (T, A) => !o.value && t.errors.length ? (l(), M(Q, {
      key: 0,
      lang: e(d),
      dir: t.dir
    }, {
      default: p(() => [
        (l(), r("div", {
          key: f.value,
          ref_key: "rootEl",
          ref: x,
          tabindex: "-1",
          role: h.value ? "alert" : "status",
          "aria-live": h.value ? "assertive" : "polite",
          class: le(["rounded-[var(--gui-radius)] p-4 outline-none", h.value && "gui-shake"]),
          style: F({ background: w.value, border: `1.5px solid color-mix(in srgb, ${C.value} 35%, transparent)` })
        }, [
          a("div", Ko, [
            a("span", {
              class: "gui-pop grid size-9 flex-none place-items-center rounded-full text-white",
              style: F({ background: C.value })
            }, [
              h.value ? (l(), M(e(ya), {
                key: 0,
                size: 18,
                "aria-hidden": "true"
              })) : (l(), M(e(_e), {
                key: 1,
                size: 18,
                "aria-hidden": "true"
              }))
            ], 4),
            a("h3", {
              class: "flex-1 font-extrabold",
              style: F({ color: C.value })
            }, s(y.value), 5),
            a("button", {
              type: "button",
              "aria-expanded": !c.value,
              "aria-label": c.value ? e(i)("Show details", "اعرض التفاصيل") : e(i)("Hide details", "اخفي التفاصيل"),
              class: "grid size-11 place-items-center rounded-full transition-transform hover:opacity-70",
              style: F({ color: C.value }),
              onClick: A[0] || (A[0] = ($) => c.value = !c.value)
            }, [
              g(e(Xe), {
                size: 17,
                "aria-hidden": "true",
                style: F({ transition: "transform .2s", transform: c.value ? void 0 : "rotate(180deg)" })
              }, null, 8, ["style"])
            ], 12, Yo),
            t.dismissible ? (l(), r("button", {
              key: 0,
              type: "button",
              "aria-label": e(i)("Dismiss", "إغلاق"),
              class: "grid size-11 place-items-center rounded-full hover:opacity-70",
              style: F({ color: C.value }),
              onClick: A[1] || (A[1] = ($) => {
                o.value = !0, u("dismiss");
              })
            }, [
              g(e(me), {
                size: 17,
                "aria-hidden": "true"
              })
            ], 12, Ho)) : S("", !0)
          ]),
          a("div", {
            class: "grid transition-all duration-300",
            "aria-hidden": c.value || void 0,
            style: F({ gridTemplateRows: c.value ? "0fr" : "1fr", opacity: c.value ? 0 : 1 })
          }, [
            a("div", Xo, [
              a("div", Qo, [
                (l(!0), r(P, null, O(V.value, ($) => (l(), r("div", {
                  key: $ || "all"
                }, [
                  $ && V.value.length > 1 ? (l(), r("p", {
                    key: 0,
                    class: "gui-eyebrow mb-1.5",
                    style: F({ color: C.value })
                  }, s($), 5)) : S("", !0),
                  a("ul", Zo, [
                    (l(!0), r(P, null, O(t.errors.filter((k) => (k.section ?? "") === $), (k) => (l(), r("li", {
                      key: k.fieldId + k.message
                    }, [
                      a("button", {
                        type: "button",
                        class: "group flex min-h-11 w-full items-center gap-2 rounded-[.65rem] px-2.5 py-2 text-start text-sm transition-colors",
                        onClick: (m) => G(k)
                      }, [
                        a("span", tr, s(k.label) + ":", 1),
                        a("span", ar, s(k.message), 1),
                        g(e(xa), {
                          size: 15,
                          "aria-hidden": "true",
                          class: "flex-none opacity-60 transition-opacity group-hover:opacity-100 rtl:-scale-x-100",
                          style: F({ color: C.value })
                        }, null, 8, ["style"])
                      ], 8, er)
                    ]))), 128))
                  ])
                ]))), 128)),
                h.value ? (l(), r("p", lr, s(e(i)("Click any item to jump straight to the field.", "اضغط على أي بند عشان تروح للحقل على طول.")), 1)) : S("", !0)
              ])
            ])
          ], 12, Jo)
        ], 14, Wo))
      ]),
      _: 1
    }, 8, ["lang", "dir"])) : S("", !0);
  }
}), nr = {
  class: "gui-pop grid size-16 place-items-center rounded-full",
  style: { background: "var(--gui-success-soft)", color: "var(--gui-success)" }
}, sr = { class: "text-lg font-extrabold" }, ir = { class: "max-w-sm text-sm gui-muted" }, or = { class: "flex gap-2" }, rr = { class: "mb-4 flex flex-wrap items-start gap-3" }, ur = { class: "flex-1" }, dr = { class: "text-lg font-extrabold" }, cr = { class: "text-[13px] gui-muted" }, vr = {
  key: 0,
  class: "gui-tag"
}, gr = {
  key: 0,
  class: "mb-5 grid gap-2"
}, mr = { class: "flex gap-2" }, fr = ["onClick"], hr = { class: "hidden sm:inline" }, pr = {
  key: 0,
  class: "grid gap-4"
}, br = {
  key: 0,
  class: "gui-eyebrow"
}, yr = { id: "gui-form-customer" }, xr = { id: "gui-form-phone" }, kr = {
  key: 1,
  class: "grid gap-4"
}, $r = {
  key: 0,
  class: "gui-eyebrow"
}, wr = { value: "" }, Cr = ["value"], _r = ["placeholder"], Sr = {
  key: 2,
  class: "grid gap-4"
}, zr = {
  key: 0,
  class: "gui-eyebrow"
}, Dr = { id: "gui-form-amount" }, Mr = { value: "cash" }, Ar = { value: "card" }, Er = { value: "transfer" }, Vr = { value: "wallet" }, Tr = { id: "gui-form-deposit" }, qr = ["placeholder"], Rr = { class: "grid gap-3 sm:grid-cols-2" }, Pr = { class: "gui-inset grid gap-2 p-4" }, Br = { class: "font-extrabold" }, Ir = { class: "gui-muted" }, Fr = { class: "gui-num font-bold" }, Or = {
  class: "flex justify-between border-t pt-2 font-extrabold",
  style: { "border-color": "var(--gui-line)" }
}, Ur = { class: "gui-num" }, jr = { class: "text-xs gui-muted" }, Gr = {
  class: "flex flex-wrap items-center gap-2 border-t pt-4",
  style: { "border-color": "var(--gui-line)" }
}, Lr = {
  key: 1,
  class: "text-[13px] font-extrabold",
  style: { color: "var(--gui-danger)" },
  "aria-live": "polite"
}, Nr = { class: "ms-auto flex gap-2" }, yt = {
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
}, Wr = /* @__PURE__ */ W({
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
    const n = t, u = v, { lang: d, tr: i } = ee(n), o = ["القاهرة", "الجيزة", "الإسكندرية", "المنصورة", "طنطا", "أسيوط", "الزقازيق", "بنها"], c = I({ ...yt, ...n.initialValues }), f = I([]), x = I(0), h = I(!1), C = I(!1), { toasts: w, push: y, dismiss: V } = Se(), G = B(() => (c.value.amount ?? 0) + (c.value.giftWrap ? 50 : 0) - (c.value.deposit ?? 0)), T = B(() => [
      { en: "Customer", ar: "بيانات العميل" },
      { en: "Delivery", ar: "التوصيل" },
      { en: "Payment", ar: "الدفع" }
    ]);
    function A() {
      const b = [], D = (E, _, U, j) => b.push({ fieldId: E, label: _, message: U, section: j }), q = c.value;
      return q.customerId || D(
        "gui-form-customer",
        i("Customer", "العميل"),
        i("Pick a customer or create one", "اختر عميل أو اعمل واحد جديد"),
        i("Customer", "بيانات العميل")
      ), at(q.phone) || D(
        "gui-form-phone",
        i("Mobile", "رقم الموبايل"),
        i("Enter a valid Egyptian mobile (11 digits)", "ادخل رقم موبايل مصري صحيح (١١ رقم)"),
        i("Customer", "بيانات العميل")
      ), q.city || D(
        "gui-form-city",
        i("City", "المدينة"),
        i("City is required for shipping fees", "المدينة مطلوبة لحساب الشحن"),
        i("Delivery", "التوصيل")
      ), q.address.trim().length < 8 && D(
        "gui-form-address",
        i("Address", "العنوان"),
        i("Write the full address (street, building, flat)", "اكتب العنوان كامل (شارع، عمارة، شقة)"),
        i("Delivery", "التوصيل")
      ), (!q.amount || q.amount <= 0) && D(
        "gui-form-amount",
        i("Order total", "إجمالي الطلب"),
        i("Total must be more than zero", "الإجمالي لازم يكون أكبر من صفر"),
        i("Payment", "الدفع")
      ), q.deposit != null && q.amount != null && q.deposit > q.amount && D(
        "gui-form-deposit",
        i("Deposit", "العربون"),
        i("Deposit can't exceed the total", "العربون مينفعش يزيد عن الإجمالي"),
        i("Payment", "الدفع")
      ), b;
    }
    async function $() {
      var D;
      const b = A();
      if (f.value = b, b.length) {
        const q = b[0].section;
        x.value = q === i("Customer", "بيانات العميل") ? 0 : q === i("Delivery", "التوصيل") ? 1 : 2;
        return;
      }
      h.value = !0;
      try {
        await ((D = n.onSubmit) == null ? void 0 : D.call(n, c.value)), u("submit", c.value), C.value = !0, y({
          title: i("Order ORD-1043 created", "اتعمل طلب ORD-1043"),
          hint: c.value.notifyWhatsApp ? i("Confirmation sent on WhatsApp.", "اتأكيد اتبعت على واتساب.") : void 0
        });
      } finally {
        h.value = !1;
      }
    }
    function k() {
      c.value = { ...yt }, f.value = [], x.value = 0, C.value = !1;
    }
    const m = (b) => n.variant !== "steps" || x.value === b;
    return (b, D) => (l(), M(Q, {
      lang: e(d),
      dir: t.dir
    }, {
      default: p(() => [
        C.value ? (l(), M($e, {
          key: 0,
          class: "grid place-items-center gap-3 p-10 text-center"
        }, {
          default: p(() => [
            a("span", nr, [
              g(e(_e), {
                size: 30,
                "aria-hidden": "true"
              })
            ]),
            a("h3", sr, s(e(i)("Order ORD-1043 is in 🎉", "طلب ORD-1043 اتسجل 🎉")), 1),
            a("p", ir, s(e(i)(
              "The warehouse sees it now. WhatsApp confirmation is on its way.",
              "المخزن شايفه دلوقتي، وتأكيد الواتساب في الطريق للعميل."
            )), 1),
            a("div", or, [
              g(Y, {
                variant: "ghost",
                onClick: k
              }, {
                default: p(() => [
                  g(e(qe), {
                    size: 15,
                    "aria-hidden": "true"
                  }),
                  z(s(e(i)("New order", "طلب جديد")), 1)
                ]),
                _: 1
              }),
              g(Y, {
                onClick: D[0] || (D[0] = (q) => C.value = !1)
              }, {
                default: p(() => [
                  z(s(e(i)("View order", "شوف الطلب")), 1)
                ]),
                _: 1
              })
            ])
          ]),
          _: 1
        })) : (l(), M($e, {
          key: 1,
          class: "p-5"
        }, {
          default: p(() => [
            a("div", rr, [
              a("div", ur, [
                a("h3", dr, s(t.title ?? e(i)("New order", "طلب جديد")), 1),
                a("p", cr, s(e(i)("Fields marked * are required.", "الحقول اللي عليها * مطلوبة.")), 1)
              ]),
              t.variant === "steps" ? (l(), r("span", vr, s(e(i)(`Step ${x.value + 1} of 3`, `خطوة ${x.value + 1} من ٣`)), 1)) : S("", !0)
            ]),
            t.variant === "steps" ? (l(), r("div", gr, [
              a("div", mr, [
                (l(!0), r(P, null, O(T.value, (q, E) => (l(), r("button", {
                  key: q.en,
                  type: "button",
                  class: "flex items-center gap-2 text-sm font-extrabold",
                  style: F({ color: x.value === E ? "var(--gui-brand-strong)" : "var(--gui-muted)" }),
                  onClick: (_) => x.value = E
                }, [
                  a("span", {
                    class: "grid size-7 place-items-center rounded-full text-xs",
                    style: F(x.value >= E ? { background: "var(--gui-brand)", color: "var(--gui-brand-ink)" } : { background: "var(--gui-surface-2)", color: "var(--gui-muted)" })
                  }, s(E + 1), 5),
                  a("span", hr, s(e(i)(q.en, q.ar)), 1)
                ], 12, fr))), 128))
              ]),
              g(Qe, {
                value: (x.value + 1) / 3 * 100,
                label: e(i)("Form progress", "تقدم النموذج")
              }, null, 8, ["value", "label"])
            ])) : S("", !0),
            f.value.length ? (l(), M(Ye, {
              key: 1,
              lang: e(d),
              errors: f.value,
              class: "mb-4"
            }, null, 8, ["lang", "errors"])) : S("", !0),
            a("form", {
              class: "grid gap-6",
              novalidate: "",
              onSubmit: he($, ["prevent"])
            }, [
              m(0) ? (l(), r("section", pr, [
                t.variant !== "steps" ? (l(), r("h4", br, s(e(i)("Customer", "بيانات العميل")), 1)) : S("", !0),
                a("div", {
                  class: le(["grid gap-4", t.variant === "two-column" && "sm:grid-cols-2"])
                }, [
                  a("div", yr, [
                    g(It, {
                      modelValue: c.value.customerId,
                      "onUpdate:modelValue": D[1] || (D[1] = (q) => c.value.customerId = q),
                      lang: e(d),
                      "allow-create": "",
                      required: "",
                      label: e(i)("Customer", "العميل"),
                      hint: e(i)("Search by name or phone — or type a new name to create.", "دوّر بالاسم أو الموبايل — أو اكتب اسم جديد عشان تعمله.")
                    }, null, 8, ["modelValue", "lang", "label", "hint"])
                  ]),
                  a("div", xr, [
                    g(Ft, {
                      modelValue: c.value.phone,
                      "onUpdate:modelValue": D[2] || (D[2] = (q) => c.value.phone = q),
                      lang: e(d),
                      required: "",
                      label: e(i)("Mobile (WhatsApp)", "رقم الموبايل (واتساب)"),
                      actions: !1
                    }, null, 8, ["modelValue", "lang", "label"])
                  ])
                ], 2)
              ])) : S("", !0),
              m(1) ? (l(), r("section", kr, [
                t.variant !== "steps" ? (l(), r("h4", $r, s(e(i)("Delivery", "التوصيل")), 1)) : S("", !0),
                a("div", {
                  class: le(["grid gap-4", t.variant === "two-column" && "sm:grid-cols-2"])
                }, [
                  g(ve, {
                    label: e(i)("City", "المدينة"),
                    required: "",
                    "html-for": "gui-form-city"
                  }, {
                    default: p(() => [
                      ne(a("select", {
                        id: "gui-form-city",
                        "onUpdate:modelValue": D[3] || (D[3] = (q) => c.value.city = q),
                        class: "gui-input"
                      }, [
                        a("option", wr, s(e(i)("Choose a city…", "اختر المدينة…")), 1),
                        (l(), r(P, null, O(o, (q) => a("option", {
                          key: q,
                          value: q
                        }, s(q), 9, Cr)), 64))
                      ], 512), [
                        [Ue, c.value.city]
                      ])
                    ]),
                    _: 1
                  }, 8, ["label"]),
                  g(ve, {
                    label: e(i)("Full address", "العنوان بالتفصيل"),
                    required: "",
                    "html-for": "gui-form-address"
                  }, {
                    default: p(() => [
                      ne(a("input", {
                        id: "gui-form-address",
                        "onUpdate:modelValue": D[4] || (D[4] = (q) => c.value.address = q),
                        class: "gui-input",
                        placeholder: e(i)("Street, building, flat, landmark…", "شارع، عمارة، شقة، علامة مميزة…")
                      }, null, 8, _r), [
                        [re, c.value.address]
                      ])
                    ]),
                    _: 1
                  }, 8, ["label"])
                ], 2)
              ])) : S("", !0),
              m(2) ? (l(), r("section", Sr, [
                t.variant !== "steps" ? (l(), r("h4", zr, s(e(i)("Payment", "الدفع")), 1)) : S("", !0),
                a("div", {
                  class: le(["grid gap-4", t.variant === "two-column" && "sm:grid-cols-2"])
                }, [
                  a("div", Dr, [
                    g(st, {
                      modelValue: c.value.amount,
                      "onUpdate:modelValue": D[5] || (D[5] = (q) => c.value.amount = q),
                      lang: e(d),
                      required: "",
                      label: e(i)("Order total", "إجمالي الطلب")
                    }, null, 8, ["modelValue", "lang", "label"])
                  ]),
                  g(ve, {
                    label: e(i)("Payment method", "طريقة الدفع"),
                    "html-for": "gui-form-payment"
                  }, {
                    default: p(() => [
                      ne(a("select", {
                        id: "gui-form-payment",
                        "onUpdate:modelValue": D[6] || (D[6] = (q) => c.value.payment = q),
                        class: "gui-input"
                      }, [
                        a("option", Mr, s(e(i)("Cash on delivery", "كاش عند الاستلام")), 1),
                        a("option", Ar, s(e(i)("Card", "بطاقة")), 1),
                        a("option", Er, s(e(i)("Bank transfer", "تحويل بنكي")), 1),
                        a("option", Vr, s(e(i)("Mobile wallet", "محفظة موبايل")), 1)
                      ], 512), [
                        [Ue, c.value.payment]
                      ])
                    ]),
                    _: 1
                  }, 8, ["label"]),
                  a("div", Tr, [
                    g(st, {
                      modelValue: c.value.deposit,
                      "onUpdate:modelValue": D[7] || (D[7] = (q) => c.value.deposit = q),
                      lang: e(d),
                      "quick-amounts": [],
                      label: e(i)("Deposit paid now (optional)", "عربون مدفوع دلوقتي (اختياري)"),
                      hint: c.value.amount ? e(i)(`${e(ae)(Math.max(G.value, 0), e(d))} left on delivery`, `باقي ${e(ae)(Math.max(G.value, 0), e(d))} عند الاستلام`) : void 0
                    }, null, 8, ["modelValue", "lang", "label", "hint"])
                  ]),
                  g(ve, {
                    label: e(i)("Order notes", "ملحوظات الطلب"),
                    "html-for": "gui-form-notes",
                    hint: e(i)("Shown to the courier and warehouse.", "بتظهر للمندوب والمخزن.")
                  }, {
                    default: p(() => [
                      ne(a("textarea", {
                        id: "gui-form-notes",
                        "onUpdate:modelValue": D[8] || (D[8] = (q) => c.value.notes = q),
                        class: "gui-input",
                        rows: "2",
                        placeholder: e(i)("e.g. Call before arriving, gift wrap…", "مثال: اتصل قبل الوصول، تغليف هدية…")
                      }, null, 8, qr), [
                        [re, c.value.notes]
                      ])
                    ]),
                    _: 1
                  }, 8, ["label", "hint"])
                ], 2),
                a("div", Rr, [
                  g(lt, {
                    modelValue: c.value.notifyWhatsApp,
                    "onUpdate:modelValue": D[9] || (D[9] = (q) => c.value.notifyWhatsApp = q),
                    label: e(i)("Send WhatsApp confirmation", "ابعت تأكيد واتساب للعميل")
                  }, null, 8, ["modelValue", "label"]),
                  g(lt, {
                    modelValue: c.value.giftWrap,
                    "onUpdate:modelValue": D[10] || (D[10] = (q) => c.value.giftWrap = q),
                    label: e(i)("Gift wrap (+50 EGP)", "تغليف هدية (+٥٠ ج.م)")
                  }, null, 8, ["modelValue", "label"])
                ]),
                a("div", Pr, [
                  a("h3", Br, s(e(i)("Order summary", "ملخص الطلب")), 1),
                  (l(!0), r(P, null, O([
                    [e(i)("Total", "الإجمالي"), c.value.amount != null ? e(ae)(c.value.amount, e(d)) : "—"],
                    [e(i)("Deposit", "العربون"), c.value.deposit != null ? e(ae)(c.value.deposit, e(d)) : e(ae)(0, e(d))],
                    [e(i)("Gift wrap", "تغليف هدية"), c.value.giftWrap ? e(ae)(50, e(d)) : "—"]
                  ], ([q, E]) => (l(), r("div", {
                    key: q,
                    class: "flex justify-between text-sm"
                  }, [
                    a("span", Ir, s(q), 1),
                    a("span", Fr, s(E), 1)
                  ]))), 128)),
                  a("div", Or, [
                    a("span", null, s(e(i)("Due on delivery", "المطلوب عند الاستلام")), 1),
                    a("span", Ur, s(e(ae)(Math.max(G.value, 0), e(d))), 1)
                  ]),
                  a("p", jr, s(e(i)("Shipping is calculated from the city after saving.", "الشحن بيتحسب من المدينة بعد الحفظ.")), 1)
                ])
              ])) : S("", !0),
              a("footer", Gr, [
                t.variant === "steps" && x.value > 0 ? (l(), M(Y, {
                  key: 0,
                  variant: "ghost",
                  onClick: D[11] || (D[11] = (q) => x.value--)
                }, {
                  default: p(() => [
                    z(s(e(i)("Back", "رجوع")), 1)
                  ]),
                  _: 1
                })) : S("", !0),
                g(Y, {
                  variant: "quiet",
                  onClick: D[12] || (D[12] = (q) => u("cancel"))
                }, {
                  default: p(() => [
                    z(s(e(i)("Cancel", "إلغاء")), 1)
                  ]),
                  _: 1
                }),
                f.value.length ? (l(), r("span", Lr, s(e(i)(`${f.value.length} to fix`, `باقي ${f.value.length} يتصلحوا`)), 1)) : S("", !0),
                a("span", Nr, [
                  t.variant === "steps" && x.value < 2 ? (l(), M(Y, {
                    key: 0,
                    onClick: D[13] || (D[13] = (q) => x.value++)
                  }, {
                    default: p(() => [
                      z(s(e(i)("Continue", "كمّل")), 1)
                    ]),
                    _: 1
                  })) : (l(), M(Y, {
                    key: 1,
                    type: "submit",
                    loading: h.value
                  }, {
                    default: p(() => [
                      z(s(h.value ? e(i)("Saving…", "بيتحفظ…") : e(i)("Save order", "احفظ الطلب")), 1)
                    ]),
                    _: 1
                  }, 8, ["loading"]))
                ])
              ])
            ], 32)
          ]),
          _: 1
        })),
        g(ze, {
          toasts: e(w),
          lang: e(d),
          onDismiss: e(V)
        }, null, 8, ["toasts", "lang", "onDismiss"])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Kr = ["disabled", "aria-expanded"], Yr = {
  key: 0,
  class: "gui-tag gui-num flex-none"
}, Hr = ["aria-label"], Jr = ["aria-label"], Xr = { class: "flex flex-col gap-4 md:flex-row" }, Qr = { class: "flex flex-row flex-wrap gap-1.5 md:w-36 md:flex-col md:flex-nowrap" }, Zr = ["onClick"], eu = { class: "min-w-0 flex-1" }, tu = { class: "mb-1 flex items-center justify-between" }, au = ["aria-label"], lu = {
  class: "text-xs font-bold gui-muted",
  "aria-live": "polite"
}, nu = ["aria-label"], su = { class: "mb-2 text-center text-sm font-extrabold" }, iu = ["aria-label"], ou = { key: 0 }, ru = ["disabled", "onClick", "onMouseenter"], uu = {
  key: 0,
  class: "absolute bottom-1 size-1 rounded-full",
  style: { background: "var(--gui-accent)" },
  "aria-hidden": "true"
}, du = {
  class: "mt-4 flex flex-wrap items-center gap-2 border-t pt-3.5",
  style: { "border-color": "var(--gui-line)" }
}, cu = {
  class: "text-[13px] font-bold gui-muted",
  "aria-live": "polite"
}, vu = { class: "ms-auto flex gap-2" }, oe = (t) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`, et = (t, v) => {
  const n = new Date(t);
  return n.setDate(n.getDate() + v), n;
}, ot = [
  { key: "today", en: "Today", ar: "النهارده", range: () => {
    const t = /* @__PURE__ */ new Date();
    return { from: oe(t), to: oe(t) };
  } },
  { key: "yesterday", en: "Yesterday", ar: "امبارح", range: () => {
    const t = et(/* @__PURE__ */ new Date(), -1);
    return { from: oe(t), to: oe(t) };
  } },
  { key: "week", en: "Last 7 days", ar: "آخر ٧ أيام", range: () => ({ from: oe(et(/* @__PURE__ */ new Date(), -6)), to: oe(/* @__PURE__ */ new Date()) }) },
  { key: "month", en: "Last 30 days", ar: "آخر ٣٠ يوم", range: () => ({ from: oe(et(/* @__PURE__ */ new Date(), -29)), to: oe(/* @__PURE__ */ new Date()) }) },
  { key: "this-month", en: "This month", ar: "الشهر دا", range: () => {
    const t = /* @__PURE__ */ new Date();
    return { from: oe(new Date(t.getFullYear(), t.getMonth(), 1)), to: oe(t) };
  } },
  { key: "last-month", en: "Last month", ar: "الشهر اللي فات", range: () => {
    const t = /* @__PURE__ */ new Date();
    return { from: oe(new Date(t.getFullYear(), t.getMonth() - 1, 1)), to: oe(new Date(t.getFullYear(), t.getMonth(), 0)) };
  } }
], Ot = /* @__PURE__ */ W({
  __name: "DateRange",
  props: /* @__PURE__ */ te({
    lang: {},
    locale: {},
    dir: {},
    label: {},
    maxDate: {},
    minDate: {},
    error: {},
    hint: {},
    disabled: { type: Boolean }
  }, {
    modelValue: { default: () => ot[2].range() },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const v = t, n = se(t, "modelValue"), { lang: u, tr: d } = ee(v), i = ot, o = oe, c = I(!1), f = I(null), x = (E) => E ? /* @__PURE__ */ new Date(`${E}T12:00:00`) : null, h = I((() => {
      const E = x(n.value.from) ?? /* @__PURE__ */ new Date();
      return new Date(E.getFullYear(), E.getMonth(), 1);
    })()), C = dt(c, () => c.value = !1), w = B(() => x(n.value.from)), y = B(() => x(n.value.to)), V = B(() => !!w.value && !y.value), G = B(() => V.value && f.value ? x(f.value) : y.value), T = B(() => w.value && y.value ? Math.round((y.value.getTime() - w.value.getTime()) / 864e5) + 1 : 0), A = B(() => w.value ? y.value ? `${Ce(w.value, u.value)} ← ${Ce(y.value, u.value)}` : `${Ce(w.value, u.value)} ← …` : d("Pick a date range", "اختر نطاق تاريخ"));
    function $(E) {
      const _ = oe(E);
      !w.value || w.value && y.value ? n.value = { from: _, to: null } : E < w.value ? n.value = { from: _, to: n.value.from } : (n.value = { from: n.value.from, to: _ }, c.value = !1);
    }
    function k(E) {
      const _ = new Date(h.value.getFullYear(), h.value.getMonth() + E, 1), U = (_.getDay() + 6) % 7;
      return [
        ...Array.from({ length: U }, () => null),
        ...Array.from(
          { length: new Date(_.getFullYear(), _.getMonth() + 1, 0).getDate() },
          (j, X) => new Date(_.getFullYear(), _.getMonth(), X + 1)
        )
      ];
    }
    const m = (E) => new Intl.DateTimeFormat(u.value === "ar" ? "ar-EG" : "en-GB", { month: "long", year: "numeric" }).format(new Date(h.value.getFullYear(), h.value.getMonth() + E, 1)), b = B(() => Array.from({ length: 7 }, (E, _) => new Intl.DateTimeFormat(u.value === "ar" ? "ar-EG" : "en-GB", { weekday: "narrow" }).format(new Date(2026, 11, 14 + _)))), D = (E) => {
      const _ = oe(E);
      return {
        s: _,
        isFrom: !!w.value && _ === oe(w.value),
        isTo: !!G.value && _ === oe(G.value),
        inRange: !!w.value && !!G.value && E > w.value && E < G.value,
        disabledDay: !!(v.maxDate && _ > v.maxDate || v.minDate && _ < v.minDate),
        isToday: _ === oe(/* @__PURE__ */ new Date())
      };
    }, q = (E) => n.value.from === E.from && n.value.to === E.to;
    return (E, _) => (l(), M(Q, {
      lang: e(u),
      dir: t.dir
    }, {
      default: p(() => [
        (l(), M(ce(t.label ? ve : "div"), {
          label: t.label,
          error: t.error,
          hint: t.hint
        }, {
          default: p(() => [
            a("div", {
              ref_key: "wrap",
              ref: C,
              class: "relative"
            }, [
              a("button", {
                type: "button",
                disabled: t.disabled,
                "aria-haspopup": "dialog",
                "aria-expanded": c.value,
                class: "gui-input flex items-center gap-2.5 text-start disabled:opacity-55",
                onClick: _[2] || (_[2] = (U) => c.value = !c.value)
              }, [
                g(e(_t), {
                  size: 17,
                  "aria-hidden": "true",
                  style: { color: "var(--gui-brand)" },
                  class: "flex-none"
                }),
                a("span", {
                  class: le(["min-w-0 flex-1 truncate font-bold", !w.value && "gui-faint"])
                }, s(A.value), 3),
                T.value > 0 ? (l(), r("span", Yr, s(e(N)(T.value, e(u))) + " " + s(e(d)(T.value === 1 ? "day" : "days", "يوم")), 1)) : S("", !0),
                w.value ? (l(), r("span", {
                  key: 1,
                  role: "button",
                  tabindex: "0",
                  "aria-label": e(d)("Clear dates", "امسح التواريخ"),
                  class: "grid size-6 flex-none place-items-center rounded-full gui-muted hover:opacity-70",
                  onClick: _[0] || (_[0] = he((U) => n.value = { from: null, to: null }, ["stop"])),
                  onKeydown: _[1] || (_[1] = xe(he((U) => n.value = { from: null, to: null }, ["stop"]), ["enter"]))
                }, [
                  g(e(me), {
                    size: 14,
                    "aria-hidden": "true"
                  })
                ], 40, Hr)) : S("", !0)
              ], 8, Kr),
              c.value ? (l(), r("div", {
                key: 0,
                role: "dialog",
                "aria-label": e(d)("Choose date range", "اختر نطاق التاريخ"),
                class: "gui-menu gui-scroll",
                style: { top: "calc(100% + .45rem)", "inset-inline-start": "0", width: "min(42rem, 94vw)", padding: "1rem" }
              }, [
                a("div", Xr, [
                  a("div", Qr, [
                    (l(!0), r(P, null, O(e(i), (U) => (l(), r("button", {
                      key: U.key,
                      type: "button",
                      class: "rounded-[.65rem] px-3 py-2 text-start text-[13px] font-bold transition-all",
                      style: F(q(U.range()) ? { background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)" } : { color: "var(--gui-muted)" }),
                      onClick: (j) => {
                        n.value = U.range(), c.value = !1;
                      }
                    }, s(e(d)(U.en, U.ar)), 13, Zr))), 128))
                  ]),
                  a("div", eu, [
                    a("div", tu, [
                      a("button", {
                        type: "button",
                        class: "gui-icon-btn",
                        "aria-label": e(d)("Previous month", "الشهر اللي قبله"),
                        onClick: _[3] || (_[3] = (U) => h.value = new Date(h.value.getFullYear(), h.value.getMonth() - 1, 1))
                      }, [
                        g(e(He), {
                          size: 17,
                          "aria-hidden": "true",
                          class: "rtl:rotate-180"
                        })
                      ], 8, au),
                      a("span", lu, s(V.value ? e(d)("Now pick the end date", "دلوقتي اختر تاريخ النهاية") : e(d)("Pick the start date", "اختر تاريخ البداية")), 1),
                      a("button", {
                        type: "button",
                        class: "gui-icon-btn",
                        "aria-label": e(d)("Next month", "الشهر اللي بعده"),
                        onClick: _[4] || (_[4] = (U) => h.value = new Date(h.value.getFullYear(), h.value.getMonth() + 1, 1))
                      }, [
                        g(e(Je), {
                          size: 17,
                          "aria-hidden": "true",
                          class: "rtl:rotate-180"
                        })
                      ], 8, nu)
                    ]),
                    a("div", {
                      class: "flex flex-col gap-5 sm:flex-row",
                      onMouseleave: _[5] || (_[5] = (U) => f.value = null)
                    }, [
                      (l(), r(P, null, O([0, 1], (U) => a("div", {
                        key: U,
                        class: le(["min-w-60 flex-1", U === 1 && "hidden sm:block"])
                      }, [
                        a("p", su, s(m(U)), 1),
                        a("div", {
                          class: "grid grid-cols-7 gap-0.5 text-center",
                          role: "grid",
                          "aria-label": m(U)
                        }, [
                          (l(!0), r(P, null, O(b.value, (j, X) => (l(), r("span", {
                            key: X,
                            class: "py-1 text-[11px] font-extrabold gui-faint",
                            "aria-hidden": "true"
                          }, s(j), 1))), 128)),
                          (l(!0), r(P, null, O(k(U), (j, X) => (l(), r(P, { key: X }, [
                            j ? (l(), r("button", {
                              key: 1,
                              type: "button",
                              disabled: D(j).disabledDay,
                              class: "gui-num relative grid h-9 place-items-center text-[13px] font-bold transition-all disabled:opacity-30",
                              style: F({
                                background: D(j).isFrom || D(j).isTo ? "var(--gui-brand)" : D(j).inRange ? "var(--gui-brand-soft)" : "transparent",
                                color: D(j).isFrom || D(j).isTo ? "var(--gui-brand-ink)" : "inherit",
                                borderRadius: D(j).isFrom || D(j).isTo ? ".6rem" : D(j).inRange ? "0" : ".6rem"
                              }),
                              onClick: (H) => $(j),
                              onMouseenter: (H) => f.value = e(o)(j)
                            }, [
                              z(s(e(N)(j.getDate(), e(u))) + " ", 1),
                              D(j).isToday ? (l(), r("span", uu)) : S("", !0)
                            ], 44, ru)) : (l(), r("span", ou))
                          ], 64))), 128))
                        ], 8, iu)
                      ], 2)), 64))
                    ], 32),
                    a("div", du, [
                      a("span", cu, s(T.value > 0 ? `${A.value} · ${e(N)(T.value, e(u))} ${e(d)(T.value === 1 ? "day" : "days", "يوم")}` : e(d)("No range selected", "مفيش نطاق محدّد")), 1),
                      a("span", vu, [
                        g(Y, {
                          size: "sm",
                          variant: "ghost",
                          onClick: _[6] || (_[6] = (U) => n.value = { from: null, to: null })
                        }, {
                          default: p(() => [
                            z(s(e(d)("Clear", "مسح")), 1)
                          ]),
                          _: 1
                        }),
                        g(Y, {
                          size: "sm",
                          disabled: !w.value || !y.value,
                          onClick: _[7] || (_[7] = (U) => c.value = !1)
                        }, {
                          default: p(() => [
                            z(s(e(d)("Apply", "تطبيق")), 1)
                          ]),
                          _: 1
                        }, 8, ["disabled"])
                      ])
                    ])
                  ])
                ])
              ], 8, Jr)) : S("", !0)
            ], 512)
          ]),
          _: 1
        }, 8, ["label", "error", "hint"]))
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), gu = { class: "grid gap-3" }, mu = {
  class: "text-[13px] gui-muted",
  "aria-live": "polite"
}, xg = /* @__PURE__ */ W({
  __name: "DateRangeSummary",
  props: {
    lang: {},
    locale: {},
    dir: {}
  },
  setup(t) {
    const v = t, { lang: n, tr: u } = ee(v), d = I(ot[2].range()), i = B(() => d.value.from && d.value.to ? Math.round((new Date(d.value.to).getTime() - new Date(d.value.from).getTime()) / 864e5) + 1 : 0);
    return (o, c) => (l(), M(Q, {
      lang: e(n),
      dir: t.dir
    }, {
      default: p(() => [
        a("div", gu, [
          g(Ot, {
            modelValue: d.value,
            "onUpdate:modelValue": c[0] || (c[0] = (f) => d.value = f),
            lang: e(n),
            label: e(u)("Report period", "فترة التقرير"),
            "max-date": (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)
          }, null, 8, ["modelValue", "lang", "label", "max-date"]),
          a("p", mu, s(i.value > 0 ? e(u)(
            `Comparing ${i.value} days against the previous ${i.value}.`,
            `بنقارن ${e(N)(i.value, e(n))} يوم بالـ${e(N)(i.value, e(n))} اللي قبلهم.`
          ) : e(u)("Pick both dates to compare periods.", "اختر التاريخين عشان تقارن الفترات.")), 1)
        ])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), fu = { class: "grid gap-4" }, hu = { class: "grid gap-3 sm:grid-cols-2" }, pu = ["id", "type", "dir"], bu = { class: "flex flex-wrap gap-2" }, kg = /* @__PURE__ */ W({
  __name: "ErrorSummaryDemo",
  props: {
    lang: {},
    locale: {},
    dir: {}
  },
  setup(t) {
    const v = t, { lang: n, tr: u } = ee(v), d = I(it), i = [
      { id: "gui-demo-name", en: "Customer name", ar: "اسم العميل", type: "text", dir: void 0 },
      { id: "gui-demo-phone", en: "Mobile", ar: "رقم الموبايل", type: "tel", dir: "ltr" },
      { id: "gui-demo-amount", en: "Amount (EGP)", ar: "المبلغ (ج.م)", type: "text", dir: "ltr" },
      { id: "gui-demo-date", en: "Delivery date", ar: "تاريخ التوصيل", type: "date", dir: void 0 }
    ];
    return (o, c) => (l(), M(Q, {
      lang: e(n),
      dir: t.dir
    }, {
      default: p(() => [
        a("div", fu, [
          d.value.length ? (l(), M(Ye, {
            key: 0,
            lang: e(n),
            errors: d.value
          }, null, 8, ["lang", "errors"])) : (l(), M(Ye, {
            key: 1,
            lang: e(n),
            variant: "success",
            errors: [{ fieldId: "", label: e(u)("Form", "النموذج"), message: e(u)("Every field passes validation.", "كل الحقول عدّت التحقق.") }]
          }, null, 8, ["lang", "errors"])),
          a("div", hu, [
            (l(), r(P, null, O(i, (f) => g(ve, {
              key: f.id,
              label: e(u)(f.en, f.ar),
              "html-for": f.id
            }, {
              default: p(() => [
                a("input", {
                  id: f.id,
                  type: f.type,
                  dir: f.dir,
                  class: "gui-input"
                }, null, 8, pu)
              ]),
              _: 2
            }, 1032, ["label", "html-for"])), 64))
          ]),
          a("div", bu, [
            g(Y, {
              variant: "ghost",
              onClick: c[0] || (c[0] = (f) => d.value = d.value.length ? [] : e(it))
            }, {
              default: p(() => [
                z(s(d.value.length ? e(u)("Fix all (demo)", "صلّح الكل (تجربة)") : e(u)("Bring errors back", "رجّع الأخطاء")), 1)
              ]),
              _: 1
            }),
            g(Y, {
              class: "ms-auto",
              disabled: d.value.length > 0
            }, {
              default: p(() => [
                z(s(d.value.length ? e(u)(`Fix ${d.value.length} first`, `صلّح ${e(N)(d.value.length, e(n))} الأول`) : e(u)("Save order", "احفظ الطلب")), 1)
              ]),
              _: 1
            }, 8, ["disabled"])
          ])
        ])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), yu = { class: "flex flex-wrap items-center gap-3" }, xu = { class: "flex-1" }, ku = { class: "font-extrabold" }, $u = { class: "text-[13px] gui-muted" }, wu = {
  key: 0,
  class: "gui-pop mt-4 grid gap-3 border-t pt-4",
  style: { "border-color": "var(--gui-line)" }
}, Cu = { class: "font-extrabold" }, _u = { class: "text-sm gui-muted" }, Su = {
  class: "grid gap-1 text-sm",
  style: { "list-style": "none", margin: "0", padding: "0" }
}, zu = ["placeholder", "aria-label"], Du = ["placeholder"], Mu = { class: "flex flex-wrap justify-end gap-2" }, Au = { class: "grid gap-3" }, Eu = {
  class: "grid gap-1 text-sm",
  style: { "list-style": "none", margin: "0", padding: "0" }
}, Vu = ["placeholder", "aria-label"], Tu = ["placeholder"], qu = /* @__PURE__ */ W({
  __name: "ConfirmAction",
  props: /* @__PURE__ */ te({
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
  emits: /* @__PURE__ */ te(["confirm", "cancel"], ["update:open"]),
  setup(t, { emit: v }) {
    const n = t, u = se(t, "open"), d = v, { lang: i, tr: o } = ee(n), c = I(""), f = I(""), x = I(!1), h = I(!1), { toasts: C, push: w, dismiss: y } = Se(), V = B(() => n.title ?? o("Delete this order?", "تحذف الطلب دا؟")), G = B(() => n.description ?? o(
      "Order ORD-1042 and everything attached to it will be removed.",
      "طلب ORD-1042 وكل اللي مرتبط بيه هيتشال."
    )), T = B(() => n.confirmLabel ?? o("Yes, delete it", "أيوه، احذفه")), A = B(() => n.cancelLabel ?? o("Keep it", "خلّيه")), $ = B(() => n.consequences ?? [
      o("The invoice and payment history go with it", "الفاتورة وسجل المدفوعات هيتشالوا معاه"),
      o("Stock quantities will not be restored automatically", "كميات المخزون مش هترجع تلقائيًا"),
      o("This cannot be undone", "الإجراء دا مفيهوش تراجع")
    ]), k = B(() => n.tone === "danger" ? "var(--gui-danger)" : n.tone === "warning" ? "var(--gui-warning)" : "var(--gui-brand)"), m = B(() => (!n.typeToConfirm || c.value === n.typeToConfirm) && (!n.requireReason || f.value.trim().length > 0) && !x.value);
    async function b() {
      var q;
      if (m.value) {
        x.value = !0;
        try {
          await ((q = n.onConfirm) == null ? void 0 : q.call(n, f.value.trim() || void 0)), d("confirm", f.value.trim() || void 0), h.value = !0, w({ title: o("Done — action completed", "تم — الإجراء اتنفذ"), tone: n.tone === "danger" ? "danger" : "success" }), setTimeout(() => {
            u.value = !1, h.value = !1, c.value = "", f.value = "";
          }, 700);
        } finally {
          x.value = !1;
        }
      }
    }
    function D() {
      u.value = !1, d("cancel");
    }
    return (q, E) => (l(), M(Q, {
      lang: e(i),
      dir: t.dir
    }, {
      default: p(() => [
        a("span", {
          onClick: E[0] || (E[0] = (_) => u.value = !0)
        }, [
          ie(q.$slots, "trigger", {}, () => [
            g(Y, { variant: "danger-soft" }, {
              default: p(() => [
                g(e(We), {
                  size: 16,
                  "aria-hidden": "true"
                }),
                z(s(e(o)("Delete order", "حذف الطلب")), 1)
              ]),
              _: 1
            })
          ])
        ]),
        t.variant === "inline" ? (l(), M($e, {
          key: 0,
          class: "mt-3 p-4",
          style: F({ borderColor: `color-mix(in srgb, ${k.value} 35%, transparent)` })
        }, {
          default: p(() => [
            a("div", yu, [
              a("span", {
                class: "grid size-10 place-items-center rounded-full",
                style: F({ background: `color-mix(in srgb, ${k.value} 12%, transparent)`, color: k.value })
              }, [
                g(e(je), {
                  size: 19,
                  "aria-hidden": "true"
                })
              ], 4),
              a("div", xu, [
                a("h3", ku, s(e(o)("Danger zone", "منطقة الخطر")), 1),
                a("p", $u, s(e(o)("Irreversible actions for this record.", "إجراءات لا يمكن التراجع عنها للسجل دا.")), 1)
              ])
            ]),
            u.value ? (l(), r("div", wu, [
              a("div", null, [
                a("h4", Cu, s(V.value), 1),
                a("p", _u, s(G.value), 1)
              ]),
              a("ul", Su, [
                (l(!0), r(P, null, O($.value, (_) => (l(), r("li", {
                  key: _,
                  class: "flex gap-2"
                }, [
                  a("span", {
                    "aria-hidden": "true",
                    style: F({ color: k.value })
                  }, "•", 4),
                  z(s(_), 1)
                ]))), 128))
              ]),
              t.typeToConfirm ? (l(), M(ve, {
                key: 0,
                label: `${e(o)("Type", "اكتب")} ${t.typeToConfirm} ${e(o)("to confirm", "للتأكيد")}`
              }, {
                default: p(() => [
                  ne(a("input", {
                    "onUpdate:modelValue": E[1] || (E[1] = (_) => c.value = _),
                    class: "gui-input",
                    dir: "ltr",
                    placeholder: t.typeToConfirm,
                    "aria-label": e(o)("Type to confirm", "اكتب للتأكيد")
                  }, null, 8, zu), [
                    [re, c.value]
                  ])
                ]),
                _: 1
              }, 8, ["label"])) : S("", !0),
              t.requireReason ? (l(), M(ve, {
                key: 1,
                label: e(o)("Reason (kept in the audit log)", "السبب (هيتسجل في سجل المراجعة)")
              }, {
                default: p(() => [
                  ne(a("input", {
                    "onUpdate:modelValue": E[2] || (E[2] = (_) => f.value = _),
                    class: "gui-input",
                    placeholder: e(o)("e.g. Duplicate of ORD-1041", "مثال: تكرار لطلب ORD-1041")
                  }, null, 8, Du), [
                    [re, f.value]
                  ])
                ]),
                _: 1
              }, 8, ["label"])) : S("", !0),
              a("div", Mu, [
                g(Y, {
                  variant: "ghost",
                  onClick: D
                }, {
                  default: p(() => [
                    z(s(A.value), 1)
                  ]),
                  _: 1
                }),
                g(Y, {
                  variant: t.tone === "danger" ? "danger" : "primary",
                  disabled: !m.value,
                  loading: x.value,
                  onClick: b
                }, {
                  default: p(() => [
                    z(s(h.value ? e(o)("Done ✓", "تم ✓") : T.value), 1)
                  ]),
                  _: 1
                }, 8, ["variant", "disabled", "loading"])
              ])
            ])) : S("", !0)
          ]),
          _: 1
        }, 8, ["style"])) : (l(), M(nt, {
          key: 1,
          open: u.value,
          lang: e(i),
          title: V.value,
          description: G.value,
          onClose: D
        }, {
          footer: p(() => [
            g(Y, {
              variant: "ghost",
              onClick: D
            }, {
              default: p(() => [
                z(s(A.value), 1)
              ]),
              _: 1
            }),
            g(Y, {
              variant: t.tone === "danger" ? "danger" : "primary",
              disabled: !m.value,
              loading: x.value,
              onClick: b
            }, {
              default: p(() => [
                z(s(h.value ? e(o)("Done ✓", "تم ✓") : T.value), 1)
              ]),
              _: 1
            }, 8, ["variant", "disabled", "loading"])
          ]),
          default: p(() => [
            a("div", Au, [
              a("span", {
                class: "grid size-12 place-items-center rounded-full",
                style: F({ background: `color-mix(in srgb, ${k.value} 12%, transparent)`, color: k.value })
              }, [
                g(e(je), {
                  size: 22,
                  "aria-hidden": "true"
                })
              ], 4),
              a("ul", Eu, [
                (l(!0), r(P, null, O($.value, (_) => (l(), r("li", {
                  key: _,
                  class: "flex gap-2"
                }, [
                  a("span", {
                    "aria-hidden": "true",
                    style: F({ color: k.value })
                  }, "•", 4),
                  z(s(_), 1)
                ]))), 128))
              ]),
              t.typeToConfirm ? (l(), M(ve, {
                key: 0,
                label: `${e(o)("Type", "اكتب")} ${t.typeToConfirm} ${e(o)("to confirm", "للتأكيد")}`
              }, {
                default: p(() => [
                  ne(a("input", {
                    "onUpdate:modelValue": E[3] || (E[3] = (_) => c.value = _),
                    class: "gui-input",
                    dir: "ltr",
                    placeholder: t.typeToConfirm,
                    "aria-label": e(o)("Type to confirm", "اكتب للتأكيد")
                  }, null, 8, Vu), [
                    [re, c.value]
                  ])
                ]),
                _: 1
              }, 8, ["label"])) : S("", !0),
              t.requireReason ? (l(), M(ve, {
                key: 1,
                label: e(o)("Reason (kept in the audit log)", "السبب (هيتسجل في سجل المراجعة)")
              }, {
                default: p(() => [
                  ne(a("input", {
                    "onUpdate:modelValue": E[4] || (E[4] = (_) => f.value = _),
                    class: "gui-input",
                    placeholder: e(o)("e.g. Duplicate of ORD-1041", "مثال: تكرار لطلب ORD-1041")
                  }, null, 8, Tu), [
                    [re, f.value]
                  ])
                ]),
                _: 1
              }, 8, ["label"])) : S("", !0)
            ])
          ]),
          _: 1
        }, 8, ["open", "lang", "title", "description"])),
        g(ze, {
          toasts: e(C),
          lang: e(i),
          onDismiss: e(y)
        }, null, 8, ["toasts", "lang", "onDismiss"])
      ]),
      _: 3
    }, 8, ["lang", "dir"]));
  }
}), Ru = { class: "flex flex-wrap items-start gap-3" }, Pu = { class: "min-w-0 flex-1" }, Bu = { class: "flex flex-wrap items-center gap-2" }, Iu = { class: "font-extrabold" }, Fu = { class: "text-[13px] gui-muted" }, Ou = {
  dir: "ltr",
  class: "gui-num"
}, Uu = {
  key: 0,
  class: "mt-3 text-sm leading-relaxed gui-muted"
}, ju = {
  key: 1,
  class: "gui-inset mt-4 grid gap-2 p-3.5"
}, Gu = { class: "text-[11px] font-bold gui-faint" }, Lu = { class: "min-w-28 font-bold" }, Nu = {
  class: "gui-num gui-muted",
  style: { "text-decoration": "line-through" }
}, Wu = {
  class: "gui-num",
  style: { color: "var(--gui-brand-strong)" }
}, Ku = {
  key: 0,
  class: "gui-num text-sm font-extrabold"
}, Yu = {
  key: 2,
  class: "mt-3 flex flex-wrap gap-2"
}, Hu = ["onClick"], Ju = { class: "gui-count" }, Xu = {
  key: 3,
  class: "mt-4 flex flex-wrap items-center gap-3 border-t pt-4",
  style: { "border-color": "var(--gui-line)" },
  "aria-live": "polite"
}, Qu = { class: "flex-1 text-sm gui-muted" }, Zu = {
  key: 4,
  class: "gui-pop mt-4 grid gap-3 border-t pt-4",
  style: { "border-color": "var(--gui-line)" }
}, ed = ["placeholder", "aria-label"], td = { class: "flex flex-wrap justify-end gap-2" }, ad = {
  key: 5,
  class: "mt-4 flex flex-wrap gap-2 border-t pt-4",
  style: { "border-color": "var(--gui-line)" }
}, ld = {
  id: "APR-221",
  requester: "سارة محمود",
  role: "مسؤولة مبيعات",
  title: { en: "10% discount on order ORD-1042", ar: "خصم ١٠٪ على طلب ORD-1042" },
  reason: "العميل أحمد الشاذلي عمل ٥ طلبات الشهر دا وإجمالي مشترياته عدّى ٢٠ ألف. الخصم هيخليه يكمل الطلب بدل ما يلغيه.",
  amount: 485,
  changes: [
    { field: "إجمالي الطلب", from: "٤٬٨٥٠ ج.م", to: "٤٬٣٦٥ ج.م" },
    { field: "هامش الربح", from: "٣٢٪", to: "٢٤٪" }
  ],
  attachments: [
    { name: "سجل-مشتريات-العميل.pdf", size: "٢٤٠ ك.ب" },
    { name: "عرض-المنافس.png", size: "٨١٠ ك.ب" }
  ],
  requestedAt: new Date(Date.now() - 3.2 * 36e5).toISOString(),
  slaHoursLeft: 4.8,
  priority: "high"
}, nd = /* @__PURE__ */ W({
  __name: "ApprovalCard",
  props: /* @__PURE__ */ te({
    lang: {},
    locale: {},
    dir: {},
    request: { default: () => ld },
    compact: { type: Boolean },
    onDecide: {}
  }, {
    decision: { default: null },
    decisionModifiers: {}
  }),
  emits: /* @__PURE__ */ te(["decide"], ["update:decision"]),
  setup(t, { emit: v }) {
    const n = t, u = se(t, "decision"), d = v, { lang: i, tr: o } = ee(n), c = I(null), f = I(""), x = I(!1), h = I(n.request.slaHoursLeft), { toasts: C, push: w, dismiss: y } = Se();
    let V;
    de(u, (m) => {
      clearInterval(V), m || (V = setInterval(() => h.value -= 1 / 360, 1e4));
    }, { immediate: !0 }), Ie(() => clearInterval(V));
    const G = B(() => typeof n.request.title == "string" ? n.request.title : o(n.request.title.en, n.request.title.ar)), T = B(() => h.value < 0 ? o(
      `SLA breached by ${Math.abs(h.value).toFixed(1)}h`,
      `عدّى وقت الرد بـ${N(Math.round(Math.abs(h.value) * 10) / 10, i.value)} ساعة`
    ) : o(
      `${h.value.toFixed(1)}h left to respond`,
      `باقي ${N(Math.round(h.value * 10) / 10, i.value)} ساعة للرد`
    )), A = B(() => h.value < 0 ? "var(--gui-danger)" : h.value < 6 ? "var(--gui-warning)" : "var(--gui-muted)"), $ = B(() => c.value !== "rejected" || f.value.trim().length > 0);
    async function k(m) {
      var b;
      x.value = !0;
      try {
        await ((b = n.onDecide) == null ? void 0 : b.call(n, m, f.value.trim() || void 0)), u.value = m, d("decide", m, f.value.trim() || void 0), c.value = null, w({
          title: m === "approved" ? o("Request approved", "اتّوافق على الطلب") : m === "rejected" ? o("Request rejected", "اترفض الطلب") : o("Changes requested", "اتطلبت تعديلات"),
          hint: o(`${n.request.requester} was notified.`, `وصل إشعار لـ${n.request.requester}.`),
          tone: m === "rejected" ? "danger" : "success",
          action: { label: o("Undo", "تراجع"), onClick: () => u.value = null }
        });
      } finally {
        x.value = !1;
      }
    }
    return (m, b) => (l(), M(Q, {
      lang: e(i),
      dir: t.dir
    }, {
      default: p(() => [
        g($e, {
          class: le(t.compact ? "p-4" : "p-5")
        }, {
          default: p(() => {
            var D, q;
            return [
              a("div", Ru, [
                g(be, {
                  name: t.request.requester,
                  size: 44
                }, null, 8, ["name"]),
                a("div", Pu, [
                  a("div", Bu, [
                    a("h3", Iu, s(G.value), 1),
                    t.request.priority && t.request.priority !== "normal" ? (l(), r("span", {
                      key: 0,
                      class: "gui-tag",
                      style: F(t.request.priority === "urgent" ? { background: "var(--gui-danger-soft)", color: "var(--gui-danger)", borderColor: "transparent" } : { background: "var(--gui-warning-soft)", color: "var(--gui-warning)", borderColor: "transparent" })
                    }, s(t.request.priority === "urgent" ? e(o)("Urgent", "عاجل") : e(o)("High priority", "أولوية عالية")), 5)) : S("", !0)
                  ]),
                  a("p", Fu, [
                    z(s(t.request.requester) + " · " + s(t.request.role) + " · ", 1),
                    a("span", Ou, s(t.request.id), 1),
                    z(" · " + s(e(Tt)(t.request.requestedAt, e(i))), 1)
                  ])
                ]),
                a("span", {
                  class: "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold",
                  style: F({ background: `color-mix(in srgb, ${A.value} 12%, transparent)`, color: A.value }),
                  "aria-live": "polite"
                }, [
                  g(e(wt), {
                    size: 13,
                    "aria-hidden": "true"
                  }),
                  z(s(T.value), 1)
                ], 4)
              ]),
              t.request.reason && !t.compact ? (l(), r("p", Uu, s(t.request.reason), 1)) : S("", !0),
              (D = t.request.changes) != null && D.length ? (l(), r("div", ju, [
                a("span", Gu, s(e(o)("Impact", "التأثير")), 1),
                (l(!0), r(P, null, O(t.request.changes, (E) => (l(), r("div", {
                  key: E.field,
                  class: "flex flex-wrap items-center gap-2 text-sm"
                }, [
                  a("span", Lu, s(E.field), 1),
                  a("span", Nu, s(E.from), 1),
                  g(e(ka), {
                    size: 14,
                    "aria-hidden": "true",
                    class: "gui-faint ltr:rotate-180"
                  }),
                  a("strong", Wu, s(E.to), 1)
                ]))), 128)),
                t.request.amount ? (l(), r("p", Ku, s(e(ae)(t.request.amount, e(i))), 1)) : S("", !0)
              ])) : S("", !0),
              (q = t.request.attachments) != null && q.length && !t.compact ? (l(), r("div", Yu, [
                (l(!0), r(P, null, O(t.request.attachments, (E) => (l(), r("button", {
                  key: E.name,
                  type: "button",
                  class: "gui-chip",
                  onClick: (_) => e(w)({ title: e(o)(`Opening ${E.name}…`, `بيفتح ${E.name}…`), tone: "info" })
                }, [
                  g(e($a), {
                    size: 13,
                    "aria-hidden": "true"
                  }),
                  z(s(E.name) + " ", 1),
                  a("span", Ju, s(E.size), 1)
                ], 8, Hu))), 128))
              ])) : S("", !0),
              u.value ? (l(), r("div", Xu, [
                g(ke, {
                  lang: e(i),
                  status: u.value === "approved" ? "approved" : u.value === "rejected" ? "rejected" : "in-review",
                  label: u.value === "changes-requested" ? e(o)("Changes requested", "مطلوب تعديلات") : void 0
                }, null, 8, ["lang", "status", "label"]),
                a("p", Qu, s(f.value || e(o)("Decision recorded in the audit log.", "القرار اتسجل في سجل المراجعة.")), 1),
                g(Y, {
                  size: "sm",
                  variant: "ghost",
                  onClick: b[0] || (b[0] = (E) => {
                    u.value = null, f.value = "";
                  })
                }, {
                  default: p(() => [
                    g(e(qe), {
                      size: 14,
                      "aria-hidden": "true"
                    }),
                    z(s(e(o)("Reopen", "افتح تاني")), 1)
                  ]),
                  _: 1
                })
              ])) : c.value ? (l(), r("div", Zu, [
                ne(a("textarea", {
                  "onUpdate:modelValue": b[1] || (b[1] = (E) => f.value = E),
                  class: "gui-input",
                  rows: "3",
                  placeholder: c.value === "rejected" ? e(o)("Why are you rejecting? (required)", "ليه بترفض؟ (مطلوب)") : c.value === "changes-requested" ? e(o)("What should change?", "إيه اللي محتاج يتغير؟") : e(o)("Optional note for the requester…", "ملحوظة اختيارية لصاحب الطلب…"),
                  "aria-label": e(o)("Decision comment", "تعليق القرار")
                }, null, 8, ed), [
                  [re, f.value]
                ]),
                a("div", td, [
                  g(Y, {
                    variant: "ghost",
                    onClick: b[2] || (b[2] = (E) => c.value = null)
                  }, {
                    default: p(() => [
                      z(s(e(o)("Back", "رجوع")), 1)
                    ]),
                    _: 1
                  }),
                  g(Y, {
                    variant: c.value === "rejected" ? "danger" : "primary",
                    disabled: !$.value,
                    loading: x.value,
                    onClick: b[3] || (b[3] = (E) => k(c.value))
                  }, {
                    default: p(() => [
                      c.value === "approved" ? (l(), M(e(Te), {
                        key: 0,
                        size: 16,
                        "aria-hidden": "true"
                      })) : c.value === "rejected" ? (l(), M(e(me), {
                        key: 1,
                        size: 16,
                        "aria-hidden": "true"
                      })) : (l(), M(e(Vt), {
                        key: 2,
                        size: 16,
                        "aria-hidden": "true"
                      })),
                      z(" " + s(c.value === "approved" ? e(o)("Confirm approval", "تأكيد الموافقة") : c.value === "rejected" ? e(o)("Confirm rejection", "تأكيد الرفض") : e(o)("Send back", "ابعت للمراجعة")), 1)
                    ]),
                    _: 1
                  }, 8, ["variant", "disabled", "loading"])
                ])
              ])) : (l(), r("div", ad, [
                g(Y, {
                  onClick: b[4] || (b[4] = (E) => c.value = "approved")
                }, {
                  default: p(() => [
                    g(e(Dt), {
                      size: 17,
                      "aria-hidden": "true"
                    }),
                    z(s(e(o)("Approve", "موافقة")), 1)
                  ]),
                  _: 1
                }),
                g(Y, {
                  variant: "soft",
                  onClick: b[5] || (b[5] = (E) => c.value = "changes-requested")
                }, {
                  default: p(() => [
                    z(s(e(o)("Request changes", "طلب تعديلات")), 1)
                  ]),
                  _: 1
                }),
                g(Y, {
                  variant: "danger-soft",
                  class: "ms-auto",
                  onClick: b[6] || (b[6] = (E) => c.value = "rejected")
                }, {
                  default: p(() => [
                    g(e(me), {
                      size: 16,
                      "aria-hidden": "true"
                    }),
                    z(s(e(o)("Reject", "رفض")), 1)
                  ]),
                  _: 1
                })
              ]))
            ];
          }),
          _: 1
        }, 8, ["class"]),
        g(ze, {
          toasts: e(C),
          lang: e(i),
          onDismiss: e(y)
        }, null, 8, ["toasts", "lang", "onDismiss"])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), sd = { class: "grid gap-5" }, id = { class: "gui-eyebrow" }, od = {
  class: "flex flex-wrap items-center gap-3 border-t pt-4",
  style: { "border-color": "var(--gui-line)" }
}, rd = { class: "text-sm font-bold gui-muted" }, $g = /* @__PURE__ */ W({
  __name: "StatusBadgeShowcase",
  props: {
    lang: {},
    locale: {},
    dir: {}
  },
  setup(t) {
    const v = t, { lang: n, tr: u } = ee(v), d = [
      ["paid", "pending", "overdue", "shipped"],
      ["approved", "in-review", "rejected", "draft"],
      ["active", "partial", "failed", "new"]
    ], i = ["soft", "solid", "dot"];
    return (o, c) => (l(), M(Q, {
      lang: e(n),
      dir: t.dir
    }, {
      default: p(() => [
        a("div", sd, [
          (l(), r(P, null, O(i, (f) => a("div", {
            key: f,
            class: "grid gap-2.5"
          }, [
            a("p", id, s(f === "soft" ? e(u)("Soft pill", "خفيف") : f === "solid" ? e(u)("Solid pill", "مملوء") : e(u)("Dot", "نقطة")), 1),
            (l(), r(P, null, O(d, (x, h) => a("div", {
              key: h,
              class: "flex flex-wrap items-center gap-2"
            }, [
              (l(!0), r(P, null, O(x, (C) => (l(), M(ke, {
                key: C,
                status: C,
                lang: e(n),
                variant: f,
                pulse: C === "pending" || C === "partial",
                icon: f === "soft" && h === 0
              }, null, 8, ["status", "lang", "variant", "pulse", "icon"]))), 128))
            ])), 64))
          ])), 64)),
          a("div", od, [
            a("span", rd, s(e(u)("Click to change:", "اضغط للتغيير:")), 1),
            g(Ke, {
              lang: e(n),
              "model-value": "in-review"
            }, null, 8, ["lang"]),
            g(Ke, {
              lang: e(n),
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
}), ud = { class: "gui-eyebrow px-3 pb-1 pt-2" }, dd = { class: "font-extrabold" }, cd = { class: "text-[13px] gui-muted" }, vd = { class: "grid gap-2" }, gd = { class: "gui-eyebrow" }, md = { class: "grid gap-2" }, fd = { class: "gui-eyebrow" }, hd = ["aria-label"], pd = ["aria-checked", "onClick"], bd = { class: "text-[11px] font-semibold opacity-75" }, yd = { class: "grid gap-2" }, xd = { class: "flex items-center gap-2" }, kd = { class: "gui-eyebrow flex-1" }, $d = { class: "flex flex-wrap gap-1.5" }, wd = ["data-active", "aria-pressed", "onClick"], Cd = {
  key: 0,
  class: "grid gap-1.5",
  "aria-live": "polite"
}, _d = { class: "text-[13px] font-bold gui-muted" }, Sd = { class: "flex flex-wrap items-center gap-3" }, zd = {
  key: 0,
  class: "text-xs gui-muted",
  dir: "ltr"
}, Dd = /* @__PURE__ */ W({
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
    const n = t, u = v, { lang: d, tr: i } = ee(n), o = [
      { key: "id", en: "Order no.", ar: "رقم الطلب" },
      { key: "customer", en: "Customer", ar: "العميل" },
      { key: "phone", en: "Mobile", ar: "الموبايل" },
      { key: "city", en: "City", ar: "المدينة" },
      { key: "items", en: "Items", ar: "المنتجات" },
      { key: "total", en: "Total (EGP)", ar: "الإجمالي (ج.م)" },
      { key: "status", en: "Status", ar: "الحالة" },
      { key: "date", en: "Date", ar: "التاريخ" }
    ], c = B(() => n.rows ?? ct), f = I("csv"), x = I("filtered"), h = I(new Set(o.map((b) => b.key))), C = I(null), w = I(null), y = I(!0), { toasts: V, push: G, dismiss: T } = Se(), A = B(() => [
      { key: "csv", icon: wa, en: "CSV", ar: "CSV", hintEn: "Opens in Excel & Sheets", hintAr: "بيفتح في Excel وSheets" },
      { key: "xlsx", icon: Ca, en: "Excel", ar: "Excel", hintEn: "Formatted spreadsheet", hintAr: "جدول منسّق" },
      { key: "json", icon: _a, en: "JSON", ar: "JSON", hintEn: "For developers / APIs", hintAr: "للمطورين والـAPIs" },
      { key: "pdf", icon: At, en: "Print / PDF", ar: "طباعة / PDF", hintEn: "Paper-ready report", hintAr: "تقرير جاهز للطباعة" }
    ]);
    function $() {
      return (x.value === "selected" ? c.value.slice(0, n.counts.selected) : x.value === "filtered" ? c.value.slice(0, Math.min(n.counts.filtered, c.value.length)) : c.value).map((D) => Object.fromEntries(
        o.filter((q) => h.value.has(q.key)).map((q) => [i(q.en, q.ar), D[q.key]])
      ));
    }
    function k(b) {
      C.value = 0;
      const D = Date.now(), q = () => {
        const E = Math.min(100, (Date.now() - D) / 800 * 100);
        if (C.value = E, E < 100) {
          requestAnimationFrame(q);
          return;
        }
        const _ = $(), U = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
        b === "csv" ? Le(`${n.filename}-${U}.csv`, tt(_), "text/csv;charset=utf-8") : b === "xlsx" ? Le(`${n.filename}-${U}.xls`, tt(_).replace(/,/g, "	"), "application/vnd.ms-excel") : b === "json" ? Le(`${n.filename}-${U}.json`, JSON.stringify(_, null, 2), "application/json") : window.print(), C.value = null, w.value = `${n.filename}-${U}.${b === "pdf" ? "pdf" : b}`, u("export", b, x.value, [...h.value]), G({
          title: i(`Exported ${_.length} rows`, `اتصدّر ${N(_.length, d.value)} صف`),
          hint: b === "pdf" ? i("Print dialog opened.", "اتفتح حوار الطباعة.") : i("Check your downloads folder.", "شوف مجلد التنزيلات.")
        });
      };
      requestAnimationFrame(q);
    }
    function m(b) {
      const D = new Set(h.value);
      D.has(b) ? D.delete(b) : D.add(b), h.value = D;
    }
    return (b, D) => (l(), M(Q, {
      lang: e(d),
      dir: t.dir
    }, {
      default: p(() => [
        t.variant === "menu" ? (l(), M(Ve, {
          key: 0,
          label: e(i)("Export", "تصدير")
        }, {
          trigger: p(() => [
            g(Y, {
              variant: "ghost",
              loading: C.value !== null
            }, {
              default: p(() => [
                g(e(Ne), {
                  size: 16,
                  "aria-hidden": "true"
                }),
                z(s(e(i)("Export", "تصدير")), 1)
              ]),
              _: 1
            }, 8, ["loading"])
          ]),
          default: p(({ close: q }) => [
            a("p", ud, s(e(i)(`Export ${t.counts.filtered} filtered rows as`, `صدّر ${e(N)(t.counts.filtered, e(d))} صف مفلتر كـ`)), 1),
            (l(!0), r(P, null, O(A.value, (E) => (l(), M(ge, {
              key: E.key,
              hint: e(i)(E.hintEn, E.hintAr),
              onClick: (_) => {
                q(), k(E.key);
              }
            }, {
              icon: p(() => [
                (l(), M(ce(E.icon), {
                  size: 17,
                  "aria-hidden": "true"
                }))
              ]),
              default: p(() => [
                z(" " + s(e(i)(E.en, E.ar)), 1)
              ]),
              _: 2
            }, 1032, ["hint", "onClick"]))), 128)),
            D[4] || (D[4] = a("hr", {
              class: "gui-divider",
              style: { margin: ".35rem .4rem" }
            }, null, -1)),
            g(ge, {
              onClick: (E) => {
                q(), x.value = "all", k("csv");
              }
            }, {
              icon: p(() => [
                g(e(Vt), {
                  size: 16,
                  "aria-hidden": "true"
                })
              ]),
              default: p(() => [
                z(" " + s(e(i)(`All ${t.counts.all} rows (CSV)`, `كل الـ${e(N)(t.counts.all, e(d))} صف (CSV)`)), 1)
              ]),
              _: 1
            }, 8, ["onClick"])
          ]),
          _: 1
        }, 8, ["label"])) : (l(), M($e, {
          key: 1,
          class: "grid gap-4 p-5"
        }, {
          default: p(() => [
            a("div", null, [
              a("h3", dd, s(e(i)("Export orders", "تصدير الطلبات")), 1),
              a("p", cd, s(e(i)("Arabic headers, UTF-8 — Excel won't mangle the text.", "عناوين عربي بـUTF-8 — Excel مش هيبوّظ النص.")), 1)
            ]),
            a("div", vd, [
              a("p", gd, s(e(i)("Scope", "النطاق")), 1),
              g(vt, {
                modelValue: x.value,
                "onUpdate:modelValue": D[0] || (D[0] = (q) => x.value = q),
                label: e(i)("Export scope", "نطاق التصدير"),
                options: [
                  { value: "filtered", label: `${e(i)("Filtered", "المفلترة")} (${e(N)(t.counts.filtered, e(d))})` },
                  { value: "selected", label: `${e(i)("Selected", "المحددة")} (${e(N)(t.counts.selected, e(d))})` },
                  { value: "all", label: `${e(i)("Everything", "الكل")} (${e(N)(t.counts.all, e(d))})` }
                ]
              }, null, 8, ["modelValue", "label", "options"])
            ]),
            a("div", md, [
              a("p", fd, s(e(i)("Format", "الصيغة")), 1),
              a("div", {
                class: "grid grid-cols-2 gap-2 sm:grid-cols-4",
                role: "radiogroup",
                "aria-label": e(i)("Export format", "صيغة التصدير")
              }, [
                (l(!0), r(P, null, O(A.value, (q) => (l(), r("button", {
                  key: q.key,
                  type: "button",
                  role: "radio",
                  "aria-checked": f.value === q.key,
                  class: "grid place-items-center gap-1 rounded-[.8rem] border px-2 py-3 text-sm font-extrabold transition-all",
                  style: F(f.value === q.key ? { borderColor: "var(--gui-brand)", background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)" } : { borderColor: "var(--gui-line)", color: "var(--gui-muted)" }),
                  onClick: (E) => f.value = q.key
                }, [
                  (l(), M(ce(q.icon), {
                    size: 19,
                    "aria-hidden": "true"
                  })),
                  z(s(e(i)(q.en, q.ar)) + " ", 1),
                  a("span", bd, s(e(i)(q.hintEn, q.hintAr)), 1)
                ], 12, pd))), 128))
              ], 8, hd)
            ]),
            a("div", yd, [
              a("div", xd, [
                a("span", kd, s(e(i)("Columns", "الأعمدة")), 1),
                a("button", {
                  type: "button",
                  class: "text-xs font-extrabold",
                  style: { color: "var(--gui-brand-strong)" },
                  onClick: D[1] || (D[1] = (q) => h.value = h.value.size === o.length ? /* @__PURE__ */ new Set(["id", "customer", "total", "status"]) : new Set(o.map((E) => E.key)))
                }, s(h.value.size === o.length ? e(i)("Essentials only", "الأساسية بس") : e(i)("Select all", "حدّد الكل")), 1)
              ]),
              a("div", $d, [
                (l(), r(P, null, O(o, (q) => a("button", {
                  key: q.key,
                  type: "button",
                  class: "gui-chip",
                  "data-active": h.value.has(q.key),
                  "aria-pressed": h.value.has(q.key),
                  onClick: (E) => m(q.key)
                }, [
                  h.value.has(q.key) ? (l(), M(e(Te), {
                    key: 0,
                    size: 13,
                    "aria-hidden": "true"
                  })) : S("", !0),
                  z(s(e(i)(q.en, q.ar)), 1)
                ], 8, wd)), 64))
              ])
            ]),
            C.value !== null ? (l(), r("div", Cd, [
              a("span", _d, s(e(i)("Preparing your file…", "بنجهّز الملف…")), 1),
              g(Qe, {
                value: C.value,
                label: e(i)("Export progress", "تقدم التصدير")
              }, null, 8, ["value", "label"])
            ])) : S("", !0),
            a("div", Sd, [
              g(Y, {
                loading: C.value !== null,
                disabled: !h.value.size,
                onClick: D[2] || (D[2] = (q) => k(f.value))
              }, {
                default: p(() => [
                  g(e(Ne), {
                    size: 16,
                    "aria-hidden": "true"
                  }),
                  z(" " + s(e(i)(`Download ${t.counts[x.value]} rows`, `نزّل ${e(N)(t.counts[x.value], e(d))} صف`)), 1)
                ]),
                _: 1
              }, 8, ["loading", "disabled"]),
              g(ye, {
                modelValue: y.value,
                "onUpdate:modelValue": D[3] || (D[3] = (q) => y.value = q),
                label: e(i)("Email me a copy", "ابعتلي نسخة بالإيميل")
              }, null, 8, ["modelValue", "label"]),
              w.value ? (l(), r("span", zd, s(w.value), 1)) : S("", !0)
            ])
          ]),
          _: 1
        })),
        g(ze, {
          toasts: e(V),
          lang: e(d),
          onDismiss: e(T)
        }, null, 8, ["toasts", "lang", "onDismiss"])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Md = { class: "flex items-start gap-3" }, Ad = { class: "min-w-0 flex-1" }, Ed = { class: "gui-num" }, Vd = {
  key: 0,
  viewBox: "0 0 100 32",
  class: "mt-3 h-8 w-full",
  preserveAspectRatio: "none",
  "aria-hidden": "true"
}, Td = ["points", "stroke"], qd = /* @__PURE__ */ W({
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
    const v = t, { lang: n } = ee(v), u = B(() => {
      var o;
      if (!((o = v.spark) != null && o.length)) return "";
      const d = Math.max(...v.spark), i = Math.min(...v.spark);
      return v.spark.map((c, f) => `${f / Math.max(v.spark.length - 1, 1) * 100},${30 - (c - i) / Math.max(d - i, 1) * 26}`).join(" ");
    });
    return (d, i) => (l(), M(Q, {
      lang: e(n),
      dir: t.dir
    }, {
      default: p(() => [
        (l(), M(ce(d.$attrs.onClick ? "button" : "div"), {
          type: "button",
          class: le(["gui-card block w-full text-start", t.variant === "compact" ? "p-3.5" : "p-5"]),
          style: F(t.variant === "gradient" ? { background: "linear-gradient(135deg,var(--gui-brand),color-mix(in srgb,var(--gui-brand) 55%,var(--gui-accent)))", color: "var(--gui-brand-ink)", borderColor: "transparent" } : void 0),
          onClick: i[0] || (i[0] = (o) => d.$emit("click"))
        }, {
          default: p(() => {
            var o;
            return [
              a("div", Md, [
                t.icon ? (l(), r("span", {
                  key: 0,
                  class: "grid size-10 flex-none place-items-center rounded-xl",
                  style: F(t.variant === "gradient" ? { background: "rgb(255 255 255/.18)" } : { background: "var(--gui-brand-soft)", color: "var(--gui-brand-strong)" })
                }, [
                  (l(), M(ce(t.icon), {
                    size: 19,
                    "aria-hidden": "true"
                  }))
                ], 4)) : S("", !0),
                a("div", Ad, [
                  a("p", {
                    class: le(["truncate text-[13px] font-bold", t.variant === "gradient" ? "opacity-85" : "gui-muted"])
                  }, s(t.label), 3),
                  a("p", {
                    class: le(["gui-num font-extrabold", t.variant === "compact" ? "text-xl" : "text-[28px] leading-tight"])
                  }, s(t.value), 3)
                ]),
                t.delta !== void 0 ? (l(), r("span", {
                  key: 1,
                  class: "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-extrabold",
                  style: F(t.variant === "gradient" ? { background: "rgb(255 255 255/.2)" } : t.delta >= 0 ? { background: "var(--gui-success-soft)", color: "var(--gui-success)" } : { background: "var(--gui-danger-soft)", color: "var(--gui-danger)" })
                }, [
                  t.delta >= 0 ? (l(), M(e(Sa), {
                    key: 0,
                    size: 13,
                    "aria-hidden": "true"
                  })) : (l(), M(e(za), {
                    key: 1,
                    size: 13,
                    "aria-hidden": "true"
                  })),
                  a("span", Ed, s(e(N)(Math.abs(t.delta), e(n))) + "٪", 1)
                ], 4)) : S("", !0)
              ]),
              (o = t.spark) != null && o.length ? (l(), r("svg", Vd, [
                a("polyline", {
                  points: u.value,
                  fill: "none",
                  "stroke-width": "2.5",
                  "stroke-linecap": "round",
                  stroke: t.variant === "gradient" ? "rgb(255 255 255/.85)" : "var(--gui-brand)"
                }, null, 8, Td)
              ])) : S("", !0),
              t.hint ? (l(), r("p", {
                key: 1,
                class: le(["mt-2 text-xs", t.variant === "gradient" ? "opacity-85" : "gui-muted"])
              }, s(t.hint), 3)) : S("", !0)
            ];
          }),
          _: 1
        }, 8, ["class", "style"]))
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Rd = { class: "grid gap-3" }, Pd = {
  key: 0,
  class: "flex flex-wrap items-center gap-5"
}, Bd = ["aria-label"], Id = ["stroke", "stroke-dasharray", "stroke-dashoffset", "opacity", "onMouseenter"], Fd = {
  x: "21",
  y: "20",
  "text-anchor": "middle",
  "font-size": "6.5",
  "font-weight": "800",
  fill: "var(--gui-ink)"
}, Od = {
  x: "21",
  y: "25.5",
  "text-anchor": "middle",
  "font-size": "3.4",
  fill: "var(--gui-muted)"
}, Ud = {
  class: "grid gap-1.5 text-sm",
  style: { "list-style": "none", margin: "0", padding: "0" }
}, jd = ["onMouseenter"], Gd = { class: "flex-1 font-semibold" }, Ld = { class: "gui-num" }, Nd = { class: "gui-num text-xs gui-muted" }, Wd = ["aria-label"], Kd = ["points"], Yd = ["points"], Hd = ["aria-label"], Jd = ["onMouseenter"], Xd = {
  key: 0,
  class: "gui-num rounded-md px-1.5 py-0.5 text-[11px] font-extrabold",
  style: { background: "var(--gui-ink)", color: "var(--gui-bg)" }
}, Qd = {
  key: 2,
  class: "pointer-events-none absolute inset-0 flex"
}, Zd = ["onMouseenter"], ec = {
  key: 0,
  class: "gui-num absolute start-1/2 top-0 -translate-x-1/2 rounded-md px-1.5 py-0.5 text-[11px] font-extrabold rtl:translate-x-1/2",
  style: { background: "var(--gui-ink)", color: "var(--gui-bg)" }
}, tc = {
  key: 2,
  class: "flex gap-2 text-center text-[11px] font-bold gui-muted"
}, ac = /* @__PURE__ */ W({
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
    const v = t, { lang: n } = ee(v), u = I(null), d = (C) => {
      var w;
      return ((w = v.format) == null ? void 0 : w.call(v, C)) ?? N(C, n.value);
    }, i = B(() => Math.max(...v.data.map((C) => C.value), 1)), o = B(() => v.data.reduce((C, w) => C + w.value, 0) || 1), c = ["var(--gui-brand)", "var(--gui-accent)", "#6d28d9", "#0369a1", "#db2777", "#15803d"], f = (C, w) => C.color ?? c[w % c.length], x = B(() => v.data.map((C, w) => `${w / Math.max(v.data.length - 1, 1) * 100},${96 - C.value / i.value * 88}`).join(" ")), h = B(() => {
      let C = 0;
      return v.data.map((w, y) => {
        const V = w.value / o.value, G = { d: w, i: y, dash: `${V * 100} ${100 - V * 100}`, offset: 25 - C * 100 };
        return C += V, G;
      });
    });
    return (C, w) => (l(), M(Q, {
      lang: e(n),
      dir: t.dir
    }, {
      default: p(() => [
        a("div", Rd, [
          t.type === "donut" ? (l(), r("div", Pd, [
            (l(), r("svg", {
              viewBox: "0 0 42 42",
              style: F({ width: `${t.height}px`, height: `${t.height}px` }),
              role: "img",
              "aria-label": t.data.map((y) => `${y.label}: ${d(y.value)}`).join("، ")
            }, [
              w[4] || (w[4] = a("circle", {
                cx: "21",
                cy: "21",
                r: "15.9",
                fill: "none",
                stroke: "var(--gui-line)",
                "stroke-width": "5"
              }, null, -1)),
              (l(!0), r(P, null, O(h.value, (y) => (l(), r("circle", {
                key: y.i,
                cx: "21",
                cy: "21",
                r: "15.9",
                fill: "none",
                stroke: f(y.d, y.i),
                "stroke-width": "5",
                "stroke-dasharray": y.dash,
                "stroke-dashoffset": y.offset,
                opacity: u.value === null || u.value === y.i ? 1 : 0.35,
                class: "cursor-pointer transition-opacity",
                onMouseenter: (V) => u.value = y.i,
                onMouseleave: w[0] || (w[0] = (V) => u.value = null)
              }, [
                a("title", null, s(y.d.label) + ": " + s(d(y.d.value)), 1)
              ], 40, Id))), 128)),
              a("text", Fd, s(u.value !== null ? d(t.data[u.value].value) : d(o.value)), 1),
              a("text", Od, s(u.value !== null ? t.data[u.value].label : ""), 1)
            ], 12, Bd)),
            a("ul", Ud, [
              (l(!0), r(P, null, O(t.data, (y, V) => (l(), r("li", {
                key: y.label,
                class: "flex cursor-pointer items-center gap-2",
                onMouseenter: (G) => u.value = V,
                onMouseleave: w[1] || (w[1] = (G) => u.value = null)
              }, [
                a("span", {
                  class: "gui-dot",
                  style: F({ background: f(y, V) }),
                  "aria-hidden": "true"
                }, null, 4),
                a("span", Gd, s(y.label), 1),
                a("strong", Ld, s(d(y.value)), 1),
                a("span", Nd, s(e(N)(Math.round(y.value / o.value * 100), e(n))) + "٪", 1)
              ], 40, jd))), 128))
            ])
          ])) : (l(), r("div", {
            key: 1,
            class: "relative",
            style: F({ height: `${t.height}px` })
          }, [
            t.type === "line" ? (l(), r("svg", {
              key: 0,
              viewBox: "0 0 100 100",
              preserveAspectRatio: "none",
              class: "h-full w-full",
              role: "img",
              "aria-label": t.data.map((y) => `${y.label}: ${d(y.value)}`).join("، ")
            }, [
              a("polygon", {
                points: `0,100 ${x.value} 100,100`,
                fill: "color-mix(in srgb,var(--gui-brand) 14%,transparent)"
              }, null, 8, Kd),
              a("polyline", {
                points: x.value,
                fill: "none",
                stroke: "var(--gui-brand)",
                "stroke-width": "2.2",
                "stroke-linecap": "round",
                "vector-effect": "non-scaling-stroke"
              }, null, 8, Yd)
            ], 8, Wd)) : (l(), r("div", {
              key: 1,
              class: "flex h-full items-end gap-2",
              role: "img",
              "aria-label": t.data.map((y) => `${y.label}: ${d(y.value)}`).join("، ")
            }, [
              (l(!0), r(P, null, O(t.data, (y, V) => (l(), r("div", {
                key: y.label,
                class: "flex h-full flex-1 cursor-pointer flex-col items-center justify-end gap-1",
                onMouseenter: (G) => u.value = V,
                onMouseleave: w[2] || (w[2] = (G) => u.value = null)
              }, [
                u.value === V ? (l(), r("span", Xd, s(d(y.value)), 1)) : S("", !0),
                a("div", {
                  class: "w-full rounded-t-lg transition-all duration-500",
                  style: F({ height: `${y.value / i.value * 82}%`, background: f(y, V), opacity: u.value === null || u.value === V ? 1 : 0.45 })
                }, null, 4)
              ], 40, Jd))), 128))
            ], 8, Hd)),
            t.type === "line" ? (l(), r("div", Qd, [
              (l(!0), r(P, null, O(t.data, (y, V) => (l(), r("div", {
                key: y.label,
                class: "pointer-events-auto relative flex-1 cursor-pointer",
                onMouseenter: (G) => u.value = V,
                onMouseleave: w[3] || (w[3] = (G) => u.value = null)
              }, [
                u.value === V ? (l(), r("span", ec, s(d(y.value)), 1)) : S("", !0)
              ], 40, Zd))), 128))
            ])) : S("", !0)
          ], 4)),
          t.type !== "donut" ? (l(), r("div", tc, [
            (l(!0), r(P, null, O(t.data, (y) => (l(), r("span", {
              key: y.label,
              class: "flex-1 truncate"
            }, s(y.label), 1))), 128))
          ])) : S("", !0)
        ])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), lc = { class: "gui-card p-4" }, nc = { class: "mb-3 flex items-center gap-2" }, sc = { class: "flex-1 font-extrabold" }, ic = ["aria-label"], oc = ["aria-label"], rc = ["aria-label"], uc = { key: 0 }, dc = ["disabled", "aria-pressed", "onClick"], cc = {
  key: 0,
  class: "absolute bottom-1 flex gap-0.5",
  "aria-hidden": "true"
}, vc = /* @__PURE__ */ W({
  __name: "Calendar",
  props: /* @__PURE__ */ te({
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
  emits: /* @__PURE__ */ te(["change"], ["update:modelValue"]),
  setup(t, { emit: v }) {
    const n = t, u = se(t, "modelValue"), d = v, { lang: i, tr: o } = ee(n), c = (T) => `${T.getFullYear()}-${String(T.getMonth() + 1).padStart(2, "0")}-${String(T.getDate()).padStart(2, "0")}`, f = I((() => {
      const T = /* @__PURE__ */ new Date(`${u.value}T12:00:00`);
      return new Date(T.getFullYear(), T.getMonth(), 1);
    })()), x = B(() => new Intl.DateTimeFormat(i.value === "ar" ? "ar-EG" : "en-GB", { month: "long", year: "numeric" }).format(f.value)), h = B(() => Array.from({ length: 7 }, (T, A) => new Intl.DateTimeFormat(i.value === "ar" ? "ar-EG" : "en-GB", { weekday: "short" }).format(new Date(2026, 11, 14 + A)))), C = B(() => {
      const T = f.value, A = (T.getDay() + 6) % 7;
      return [
        ...Array.from({ length: A }, () => null),
        ...Array.from(
          { length: new Date(T.getFullYear(), T.getMonth() + 1, 0).getDate() },
          ($, k) => new Date(T.getFullYear(), T.getMonth(), k + 1)
        )
      ];
    }), w = c(/* @__PURE__ */ new Date());
    function y(T) {
      u.value = c(T), d("change", u.value);
    }
    function V() {
      const T = /* @__PURE__ */ new Date();
      f.value = new Date(T.getFullYear(), T.getMonth(), 1), y(T);
    }
    const G = (T) => {
      const A = c(T);
      return !!(n.min && A < n.min || n.max && A > n.max);
    };
    return (T, A) => (l(), M(Q, {
      lang: e(i),
      dir: t.dir
    }, {
      default: p(() => [
        a("div", lc, [
          a("div", nc, [
            a("h3", sc, s(x.value), 1),
            g(Y, {
              size: "sm",
              variant: "soft",
              onClick: V
            }, {
              default: p(() => [
                z(s(e(o)("Today", "النهارده")), 1)
              ]),
              _: 1
            }),
            a("button", {
              type: "button",
              class: "gui-icon-btn",
              "aria-label": e(o)("Previous month", "الشهر اللي قبله"),
              onClick: A[0] || (A[0] = ($) => f.value = new Date(f.value.getFullYear(), f.value.getMonth() - 1, 1))
            }, [
              g(e(He), {
                size: 17,
                "aria-hidden": "true",
                class: "rtl:rotate-180"
              })
            ], 8, ic),
            a("button", {
              type: "button",
              class: "gui-icon-btn",
              "aria-label": e(o)("Next month", "الشهر اللي بعده"),
              onClick: A[1] || (A[1] = ($) => f.value = new Date(f.value.getFullYear(), f.value.getMonth() + 1, 1))
            }, [
              g(e(Je), {
                size: 17,
                "aria-hidden": "true",
                class: "rtl:rotate-180"
              })
            ], 8, oc)
          ]),
          a("div", {
            class: "grid grid-cols-7 gap-1 text-center",
            role: "grid",
            "aria-label": x.value
          }, [
            (l(!0), r(P, null, O(h.value, ($, k) => (l(), r("span", {
              key: k,
              class: "py-1 text-[11px] font-extrabold gui-faint",
              "aria-hidden": "true"
            }, s($), 1))), 128)),
            (l(!0), r(P, null, O(C.value, ($, k) => (l(), r(P, { key: k }, [
              $ ? (l(), r("button", {
                key: 1,
                type: "button",
                disabled: G($),
                class: "gui-num relative grid h-10 place-items-center rounded-xl text-sm font-bold transition-all disabled:opacity-30",
                "aria-pressed": u.value === c($),
                style: F(u.value === c($) ? { background: "var(--gui-brand)", color: "var(--gui-brand-ink)" } : c($) === e(w) ? { background: "var(--gui-accent-soft)", color: "var(--gui-accent)" } : void 0),
                onClick: (m) => y($)
              }, [
                z(s(e(N)($.getDate(), e(i))) + " ", 1),
                t.events[c($)] ? (l(), r("span", cc, [
                  (l(!0), r(P, null, O(Math.min(t.events[c($)], 3), (m) => (l(), r("span", {
                    key: m,
                    class: "size-1 rounded-full",
                    style: F({ background: u.value === c($) ? "var(--gui-brand-ink)" : "var(--gui-accent)" })
                  }, null, 4))), 128))
                ])) : S("", !0)
              ], 12, dc)) : (l(), r("span", uc))
            ], 64))), 128))
          ], 8, rc)
        ])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), gc = ["aria-selected", "tabindex", "onClick", "onKeydown"], mc = {
  key: 0,
  class: "gui-num rounded-full px-1.5 text-[11px]",
  style: { background: "var(--gui-accent-soft)", color: "var(--gui-accent)" }
}, fc = /* @__PURE__ */ W({
  __name: "Tabs",
  props: /* @__PURE__ */ te({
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
    const v = t, n = se(t, "modelValue"), { lang: u } = ee(v);
    !n.value && v.tabs.length && (n.value = v.tabs[0].id);
    const d = I([]);
    function i(o, c) {
      var h;
      const f = u.value === "ar";
      let x = null;
      if (o.key === "ArrowRight" ? x = c + (f ? -1 : 1) : o.key === "ArrowLeft" ? x = c + (f ? 1 : -1) : o.key === "Home" ? x = 0 : o.key === "End" && (x = v.tabs.length - 1), x !== null) {
        o.preventDefault();
        const C = (x + v.tabs.length) % v.tabs.length;
        n.value = v.tabs[C].id, (h = d.value[C]) == null || h.focus();
      }
    }
    return (o, c) => (l(), M(Q, {
      lang: e(u),
      dir: t.dir
    }, {
      default: p(() => [
        a("div", null, [
          a("div", {
            role: "tablist",
            class: le(t.variant === "pills" ? "inline-flex flex-wrap gap-1 rounded-full border p-1" : t.variant === "boxed" ? "inline-flex flex-wrap gap-1 rounded-2xl border p-1.5" : "flex flex-wrap gap-1 border-b"),
            style: F(t.variant === "underline" ? { borderColor: "var(--gui-line)" } : { background: "var(--gui-surface-2)", borderColor: "var(--gui-line)" })
          }, [
            (l(!0), r(P, null, O(t.tabs, (f, x) => (l(), r("button", {
              key: f.id,
              ref_for: !0,
              ref_key: "buttons",
              ref: d,
              type: "button",
              role: "tab",
              "aria-selected": n.value === f.id,
              tabindex: n.value === f.id ? 0 : -1,
              class: le([
                "inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-extrabold transition-all",
                t.variant === "underline" ? "rounded-t-xl border-b-2" : t.variant === "boxed" ? "rounded-xl" : "rounded-full"
              ]),
              style: F(n.value === f.id ? t.variant === "underline" ? { borderColor: "var(--gui-brand)", color: "var(--gui-brand-strong)" } : { background: "var(--gui-surface)", color: "var(--gui-ink)", boxShadow: "var(--gui-shadow)" } : { color: "var(--gui-muted)", borderColor: "transparent" }),
              onClick: (h) => n.value = f.id,
              onKeydown: (h) => i(h, x)
            }, [
              z(s(f.label) + " ", 1),
              f.badge !== void 0 ? (l(), r("span", mc, s(e(N)(f.badge, e(u))), 1)) : S("", !0)
            ], 46, gc))), 128))
          ], 6),
          (l(!0), r(P, null, O(t.tabs, (f) => ne((l(), r("div", {
            key: f.id,
            role: "tabpanel",
            class: "pt-4"
          }, [
            ie(o.$slots, `tab-${f.id}`, { tab: f })
          ])), [
            [Qt, n.value === f.id]
          ])), 128))
        ])
      ]),
      _: 3
    }, 8, ["lang", "dir"]));
  }
}), hc = {
  class: "gui-card divide-y overflow-hidden",
  style: { "--tw-divide-opacity": "1" }
}, pc = ["aria-expanded", "onClick"], bc = { class: "flex-1" }, yc = { class: "overflow-hidden" }, xc = { class: "px-5 pb-5 text-sm leading-relaxed gui-muted" }, kc = /* @__PURE__ */ W({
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
    const v = t, { lang: n } = ee(v), u = I(new Set(v.defaultOpen));
    function d(i) {
      const o = new Set(v.multiple ? u.value : []);
      u.value.has(i) ? o.delete(i) : o.add(i), u.value = o;
    }
    return (i, o) => (l(), M(Q, {
      lang: e(n),
      dir: t.dir
    }, {
      default: p(() => [
        a("div", hc, [
          (l(!0), r(P, null, O(t.items, (c, f) => (l(), r("div", {
            key: f,
            style: { borderColor: "var(--gui-line)" }
          }, [
            a("button", {
              type: "button",
              class: "flex w-full items-center gap-3 px-5 py-4 text-start font-extrabold",
              "aria-expanded": u.value.has(f),
              onClick: (x) => d(f)
            }, [
              c.icon ? (l(), M(ce(c.icon), {
                key: 0,
                size: 18,
                "aria-hidden": "true",
                style: { color: "var(--gui-brand)" }
              })) : S("", !0),
              a("span", bc, s(c.title), 1),
              g(e(Xe), {
                size: 17,
                "aria-hidden": "true",
                class: "gui-muted",
                style: F({ transition: "transform .25s", transform: u.value.has(f) ? "rotate(180deg)" : void 0 })
              }, null, 8, ["style"])
            ], 8, pc),
            a("div", {
              class: "grid transition-all duration-300",
              style: F({ gridTemplateRows: u.value.has(f) ? "1fr" : "0fr", opacity: u.value.has(f) ? 1 : 0 })
            }, [
              a("div", yc, [
                a("div", xc, [
                  ie(i.$slots, `item-${f}`, { item: c }, () => [
                    z(s(c.body), 1)
                  ])
                ])
              ])
            ], 4)
          ]))), 128))
        ])
      ]),
      _: 3
    }, 8, ["lang", "dir"]));
  }
}), Ut = /* @__PURE__ */ W({
  __name: "Avatar",
  props: {
    name: {},
    size: { default: 36 },
    ring: { type: Boolean, default: !0 }
  },
  setup(t) {
    const v = t, n = B(() => Rt(v.name));
    return (u, d) => (l(), r("span", {
      "aria-hidden": "true",
      class: "gui-avatar",
      style: F({
        width: `${t.size}px`,
        height: `${t.size}px`,
        fontSize: `${t.size * 0.36}px`,
        background: `linear-gradient(135deg,hsl(${n.value} 55% 42%),hsl(${(n.value + 45) % 360} 60% 34%))`,
        boxShadow: t.ring ? "inset 0 0 0 2px rgb(255 255 255/.35), 0 0 0 2px var(--gui-surface)" : "none"
      })
    }, s(e(qt)(t.name)), 5));
  }
}), $c = ["title"], wc = /* @__PURE__ */ W({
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
    const v = t, { lang: n } = ee(v), u = B(() => v.names.slice(0, v.max)), d = B(() => v.names.length - u.value.length);
    return (i, o) => (l(), M(Q, {
      lang: e(n),
      dir: t.dir,
      class: "inline-block"
    }, {
      default: p(() => [
        a("span", {
          class: "inline-flex items-center",
          title: t.names.join("، ")
        }, [
          (l(!0), r(P, null, O(u.value, (c, f) => (l(), r("span", {
            key: c + f,
            style: F({ marginInlineStart: f ? `${-t.size * 0.32}px` : 0, zIndex: u.value.length - f, position: "relative" })
          }, [
            g(Ut, {
              name: c,
              size: t.size
            }, null, 8, ["name", "size"])
          ], 4))), 128)),
          d.value > 0 ? (l(), r("span", {
            key: 0,
            class: "gui-avatar gui-num",
            style: F({ width: `${t.size}px`, height: `${t.size}px`, fontSize: `${t.size * 0.34}px`, marginInlineStart: `${-t.size * 0.32}px`, background: "var(--gui-surface-2)", color: "var(--gui-muted)", border: "1.5px solid var(--gui-line)" })
          }, " +" + s(e(N)(d.value, e(n))), 5)) : S("", !0)
        ], 8, $c)
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Cc = ["aria-valuenow", "aria-label"], _c = ["width", "height"], Sc = ["stroke", "stroke-dasharray"], zc = { class: "absolute grid place-items-center text-center" }, Dc = {
  key: 0,
  class: "text-[11px] font-bold gui-muted"
}, Mc = /* @__PURE__ */ W({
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
    const v = t, { lang: n } = ee(v), u = B(() => Math.max(0, Math.min(100, v.value)));
    return (d, i) => (l(), M(Q, {
      lang: e(n),
      dir: t.dir,
      class: "inline-block"
    }, {
      default: p(() => [
        a("div", {
          class: "relative inline-grid place-items-center",
          role: "progressbar",
          "aria-valuenow": Math.round(u.value),
          "aria-valuemin": "0",
          "aria-valuemax": "100",
          "aria-label": t.label
        }, [
          (l(), r("svg", {
            width: t.size,
            height: t.size,
            viewBox: "0 0 42 42",
            "aria-hidden": "true"
          }, [
            i[0] || (i[0] = a("circle", {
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
            }, null, 8, Sc)
          ], 8, _c)),
          a("span", zc, [
            a("strong", {
              class: "gui-num",
              style: F({ fontSize: `${t.size * 0.22}px` })
            }, s(e(N)(Math.round(u.value), e(n))) + "٪", 5),
            t.label ? (l(), r("span", Dc, s(t.label), 1)) : S("", !0)
          ])
        ], 8, Cc)
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Ac = { class: "grid gap-1.5" }, Ec = {
  key: 0,
  class: "flex justify-between text-[13px] font-bold"
}, Vc = { class: "gui-num gui-muted" }, Tc = ["aria-valuenow", "aria-label"], qc = /* @__PURE__ */ W({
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
    const v = t, { lang: n } = ee(v), u = B(() => Math.max(0, Math.min(100, v.value)));
    return (d, i) => (l(), M(Q, {
      lang: e(n),
      dir: t.dir
    }, {
      default: p(() => [
        a("div", Ac, [
          t.label ? (l(), r("div", Ec, [
            a("span", null, s(t.label), 1),
            a("span", Vc, s(e(N)(Math.round(u.value), e(n))) + "٪", 1)
          ])) : S("", !0),
          a("div", {
            class: "gui-progress",
            role: "progressbar",
            "aria-valuenow": Math.round(u.value),
            "aria-valuemin": "0",
            "aria-valuemax": "100",
            "aria-label": t.label
          }, [
            a("i", {
              style: F({ width: `${u.value}%`, background: t.color })
            }, null, 4)
          ], 8, Tc)
        ])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Rc = ["aria-current", "onClick"], Pc = {
  key: 1,
  class: "gui-num"
}, Bc = {
  key: 0,
  class: "text-[11px] gui-faint"
}, Ic = /* @__PURE__ */ W({
  __name: "Stepper",
  props: /* @__PURE__ */ te({
    lang: {},
    locale: {},
    dir: {},
    steps: {},
    orientation: { default: "horizontal" }
  }, {
    modelValue: { default: 0 },
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ te(["step"], ["update:modelValue"]),
  setup(t, { emit: v }) {
    const n = t, u = se(t, "modelValue"), d = v, { lang: i } = ee(n);
    function o(c) {
      u.value = c, d("step", c);
    }
    return (c, f) => (l(), M(Q, {
      lang: e(i),
      dir: t.dir
    }, {
      default: p(() => [
        a("ol", {
          class: le(t.orientation === "horizontal" ? "flex items-start" : "grid gap-1"),
          style: { "list-style": "none", margin: "0", padding: "0" }
        }, [
          (l(!0), r(P, null, O(t.steps, (x, h) => (l(), r("li", {
            key: h,
            class: le(t.orientation === "horizontal" ? "relative flex flex-1 flex-col items-center text-center" : "relative flex gap-3 pb-5")
          }, [
            h < t.steps.length - 1 ? (l(), r("span", {
              key: 0,
              "aria-hidden": "true",
              class: le(t.orientation === "horizontal" ? "absolute top-4 h-0.5 w-full" : "absolute bottom-0 start-4 top-9 w-0.5"),
              style: F({
                background: h < u.value ? "var(--gui-brand)" : "var(--gui-line)",
                insetInlineStart: t.orientation === "horizontal" ? "50%" : void 0
              })
            }, null, 6)) : S("", !0),
            a("button", {
              type: "button",
              class: "relative z-10 grid size-8 flex-none place-items-center rounded-full text-[13px] font-extrabold transition-all",
              "aria-current": h === u.value ? "step" : void 0,
              style: F(h < u.value ? { background: "var(--gui-brand)", color: "var(--gui-brand-ink)" } : h === u.value ? { background: "var(--gui-surface)", color: "var(--gui-brand-strong)", border: "2.5px solid var(--gui-brand)", boxShadow: "0 0 0 4px var(--gui-brand-soft)" } : { background: "var(--gui-surface-2)", color: "var(--gui-muted)", border: "1.5px solid var(--gui-line)" }),
              onClick: (C) => o(h)
            }, [
              h < u.value ? (l(), M(e(Te), {
                key: 0,
                size: 15,
                "aria-hidden": "true"
              })) : (l(), r("span", Pc, s(e(N)(h + 1, e(i))), 1))
            ], 12, Rc),
            a("span", {
              class: le(t.orientation === "horizontal" ? "mt-2 grid px-1" : "grid pt-1")
            }, [
              a("strong", {
                class: "text-[13px]",
                style: F({ color: h === u.value ? "var(--gui-ink)" : "var(--gui-muted)" })
              }, s(x.label), 5),
              x.hint ? (l(), r("span", Bc, s(x.hint), 1)) : S("", !0)
            ], 2)
          ], 2))), 128))
        ], 2)
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Fc = {
  class: "pointer-events-none fixed bottom-5 inset-inline-end-5 z-[90] grid w-[min(22rem,calc(100vw-2rem))] gap-2",
  "aria-live": "polite"
}, Oc = { class: "min-w-0 flex-1" }, Uc = { class: "text-sm font-extrabold" }, jc = {
  key: 0,
  class: "text-xs gui-muted"
}, Gc = ["onClick"], Lc = ["aria-label", "onClick"], Nc = /* @__PURE__ */ W({
  __name: "ToastViewport",
  props: {
    lang: {},
    locale: {},
    dir: {},
    toasts: {}
  },
  emits: ["dismiss"],
  setup(t, { emit: v }) {
    const n = t, u = v, { lang: d, tr: i } = ee(n), o = (f) => f === "error" ? ut : f === "info" ? $t : _e, c = (f) => f === "error" ? "var(--gui-danger)" : f === "info" ? "var(--gui-info)" : "var(--gui-success)";
    return (f, x) => (l(), M(Q, {
      lang: e(d),
      dir: t.dir
    }, {
      default: p(() => [
        a("div", Fc, [
          (l(!0), r(P, null, O(t.toasts, (h) => (l(), r("div", {
            key: h.id,
            role: "status",
            class: "gui-toast-in pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5",
            style: { background: "var(--gui-surface)", "border-color": "var(--gui-line)", "box-shadow": "var(--gui-shadow-lg)" }
          }, [
            (l(), M(ce(o(h.kind)), {
              size: 19,
              "aria-hidden": "true",
              class: "mt-0.5 flex-none",
              style: F({ color: c(h.kind) })
            }, null, 8, ["style"])),
            a("div", Oc, [
              a("p", Uc, s(h.title), 1),
              h.body ? (l(), r("p", jc, s(h.body), 1)) : S("", !0),
              h.actionLabel ? (l(), r("button", {
                key: 1,
                type: "button",
                class: "mt-1 text-xs font-extrabold",
                style: { color: "var(--gui-brand-strong)" },
                onClick: (C) => {
                  var w;
                  (w = h.onAction) == null || w.call(h), u("dismiss", h.id);
                }
              }, s(h.actionLabel), 9, Gc)) : S("", !0)
            ]),
            a("button", {
              type: "button",
              class: "gui-icon-btn",
              style: { width: "1.7rem", height: "1.7rem" },
              "aria-label": e(i)("Dismiss", "إغلاق"),
              onClick: (C) => u("dismiss", h.id)
            }, [
              g(e(me), {
                size: 14,
                "aria-hidden": "true"
              })
            ], 8, Lc)
          ]))), 128))
        ])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
});
function wg(t = 4200) {
  const v = I([]);
  let n = 0;
  const u = (i) => v.value = v.value.filter((o) => o.id !== i);
  return { toasts: v, push: (i) => {
    const o = ++n;
    return v.value = [...v.value.slice(-3), { ...i, id: o }], setTimeout(() => u(o), t), o;
  }, dismiss: u };
}
const Wc = { class: "gui-scroll flex gap-3 overflow-x-auto pb-2" }, Kc = ["aria-label", "onDragover", "onDrop"], Yc = { class: "mb-3 flex items-center gap-2 px-1" }, Hc = { class: "flex-1 text-sm font-extrabold" }, Jc = { class: "gui-tag gui-num" }, Xc = { class: "grid gap-2" }, Qc = ["onDragstart"], Zc = {
  key: 0,
  class: "gui-tag mb-2"
}, ev = { class: "text-sm font-bold leading-snug" }, tv = {
  key: 1,
  class: "mt-1 text-xs gui-muted"
}, av = { class: "mt-2.5 flex items-center gap-1" }, lv = { class: "ms-auto flex" }, nv = ["disabled", "aria-label", "onClick"], sv = ["disabled", "aria-label", "onClick"], iv = {
  key: 0,
  class: "rounded-xl border border-dashed px-3 py-5 text-center text-xs gui-muted",
  style: { "border-color": "var(--gui-line-strong)" }
}, ov = {
  key: 0,
  class: "mt-2 grid gap-2"
}, rv = ["placeholder", "aria-label", "onKeydown"], uv = { class: "flex gap-2" }, dv = ["disabled", "onClick"], cv = ["onClick"], vv = /* @__PURE__ */ W({
  __name: "Kanban",
  props: /* @__PURE__ */ te({
    lang: {},
    locale: {},
    dir: {}
  }, {
    modelValue: { required: !0 },
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ te(["change"], ["update:modelValue"]),
  setup(t, { emit: v }) {
    const n = t, u = se(t, "modelValue"), d = v, { lang: i, tr: o } = ee(n), c = I(null), f = I(null), x = I(null), h = I("");
    function C(T) {
      u.value = T, d("change", T);
    }
    function w(T, A, $) {
      let k;
      const m = u.value.map((b) => ({
        ...b,
        cards: b.cards.filter((D) => D.id === T ? (k = D, !1) : !0)
      }));
      k && C(m.map((b) => {
        if (b.id !== A) return b;
        const D = [...b.cards];
        return D.splice(D.length, 0, k), { ...b, cards: D };
      }));
    }
    function y(T, A) {
      const $ = u.value.findIndex((m) => m.cards.some((b) => b.id === T)), k = $ + A;
      $ < 0 || k < 0 || k >= u.value.length || w(T, u.value[k].id);
    }
    function V(T) {
      const A = h.value.trim();
      A && (C(u.value.map(($) => $.id === T ? { ...$, cards: [...$.cards, { id: Pe(), title: A }] } : $)), h.value = "", x.value = null);
    }
    function G(T) {
      c.value && w(c.value, T), c.value = null, f.value = null;
    }
    return (T, A) => (l(), M(Q, {
      lang: e(i),
      dir: t.dir
    }, {
      default: p(() => [
        a("div", Wc, [
          (l(!0), r(P, null, O(u.value, ($, k) => (l(), r("section", {
            key: $.id,
            class: "flex w-72 flex-none flex-col rounded-[var(--gui-radius)] border p-3 transition-colors",
            style: F({
              background: f.value === $.id ? "var(--gui-brand-soft)" : "var(--gui-surface-2)",
              borderColor: f.value === $.id ? "var(--gui-brand)" : "var(--gui-line)"
            }),
            "aria-label": $.title,
            onDragover: he((m) => f.value = $.id, ["prevent"]),
            onDragleave: A[4] || (A[4] = (m) => f.value = null),
            onDrop: he((m) => G($.id), ["prevent"])
          }, [
            a("header", Yc, [
              a("span", {
                class: "gui-dot",
                style: F({ background: $.color ?? "var(--gui-brand)" }),
                "aria-hidden": "true"
              }, null, 4),
              a("h3", Hc, s($.title), 1),
              a("span", Jc, s(e(N)($.cards.length, e(i))), 1)
            ]),
            a("div", Xc, [
              (l(!0), r(P, null, O($.cards, (m) => {
                var b;
                return l(), r("article", {
                  key: m.id,
                  draggable: "true",
                  class: "gui-card cursor-grab p-3.5 active:cursor-grabbing",
                  style: F({ opacity: c.value === m.id ? 0.45 : 1 }),
                  onDragstart: (D) => c.value = m.id,
                  onDragend: A[0] || (A[0] = (D) => {
                    c.value = null, f.value = null;
                  })
                }, [
                  m.tag ? (l(), r("span", Zc, s(m.tag), 1)) : S("", !0),
                  a("p", ev, s(m.title), 1),
                  m.meta ? (l(), r("p", tv, s(m.meta), 1)) : S("", !0),
                  a("div", av, [
                    (b = m.assignees) != null && b.length ? (l(), M(sl, {
                      key: 0,
                      names: m.assignees,
                      size: 24,
                      max: 3
                    }, null, 8, ["names"])) : S("", !0),
                    a("span", lv, [
                      a("button", {
                        type: "button",
                        class: "gui-icon-btn",
                        style: { width: "1.7rem", height: "1.7rem" },
                        disabled: k === 0,
                        "aria-label": e(o)(`Move “${m.title}” to previous column`, `انقل «${m.title}» للعمود اللي قبله`),
                        onClick: (D) => y(m.id, -1)
                      }, [
                        g(e(He), {
                          size: 14,
                          "aria-hidden": "true",
                          class: "rtl:rotate-180"
                        })
                      ], 8, nv),
                      a("button", {
                        type: "button",
                        class: "gui-icon-btn",
                        style: { width: "1.7rem", height: "1.7rem" },
                        disabled: k === u.value.length - 1,
                        "aria-label": e(o)(`Move “${m.title}” to next column`, `انقل «${m.title}» للعمود اللي بعده`),
                        onClick: (D) => y(m.id, 1)
                      }, [
                        g(e(Je), {
                          size: 14,
                          "aria-hidden": "true",
                          class: "rtl:rotate-180"
                        })
                      ], 8, sv)
                    ])
                  ])
                ], 44, Qc);
              }), 128)),
              $.cards.length ? S("", !0) : (l(), r("p", iv, s(e(o)("Drop cards here", "اسحب كروت هنا")), 1))
            ]),
            x.value === $.id ? (l(), r("div", ov, [
              ne(a("input", {
                "onUpdate:modelValue": A[1] || (A[1] = (m) => h.value = m),
                class: "gui-input",
                placeholder: e(o)("Card title…", "عنوان الكارت…"),
                "aria-label": e(o)("New card title", "عنوان كارت جديد"),
                onKeydown: [
                  xe((m) => V($.id), ["enter"]),
                  A[2] || (A[2] = xe((m) => x.value = null, ["escape"]))
                ]
              }, null, 40, rv), [
                [re, h.value]
              ]),
              a("div", uv, [
                a("button", {
                  type: "button",
                  class: "gui-btn gui-btn-primary gui-btn-sm flex-1",
                  disabled: !h.value.trim(),
                  onClick: (m) => V($.id)
                }, s(e(o)("Add", "أضف")), 9, dv),
                a("button", {
                  type: "button",
                  class: "gui-btn gui-btn-ghost gui-btn-sm",
                  onClick: A[3] || (A[3] = (m) => x.value = null)
                }, s(e(o)("Cancel", "إلغاء")), 1)
              ])
            ])) : (l(), r("button", {
              key: 1,
              type: "button",
              class: "mt-2 inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-extrabold gui-muted transition-colors hover:opacity-80",
              onClick: (m) => x.value = $.id
            }, [
              g(e(Re), {
                size: 15,
                "aria-hidden": "true"
              }),
              z(s(e(o)("Add card", "كارت جديد")), 1)
            ], 8, cv))
          ], 44, Kc))), 128))
        ])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), gv = { class: "gui-card flex flex-col overflow-hidden" }, mv = {
  class: "flex items-center gap-3 border-b px-4 py-3",
  style: { "border-color": "var(--gui-line)" }
}, fv = { class: "min-w-0 flex-1" }, hv = { class: "truncate font-extrabold" }, pv = {
  key: 0,
  class: "truncate text-xs gui-muted"
}, bv = {
  class: "inline-flex items-center gap-1.5 text-xs font-bold",
  style: { color: "var(--gui-success)" }
}, yv = {
  key: 0,
  class: "mb-0.5 text-[11px] font-extrabold",
  style: { color: "var(--gui-brand-strong)" }
}, xv = {
  key: 1,
  class: "mt-1 text-[10px] opacity-70"
}, kv = ["aria-label"], $v = {
  class: "flex gap-1 rounded-2xl px-3.5 py-3",
  style: { background: "var(--gui-surface-2)", border: "1px solid var(--gui-line)" }
}, wv = {
  key: 0,
  class: "flex flex-wrap gap-1.5 px-4 pb-2"
}, Cv = ["onClick"], _v = ["placeholder", "aria-label"], Sv = ["disabled", "aria-label"], zv = { class: "hidden sm:inline" }, Dv = /* @__PURE__ */ W({
  __name: "Chat",
  props: /* @__PURE__ */ te({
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
  emits: /* @__PURE__ */ te(["send"], ["update:modelValue"]),
  setup(t, { emit: v }) {
    const n = t, u = se(t, "modelValue"), d = v, { lang: i, tr: o } = ee(n), c = I(""), f = I(null);
    de([() => u.value.length, () => n.typing], async () => {
      var h;
      await rt(), (h = f.value) == null || h.scrollTo({ top: f.value.scrollHeight, behavior: "smooth" });
    });
    function x(h = c.value) {
      const C = h.trim();
      C && (u.value = [...u.value, {
        id: Pe(),
        from: "me",
        text: C,
        time: new Intl.DateTimeFormat(i.value === "ar" ? "ar-EG" : "en-GB", { hour: "numeric", minute: "2-digit" }).format(/* @__PURE__ */ new Date())
      }], d("send", C), c.value = "");
    }
    return (h, C) => (l(), M(Q, {
      lang: e(i),
      dir: t.dir
    }, {
      default: p(() => [
        a("div", gv, [
          a("header", mv, [
            g(be, {
              name: t.title,
              size: 40
            }, null, 8, ["name"]),
            a("div", fv, [
              a("h3", hv, s(t.title), 1),
              t.subtitle ? (l(), r("p", pv, s(t.subtitle), 1)) : S("", !0)
            ]),
            a("span", bv, [
              C[2] || (C[2] = a("span", {
                class: "gui-dot gui-dot-pulse",
                style: { background: "var(--gui-success)", color: "var(--gui-success)" },
                "aria-hidden": "true"
              }, null, -1)),
              z(" " + s(e(o)("Online", "متصل")), 1)
            ])
          ]),
          a("div", {
            ref_key: "scroller",
            ref: f,
            class: "gui-scroll grid max-h-96 gap-2.5 overflow-y-auto p-4",
            "aria-live": "polite"
          }, [
            (l(!0), r(P, null, O(u.value, (w) => (l(), r("div", {
              key: w.id,
              class: le(["flex", w.from === "me" ? "justify-start" : "justify-end"])
            }, [
              a("div", {
                class: "max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                style: F(w.from === "me" ? { background: "var(--gui-brand)", color: "var(--gui-brand-ink)", borderEndStartRadius: ".35rem" } : { background: "var(--gui-surface-2)", border: "1px solid var(--gui-line)", borderEndEndRadius: ".35rem" })
              }, [
                w.name && w.from === "them" ? (l(), r("p", yv, s(w.name), 1)) : S("", !0),
                a("p", null, s(w.text), 1),
                w.time ? (l(), r("p", xv, s(w.time), 1)) : S("", !0)
              ], 4)
            ], 2))), 128)),
            t.typing ? (l(), r("div", {
              key: 0,
              class: "flex justify-end",
              "aria-label": e(o)("Typing…", "بيكتب…")
            }, [
              a("div", $v, [
                (l(), r(P, null, O(3, (w) => a("span", {
                  key: w,
                  class: "gui-dot gui-dot-pulse",
                  style: { background: "var(--gui-muted)", color: "var(--gui-muted)" },
                  "aria-hidden": "true"
                })), 64))
              ])
            ], 8, kv)) : S("", !0)
          ], 512),
          t.quickReplies.length ? (l(), r("div", wv, [
            (l(!0), r(P, null, O(t.quickReplies, (w) => (l(), r("button", {
              key: w,
              type: "button",
              class: "gui-chip",
              onClick: (y) => x(w)
            }, s(w), 9, Cv))), 128))
          ])) : S("", !0),
          a("form", {
            class: "flex items-center gap-2 border-t p-3",
            style: { "border-color": "var(--gui-line)" },
            onSubmit: C[1] || (C[1] = he((w) => x(), ["prevent"]))
          }, [
            ne(a("input", {
              "onUpdate:modelValue": C[0] || (C[0] = (w) => c.value = w),
              class: "gui-input flex-1",
              placeholder: e(o)("Type a message…", "اكتب رسالة…"),
              "aria-label": e(o)("Message", "الرسالة")
            }, null, 8, _v), [
              [re, c.value]
            ]),
            a("button", {
              type: "submit",
              class: "gui-btn gui-btn-primary",
              disabled: !c.value.trim(),
              "aria-label": e(o)("Send", "ابعت")
            }, [
              g(e(zt), {
                size: 16,
                "aria-hidden": "true",
                class: "rtl:-scale-x-100"
              }),
              a("span", zv, s(e(o)("Send", "ابعت")), 1)
            ], 8, Sv)
          ], 32)
        ])
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), Mv = {
  type: "button",
  class: "gui-input flex items-center gap-2 text-start gui-muted"
}, Av = { class: "flex-1" }, Ev = ["aria-label"], Vv = {
  class: "flex items-center gap-2.5 border-b px-4 py-3.5",
  style: { "border-color": "var(--gui-line)" }
}, Tv = ["placeholder", "aria-label"], qv = ["aria-label"], Rv = {
  key: 0,
  class: "px-3 py-8 text-center text-sm gui-muted"
}, Pv = { class: "gui-eyebrow px-3 pb-1 pt-2.5" }, Bv = ["aria-selected", "data-highlighted", "onMouseenter", "onClick"], Iv = { class: "flex-1" }, Fv = {
  key: 1,
  class: "text-xs gui-faint"
}, Ov = {
  class: "flex gap-4 border-t px-4 py-2.5 text-[11px] font-bold gui-muted",
  style: { "border-color": "var(--gui-line)" }
}, Uv = /* @__PURE__ */ W({
  __name: "CommandPalette",
  props: /* @__PURE__ */ te({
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
    const v = t, n = se(t, "open"), { lang: u, tr: d } = ee(v), i = I(""), o = I(0), c = I(null), f = B(() => {
      const y = i.value.trim().toLowerCase();
      return y ? v.commands.filter((V) => `${V.label} ${V.group ?? ""} ${V.keywords ?? ""}`.toLowerCase().includes(y)) : v.commands;
    }), x = B(() => {
      const y = [];
      return f.value.forEach((V, G) => {
        const T = V.group ?? d("Commands", "أوامر"), A = y.find(($) => $.name === T);
        A ? A.items.push({ cmd: V, index: G }) : y.push({ name: T, items: [{ cmd: V, index: G }] });
      }), y;
    });
    de(n, async (y) => {
      var V;
      y && (i.value = "", o.value = 0, await rt(), (V = c.value) == null || V.focus());
    }), de(i, () => o.value = 0);
    function h(y) {
      n.value = !1, y.run();
    }
    function C(y) {
      y.key === "ArrowDown" ? (y.preventDefault(), o.value = Math.min(o.value + 1, f.value.length - 1)) : y.key === "ArrowUp" ? (y.preventDefault(), o.value = Math.max(o.value - 1, 0)) : y.key === "Enter" && f.value[o.value] ? (y.preventDefault(), h(f.value[o.value])) : y.key === "Escape" && (n.value = !1);
    }
    const w = (y) => {
      (y.ctrlKey || y.metaKey) && y.key.toLowerCase() === "k" && (y.preventDefault(), n.value = !n.value);
    };
    return Zt(() => {
      v.hotkey && document.addEventListener("keydown", w);
    }), Ie(() => document.removeEventListener("keydown", w)), (y, V) => (l(), M(Q, {
      lang: e(u),
      dir: t.dir
    }, {
      default: p(() => [
        a("span", {
          onClick: V[0] || (V[0] = (G) => n.value = !0)
        }, [
          ie(y.$slots, "trigger", {}, () => [
            a("button", Mv, [
              g(e(Ge), {
                size: 16,
                "aria-hidden": "true"
              }),
              a("span", Av, s(e(d)("Search or jump to…", "دوّر أو روح لـ…")), 1),
              V[3] || (V[3] = a("span", {
                class: "gui-kbd",
                dir: "ltr"
              }, "Ctrl K", -1))
            ])
          ])
        ]),
        n.value ? (l(), r("div", {
          key: 0,
          class: "gui-overlay",
          style: { "place-items": "start center", "padding-top": "12dvh" },
          onMousedown: V[2] || (V[2] = he((G) => n.value = !1, ["self"]))
        }, [
          a("div", {
            role: "dialog",
            "aria-modal": "true",
            "aria-label": e(d)("Command palette", "لوحة الأوامر"),
            class: "gui-modal gui-scroll w-full",
            style: { "max-width": "560px" }
          }, [
            a("label", Vv, [
              g(e(Ge), {
                size: 18,
                "aria-hidden": "true",
                style: { color: "var(--gui-faint)" }
              }),
              ne(a("input", {
                ref_key: "input",
                ref: c,
                "onUpdate:modelValue": V[1] || (V[1] = (G) => i.value = G),
                class: "min-w-0 flex-1 bg-transparent font-semibold outline-none",
                placeholder: e(d)("Type a command or search…", "اكتب أمر أو دوّر…"),
                "aria-label": e(d)("Search commands", "ابحث في الأوامر"),
                onKeydown: C
              }, null, 40, Tv), [
                [re, i.value]
              ]),
              V[4] || (V[4] = a("span", { class: "gui-kbd" }, "Esc", -1))
            ]),
            a("div", {
              class: "max-h-[50dvh] overflow-y-auto p-2",
              role: "listbox",
              "aria-label": e(d)("Commands", "أوامر")
            }, [
              f.value.length ? S("", !0) : (l(), r("p", Rv, s(e(d)(`No commands match “${i.value}”`, `مفيش أوامر مطابقة لـ«${i.value}»`)), 1)),
              (l(!0), r(P, null, O(x.value, (G) => (l(), r(P, {
                key: G.name
              }, [
                a("p", Pv, s(G.name), 1),
                (l(!0), r(P, null, O(G.items, ({ cmd: T, index: A }) => (l(), r("button", {
                  key: T.id,
                  type: "button",
                  role: "option",
                  "aria-selected": o.value === A,
                  class: "gui-menu-item",
                  "data-highlighted": o.value === A || void 0,
                  onMouseenter: ($) => o.value = A,
                  onClick: ($) => h(T)
                }, [
                  T.icon ? (l(), M(ce(T.icon), {
                    key: 0,
                    size: 16,
                    "aria-hidden": "true",
                    style: { color: "var(--gui-brand)" }
                  })) : S("", !0),
                  a("span", Iv, s(T.label), 1),
                  T.hint ? (l(), r("span", Fv, s(T.hint), 1)) : S("", !0),
                  o.value === A ? (l(), M(e(Da), {
                    key: 2,
                    size: 14,
                    "aria-hidden": "true",
                    class: "gui-faint rtl:-scale-x-100"
                  })) : S("", !0)
                ], 40, Bv))), 128))
              ], 64))), 128))
            ], 8, qv),
            a("footer", Ov, [
              a("span", null, [
                V[5] || (V[5] = a("span", { class: "gui-kbd" }, "↑↓", -1)),
                z(" " + s(e(d)("move", "تنقّل")), 1)
              ]),
              a("span", null, [
                V[6] || (V[6] = a("span", { class: "gui-kbd" }, "Enter", -1)),
                z(" " + s(e(d)("run", "نفّذ")), 1)
              ]),
              a("span", null, [
                V[7] || (V[7] = a("span", { class: "gui-kbd" }, "Esc", -1)),
                z(" " + s(e(d)("close", "اقفل")), 1)
              ])
            ])
          ], 8, Ev)
        ], 32)) : S("", !0)
      ]),
      _: 3
    }, 8, ["lang", "dir"]));
  }
}), jv = { class: "grid gap-5" }, Gv = { class: "flex justify-center" }, Lv = { class: "grid items-stretch gap-4 md:grid-cols-3" }, Nv = {
  key: 0,
  class: "absolute -top-3 start-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold rtl:translate-x-1/2",
  style: { background: "var(--gui-accent)", color: "var(--gui-accent-ink)" }
}, Wv = { class: "text-lg font-extrabold" }, Kv = {
  key: 0,
  class: "text-[13px] gui-muted"
}, Yv = { class: "flex items-baseline gap-1.5" }, Hv = { class: "gui-num text-[32px] font-extrabold leading-none" }, Jv = { class: "text-sm font-bold gui-muted" }, Xv = {
  class: "grid gap-2 text-sm",
  style: { "list-style": "none", margin: "0", padding: "0" }
}, Qv = /* @__PURE__ */ W({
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
    const n = t, u = v, { lang: d, tr: i } = ee(n), o = I("monthly");
    return (c, f) => (l(), M(Q, {
      lang: e(d),
      dir: t.dir
    }, {
      default: p(() => [
        a("div", jv, [
          a("div", Gv, [
            g(vt, {
              modelValue: o.value,
              "onUpdate:modelValue": f[0] || (f[0] = (x) => o.value = x),
              label: e(i)("Billing period", "فترة الدفع"),
              options: [
                { value: "monthly", label: e(i)("Monthly", "شهري") },
                { value: "yearly", label: e(i)("Yearly — save ~17%", "سنوي — وفّر ~١٧٪") }
              ]
            }, null, 8, ["modelValue", "label", "options"])
          ]),
          a("div", Lv, [
            (l(!0), r(P, null, O(t.plans, (x) => (l(), r("article", {
              key: x.name,
              class: le(["gui-card relative grid gap-4 p-6", x.featured && "md:-translate-y-2"]),
              style: F(x.featured ? { borderColor: "var(--gui-brand)", borderWidth: "2px", boxShadow: "var(--gui-shadow-lg)" } : void 0)
            }, [
              x.featured ? (l(), r("span", Nv, [
                g(e(Ma), {
                  size: 13,
                  "aria-hidden": "true"
                }),
                z(s(e(i)("Most popular", "الأكثر اختيارًا")), 1)
              ])) : S("", !0),
              a("div", null, [
                a("h3", Wv, s(x.name), 1),
                x.blurb ? (l(), r("p", Kv, s(x.blurb), 1)) : S("", !0)
              ]),
              a("p", Yv, [
                a("strong", Hv, s(e(ae)(o.value === "yearly" ? x.yearly : x.monthly, e(d), t.currency)), 1),
                a("span", Jv, s(o.value === "yearly" ? e(i)("/ year", "/ سنة") : e(i)("/ month", "/ شهر")), 1)
              ]),
              a("ul", Xv, [
                (l(!0), r(P, null, O(x.features, (h) => (l(), r("li", {
                  key: h.label,
                  class: le(["flex items-center gap-2", !h.included && "gui-faint"])
                }, [
                  h.included ? (l(), M(e(Te), {
                    key: 0,
                    size: 16,
                    "aria-hidden": "true",
                    style: { color: "var(--gui-success)" }
                  })) : (l(), M(e(me), {
                    key: 1,
                    size: 16,
                    "aria-hidden": "true"
                  })),
                  a("span", {
                    style: F(h.included ? void 0 : { textDecoration: "line-through" })
                  }, s(h.label), 5)
                ], 2))), 128))
              ]),
              g(Y, {
                variant: x.featured ? "primary" : "ghost",
                class: "mt-auto w-full",
                onClick: (h) => u("choose", x, o.value === "yearly")
              }, {
                default: p(() => [
                  z(s(x.cta), 1)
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
}), Zv = { class: "text-base font-extrabold" }, eg = { class: "max-w-sm text-sm gui-muted" }, tg = {
  key: 0,
  class: "mt-2"
}, Cg = /* @__PURE__ */ W({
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
    const v = t, { lang: n, tr: u } = ee(v), d = B(() => ({
      inbox: {
        icon: kt,
        bg: "var(--gui-accent-soft)",
        fg: "var(--gui-accent)",
        title: u("Nothing here yet", "لسه مفيش حاجة هنا"),
        hint: u("When something arrives, it will show up here.", "أول ما يوصل حاجة هتظهر هنا.")
      },
      search: {
        icon: Ea,
        bg: "var(--gui-info-soft)",
        fg: "var(--gui-info)",
        title: u("No matches", "مفيش نتائج مطابقة"),
        hint: u("Try a different search or clear the filters.", "جرّب بحث تاني أو امسح الفلاتر.")
      },
      error: {
        icon: Aa,
        bg: "var(--gui-danger-soft)",
        fg: "var(--gui-danger)",
        title: u("Something went wrong", "حصلت مشكلة"),
        hint: u("We couldn't load this. Try again in a moment.", "معرفناش نحمّل البيانات. حاول تاني بعد شوية.")
      },
      success: {
        icon: _e,
        bg: "var(--gui-success-soft)",
        fg: "var(--gui-success)",
        title: u("All done", "كله تمام"),
        hint: u("Nothing left waiting on you.", "مفيش حاجة مستنياك.")
      }
    })[v.variant]);
    return (i, o) => (l(), M(Q, {
      lang: e(n),
      dir: t.dir
    }, {
      default: p(() => [
        a("div", {
          class: le(["grid place-items-center gap-2 px-4 text-center", t.compact ? "py-6" : "py-12"])
        }, [
          a("span", {
            class: "gui-pop grid place-items-center rounded-full",
            style: F({ width: t.compact ? "48px" : "64px", height: t.compact ? "48px" : "64px", background: d.value.bg, color: d.value.fg })
          }, [
            (l(), M(ce(d.value.icon), {
              size: t.compact ? 22 : 28,
              "aria-hidden": "true"
            }, null, 8, ["size"]))
          ], 4),
          a("p", Zv, s(t.title ?? d.value.title), 1),
          a("p", eg, s(t.hint ?? d.value.hint), 1),
          i.$slots.action ? (l(), r("div", tg, [
            ie(i.$slots, "action")
          ])) : S("", !0)
        ], 2)
      ]),
      _: 3
    }, 8, ["lang", "dir"]));
  }
}), ag = ["aria-label"], lg = {
  key: 0,
  class: "grid gap-2.5"
}, ng = {
  key: 1,
  class: "gui-card grid gap-3 p-5"
}, sg = {
  key: 2,
  class: "gui-card grid gap-2.5 p-5"
}, ig = {
  key: 3,
  class: "grid gap-2.5"
}, og = { class: "grid flex-1 gap-1.5" }, rg = /* @__PURE__ */ W({
  __name: "Skeleton",
  props: {
    lang: {},
    locale: {},
    dir: {},
    variant: { default: "lines" },
    rows: { default: 4 }
  },
  setup(t) {
    const v = t, { lang: n, tr: u } = ee(v);
    return (d, i) => (l(), M(Q, {
      lang: e(n),
      dir: t.dir
    }, {
      default: p(() => [
        a("div", {
          "aria-busy": "true",
          role: "status",
          "aria-label": e(u)("Loading…", "جاري التحميل…")
        }, [
          t.variant === "lines" ? (l(), r("div", lg, [
            (l(!0), r(P, null, O(t.rows, (o) => (l(), r("div", {
              key: o,
              class: "gui-skeleton",
              style: F({ height: "14px", width: `${92 - (o - 1) * 13}%` })
            }, null, 4))), 128))
          ])) : t.variant === "card" ? (l(), r("div", ng, [...i[0] || (i[0] = [
            a("div", {
              class: "gui-skeleton",
              style: { height: "150px" }
            }, null, -1),
            a("div", {
              class: "gui-skeleton",
              style: { height: "16px", width: "65%" }
            }, null, -1),
            a("div", {
              class: "gui-skeleton",
              style: { height: "13px", width: "45%" }
            }, null, -1),
            a("div", {
              class: "gui-skeleton",
              style: { height: "38px", width: "40%", "border-radius": "999px" }
            }, null, -1)
          ])])) : t.variant === "stat" ? (l(), r("div", sg, [...i[1] || (i[1] = [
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
          ])])) : (l(), r("div", ig, [
            (l(!0), r(P, null, O(t.rows, (o) => (l(), r("div", {
              key: o,
              class: "flex items-center gap-3",
              style: F({ opacity: 1 - (o - 1) * 0.14 })
            }, [
              i[2] || (i[2] = a("div", {
                class: "gui-skeleton",
                style: { width: "36px", height: "36px", "border-radius": "50%" }
              }, null, -1)),
              a("div", og, [
                a("div", {
                  class: "gui-skeleton",
                  style: F({ height: "13px", width: `${60 - (o - 1) * 6}%` })
                }, null, 4),
                a("div", {
                  class: "gui-skeleton",
                  style: F({ height: "11px", width: `${36 - (o - 1) * 4}%` })
                }, null, 4)
              ]),
              i[3] || (i[3] = a("div", {
                class: "gui-skeleton",
                style: { height: "22px", width: "72px", "border-radius": "999px" }
              }, null, -1)),
              i[4] || (i[4] = a("div", {
                class: "gui-skeleton hidden sm:block",
                style: { height: "14px", width: "64px" }
              }, null, -1))
            ], 4))), 128))
          ]))
        ], 8, ag)
      ]),
      _: 1
    }, 8, ["lang", "dir"]));
  }
}), ug = {
  GuiRoot: Q,
  GuiButton: Y,
  GuiCard: $e,
  GuiField: ve,
  GuiInput: Ja,
  GuiCheckbox: ye,
  GuiSwitch: lt,
  ResourceTable: Pn,
  FilterBar: ys,
  SavedViews: Os,
  BulkActions: Qs,
  RowDrawer: so,
  ResourceForm: Wr,
  AsyncSelect: It,
  DateRange: Ot,
  MoneyField: st,
  PhoneField: Ft,
  ErrorSummary: Ye,
  ConfirmAction: qu,
  ApprovalCard: nd,
  ActivityTimeline: Bt,
  StatusBadge: ke,
  StatusSelect: Ke,
  ExportMenu: Dd,
  StatCard: qd,
  Chart: ac,
  Calendar: vc,
  Tabs: fc,
  Accordion: kc,
  Avatar: Ut,
  AvatarStack: wc,
  ProgressRing: Mc,
  ProgressBar: qc,
  Stepper: Ic,
  ToastViewport: Nc,
  Kanban: vv,
  Chat: Dv,
  CommandPalette: Uv,
  Pricing: Qv,
  Skeleton: rg
}, _g = {
  install(t) {
    for (const [v, n] of Object.entries(ug))
      t.component(v, n);
  }
};
export {
  kc as Accordion,
  Bt as ActivityTimeline,
  nd as ApprovalCard,
  Pt as AsyncBoundary,
  It as AsyncSelect,
  Ut as Avatar,
  wc as AvatarStack,
  Qs as BulkActions,
  Ze as CURRENCIES,
  vc as Calendar,
  ac as Chart,
  Dv as Chat,
  Uv as CommandPalette,
  qu as ConfirmAction,
  ot as DATE_PRESETS,
  bi as DEMO_ACTIVITY,
  ld as DEMO_APPROVAL,
  wo as DEMO_CUSTOMERS,
  it as DEMO_ERRORS,
  ct as DEMO_ORDERS,
  Fs as DEMO_VIEWS,
  Ot as DateRange,
  xg as DateRangeSummary,
  pt as EMPTY_FILTERS,
  yt as EMPTY_ORDER_FORM,
  fl as EmptyState,
  xl as ErrorState,
  Ye as ErrorSummary,
  kg as ErrorSummaryDemo,
  Dd as ExportMenu,
  Cg as ExtrasEmptyState,
  ys as FilterBar,
  _g as GridUiVue,
  be as GuiAvatar,
  sl as GuiAvatarStack,
  Y as GuiButton,
  $e as GuiCard,
  ye as GuiCheckbox,
  Tl as GuiDrawer,
  Ve as GuiDropdown,
  ve as GuiField,
  Ee as GuiIconButton,
  Ja as GuiInput,
  ge as GuiMenuItem,
  nt as GuiModal,
  Qe as GuiProgressBar,
  Q as GuiRoot,
  bg as GuiSelect,
  yg as GuiSpinner,
  lt as GuiSwitch,
  pg as GuiTextarea,
  vv as Kanban,
  ul as LoadingState,
  st as MoneyField,
  Ta as OPERATORS,
  Ft as PhoneField,
  Qv as Pricing,
  qc as ProgressBar,
  Mc as ProgressRing,
  Wr as ResourceForm,
  Pn as ResourceTable,
  so as RowDrawer,
  pe as STATUS_META,
  Os as SavedViews,
  vt as SegmentedControl,
  rg as Skeleton,
  qd as StatCard,
  ke as StatusBadge,
  $g as StatusBadgeShowcase,
  Ke as StatusSelect,
  Ic as Stepper,
  fc as Tabs,
  ze as ToastStack,
  Nc as ToastViewport,
  Pa as amountInWordsAr,
  mg as cn,
  bs as countActiveFilters,
  _g as default,
  Co as demoFetcher,
  gg as dirFor,
  Le as download,
  Ce as fmtDate,
  ae as fmtMoney,
  N as fmtNum,
  Ra as formatEgyptianPhone,
  Rt as hueFrom,
  qt as initials,
  at as isValidEgyptianPhone,
  Be as normalizeEgyptianPhone,
  qa as operatorOf,
  Ba as parseAmount,
  hg as parseCsv,
  Tt as relTime,
  fg as soft,
  Ae as t,
  tt as toCsv,
  Fe as toInternational,
  Pe as uid,
  Va as useDebounced,
  ee as useLang,
  dt as useOutsideClose,
  wg as useToast,
  Se as useToasts
};
