<script lang="ts">
/**
 * TableSuite — six professional, purpose-built tables in one block.
 *
 *   <TableSuite kind="orders" />     fulfilment + payment, separately
 *   <TableSuite kind="employees" />  attendance today + performance
 *   <TableSuite kind="products" />   image tiles, stock health, sales
 *   <TableSuite kind="finance" />    debit / credit / running balance
 *   <TableSuite kind="editable" />   inline editing, validation, save/undo
 *   <TableSuite kind="tree" />       expandable hierarchy (accounts/sections)
 *
 * Every kind ships with tolerant Arabic search (ة/ه، ي/ى، الهمزات، التشكيل،
 * الأرقام العربية), filter chips with counts, sortable columns, row
 * selection with bulk actions, loading/empty/error states, pagination,
 * keyboard navigation, and Arabic RTL (default) / English LTR.
 * Demo rows are fictional Egyptian data; pass `rows` to use your own.
 */
export type TableSuiteKind =
  | "orders" | "employees" | "products" | "finance" | "editable" | "tree";

export interface TableSuiteOrderRow {
  id: string; customer: string; customerEn?: string; phone: string; city: string; cityEn?: string;
  items: number; date: string; total: number; channel?: string;
  fulfilment: "new" | "processing" | "shipped" | "delivered" | "cancelled";
  payment: "paid" | "pending" | "partial" | "overdue";
}
export interface TableSuiteEmployeeRow {
  id: string; name: string; nameEn?: string; role: string; roleEn?: string;
  dept: string; deptEn?: string; today: "present" | "late" | "remote" | "leave" | "absent";
  checkIn?: string; attendanceRate: number; performance: number; overtimeHours: number;
}
export interface TableSuiteProductRow {
  id: string; name: string; nameEn?: string; sku: string;
  category: string; categoryEn?: string; price: number; stock: number; capacity: number;
  sold: number; status: "active" | "draft" | "archived";
}
export interface TableSuiteFinanceRow {
  id: string; date: string; ref: string; account: string; accountEn?: string;
  description: string; descriptionEn?: string; debit: number; credit: number;
  reconciled: boolean;
}
export interface TableSuiteEditableRow {
  id: string; name: string; nameEn?: string; category: string; categoryEn?: string;
  qty: number; price: number; discount: number;
}
export interface TableSuiteTreeRow {
  id: string; parentId?: string | null; name: string; nameEn?: string; code: string;
  type: string; typeEn?: string; count: number; amount: number;
  status: "active" | "draft" | "archived";
}
export type TableSuiteRow =
  | TableSuiteOrderRow | TableSuiteEmployeeRow | TableSuiteProductRow
  | TableSuiteFinanceRow | TableSuiteEditableRow | TableSuiteTreeRow;
</script>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import {
  ArrowDown, ArrowUp, ArrowUpDown, BookOpen, Check, ChevronDown, ChevronLeft,
  ChevronRight, ChevronsDownUp, ChevronsUpDown, Coffee, Copy, Download,
  Headphones, Landmark, ListTree, Package, PencilLine, Plus, Save, Search,
  Shirt, ShoppingBag, Sparkles, Trash2, Undo2, Users, Watch, X,
  type LucideIcon,
} from "lucide-vue-next";
import GuiRoot from "./primitives/GuiRoot.vue";
import GuiCard from "./primitives/GuiCard.vue";
import GuiButton from "./primitives/GuiButton.vue";
import GuiCheckbox from "./primitives/GuiCheckbox.vue";
import GuiAvatar from "./primitives/GuiAvatar.vue";
import GuiIconButton from "./primitives/GuiIconButton.vue";
import GuiProgressBar from "./primitives/GuiProgressBar.vue";
import AsyncBoundary from "./primitives/AsyncBoundary.vue";
import ToastStack from "./primitives/ToastStack.vue";
import StatusBadge from "./StatusBadge.vue";
import {
  download, fmtDate, fmtMoney, fmtNum, fmtPct, hueFrom, parseAmount, toCsv,
  useLang, useToasts, type AsyncState, type GuiCommonProps, type StatusKey, type StatusTone,
} from "../lib/utils";

const props = withDefaults(
  defineProps<GuiCommonProps & {
    kind?: TableSuiteKind;
    rows?: TableSuiteRow[];
    state?: AsyncState;
    title?: string;
    subtitle?: string;
    pageSize?: number;
    searchable?: boolean;
    selectable?: boolean;
  }>(),
  { kind: "orders", state: "ready", pageSize: 6, searchable: true, selectable: true },
);
/** v-model:selected = selected row ids. */
const selected = defineModel<Array<string | number>>("selected", { default: () => [] });
const emit = defineEmits<{
  rowClick: [row: TableSuiteRow];
  bulkAction: [action: string, ids: Array<string | number>];
  /** Editable kind: fired on a valid save with the full updated rows. */
  save: [rows: TableSuiteEditableRow[]];
  add: [];
  retry: [];
}>();
const { lang, dir, tr } = useLang(props);
const { toasts, push, dismiss } = useToasts();

/* ------------------------------------------------------------------ types */
interface Row {
  id: string; parentId?: string | null;
  [key: string]: unknown;
}
interface Column { key: string; en: string; ar: string; align?: "start" | "end" | "center"; sortable?: boolean }
interface FilterOpt { key: string; en: string; ar: string }

/* ------------------------------------------------------------- demo data */
/* Fictional Egyptian demo rows — replace via the `rows` prop. */
const DEMO: Record<TableSuiteKind, Row[]> = {
  orders: [
    { id: "ORD-1042", customer: "أحمد الشاذلي", customerEn: "Ahmed El-Shazly", phone: "0100 123 4567", city: "القاهرة", cityEn: "Cairo", items: 3, date: "2026-12-15", total: 4850, channel: "المتجر", fulfilment: "processing", payment: "paid" },
    { id: "ORD-1041", customer: "سارة محمود", customerEn: "Sara Mahmoud", phone: "0111 987 6543", city: "الجيزة", cityEn: "Giza", items: 1, date: "2026-12-15", total: 1290, channel: "واتساب", fulfilment: "new", payment: "pending" },
    { id: "ORD-1040", customer: "محمود عبد الرحمن", customerEn: "Mahmoud Abdelrahman", phone: "0122 555 0184", city: "الإسكندرية", cityEn: "Alexandria", items: 8, date: "2026-12-14", total: 12750, channel: "المتجر", fulfilment: "processing", payment: "partial" },
    { id: "ORD-1039", customer: "نورهان خالد", customerEn: "Nourhan Khaled", phone: "0155 321 7788", city: "المنصورة", cityEn: "Mansoura", items: 2, date: "2026-12-12", total: 640, channel: "انستجرام", fulfilment: "shipped", payment: "overdue" },
    { id: "ORD-1038", customer: "كريم سامي", customerEn: "Karim Samy", phone: "0109 876 1122", city: "طنطا", cityEn: "Tanta", items: 4, date: "2026-12-13", total: 3320, channel: "المتجر", fulfilment: "shipped", payment: "paid" },
    { id: "ORD-1037", customer: "هبة الله مصطفى", customerEn: "Hebatullah Mostafa", phone: "0114 222 9900", city: "أسيوط", cityEn: "Assiut", items: 2, date: "2026-12-11", total: 2100, channel: "واتساب", fulfilment: "new", payment: "partial" },
    { id: "ORD-1036", customer: "عمر فاروق", customerEn: "Omar Farouk", phone: "0127 654 3321", city: "القاهرة", cityEn: "Cairo", items: 1, date: "2026-12-10", total: 899, channel: "المتجر", fulfilment: "delivered", payment: "paid" },
    { id: "ORD-1035", customer: "ريم أشرف", customerEn: "Reem Ashraf", phone: "0106 111 4455", city: "الزقازيق", cityEn: "Zagazig", items: 5, date: "2026-12-10", total: 5640, channel: "انستجرام", fulfilment: "delivered", payment: "paid" },
    { id: "ORD-1034", customer: "يوسف ناصر", customerEn: "Youssef Nasser", phone: "0150 999 8877", city: "الإسماعيلية", cityEn: "Ismailia", items: 2, date: "2026-12-09", total: 1750, channel: "المتجر", fulfilment: "cancelled", payment: "pending" },
    { id: "ORD-1033", customer: "منى حسان", customerEn: "Mona Hassan", phone: "0112 333 2211", city: "بنها", cityEn: "Benha", items: 1, date: "2026-12-16", total: 980, channel: "واتساب", fulfilment: "new", payment: "pending" },
    { id: "ORD-1032", customer: "طارق عزيز", customerEn: "Tarek Aziz", phone: "0103 777 6655", city: "الفيوم", cityEn: "Fayoum", items: 6, date: "2026-12-14", total: 7410, channel: "المتجر", fulfilment: "processing", payment: "paid" },
    { id: "ORD-1031", customer: "دينا وليد", customerEn: "Dina Walid", phone: "0128 444 1100", city: "بورسعيد", cityEn: "Port Said", items: 3, date: "2026-12-08", total: 2600, channel: "انستجرام", fulfilment: "delivered", payment: "paid" },
  ],
  employees: [
    { id: "EMP-01", name: "أحمد الشاذلي", nameEn: "Ahmed El-Shazly", role: "مطوّر Laravel أول", roleEn: "Senior Laravel Developer", dept: "الهندسة", deptEn: "Engineering", today: "present", checkIn: "09:02", attendanceRate: 96, performance: 92, overtimeHours: 6 },
    { id: "EMP-02", name: "سارة محمود", nameEn: "Sara Mahmoud", role: "مصممة UI/UX", roleEn: "UI/UX Designer", dept: "التصميم", deptEn: "Design", today: "remote", checkIn: "09:15", attendanceRate: 98, performance: 95, overtimeHours: 2 },
    { id: "EMP-03", name: "محمود عبد الرحمن", nameEn: "Mahmoud Abdelrahman", role: "محاسب", roleEn: "Accountant", dept: "المالية", deptEn: "Finance", today: "late", checkIn: "10:24", attendanceRate: 84, performance: 78, overtimeHours: 9 },
    { id: "EMP-04", name: "نورهان خالد", nameEn: "Nourhan Khaled", role: "خدمة عملاء", roleEn: "Customer Support", dept: "الدعم", deptEn: "Support", today: "present", checkIn: "08:47", attendanceRate: 100, performance: 88, overtimeHours: 4 },
    { id: "EMP-05", name: "كريم سامي", nameEn: "Karim Samy", role: "مسؤول مبيعات", roleEn: "Sales Lead", dept: "المبيعات", deptEn: "Sales", today: "present", checkIn: "09:00", attendanceRate: 91, performance: 97, overtimeHours: 12 },
    { id: "EMP-06", name: "هبة الله مصطفى", nameEn: "Hebatullah Mostafa", role: "مطوّرة واجهات", roleEn: "Frontend Developer", dept: "الهندسة", deptEn: "Engineering", today: "leave", attendanceRate: 89, performance: 90, overtimeHours: 0 },
    { id: "EMP-07", name: "عمر فاروق", nameEn: "Omar Farouk", role: "أمين مخزن", roleEn: "Warehouse Keeper", dept: "العمليات", deptEn: "Operations", today: "present", checkIn: "08:30", attendanceRate: 94, performance: 82, overtimeHours: 8 },
    { id: "EMP-08", name: "ريم أشرف", nameEn: "Reem Ashraf", role: "كاتبة محتوى", roleEn: "Content Writer", dept: "التسويق", deptEn: "Marketing", today: "remote", checkIn: "10:05", attendanceRate: 93, performance: 86, overtimeHours: 1 },
    { id: "EMP-09", name: "يوسف ناصر", nameEn: "Youssef Nasser", role: "مندوب توصيل", roleEn: "Delivery Courier", dept: "العمليات", deptEn: "Operations", today: "absent", attendanceRate: 76, performance: 64, overtimeHours: 3 },
    { id: "EMP-10", name: "منى حسان", nameEn: "Mona Hassan", role: "موارد بشرية", roleEn: "HR Specialist", dept: "الموارد البشرية", deptEn: "People", today: "present", checkIn: "08:55", attendanceRate: 99, performance: 94, overtimeHours: 5 },
    { id: "EMP-11", name: "طارق عزيز", nameEn: "Tarek Aziz", role: "مهندس جودة", roleEn: "QA Engineer", dept: "الهندسة", deptEn: "Engineering", today: "late", checkIn: "09:41", attendanceRate: 87, performance: 81, overtimeHours: 7 },
    { id: "EMP-12", name: "دينا وليد", nameEn: "Dina Walid", role: "مديرة حسابات", roleEn: "Account Manager", dept: "المبيعات", deptEn: "Sales", today: "present", checkIn: "09:10", attendanceRate: 95, performance: 91, overtimeHours: 10 },
  ],
  products: [
    { id: "PRD-01", name: "قميص كتان صيفي", nameEn: "Summer Linen Shirt", sku: "SH-LIN-01", category: "ملابس", categoryEn: "Apparel", price: 749, stock: 42, capacity: 60, sold: 318, status: "active" },
    { id: "PRD-02", name: "سماعات بلوتوث بلس", nameEn: "Bluetooth Headphones Plus", sku: "EL-HDP-02", category: "إلكترونيات", categoryEn: "Electronics", price: 1899, stock: 8, capacity: 50, sold: 542, status: "active" },
    { id: "PRD-03", name: "بن مختص إثيوبي ٥٠٠جم", nameEn: "Ethiopian Specialty Coffee 500g", sku: "GR-COF-03", category: "بقالة", categoryEn: "Grocery", price: 420, stock: 120, capacity: 150, sold: 860, status: "active" },
    { id: "PRD-04", name: "ساعة جلد كلاسيك", nameEn: "Classic Leather Watch", sku: "AC-WAT-04", category: "إكسسوارات", categoryEn: "Accessories", price: 2450, stock: 0, capacity: 30, sold: 129, status: "active" },
    { id: "PRD-05", name: "كتاب تعلّم Laravel", nameEn: "Learn Laravel Book", sku: "BK-LAR-05", category: "كتب", categoryEn: "Books", price: 350, stock: 75, capacity: 100, sold: 204, status: "active" },
    { id: "PRD-06", name: "عطر عود ملكي", nameEn: "Royal Oud Perfume", sku: "BT-OUD-06", category: "عطور", categoryEn: "Perfume", price: 1650, stock: 23, capacity: 40, sold: 411, status: "active" },
    { id: "PRD-07", name: "حذاء جري خفيف", nameEn: "Lightweight Running Shoes", sku: "SH-RUN-07", category: "ملابس", categoryEn: "Apparel", price: 2199, stock: 15, capacity: 45, sold: 276, status: "active" },
    { id: "PRD-08", name: "ماكينة إسبريسو منزلية", nameEn: "Home Espresso Machine", sku: "EL-ESP-08", category: "إلكترونيات", categoryEn: "Electronics", price: 12499, stock: 5, capacity: 20, sold: 63, status: "active" },
    { id: "PRD-09", name: "شنطة ظهر جلد طبيعي", nameEn: "Genuine Leather Backpack", sku: "AC-BAG-09", category: "إكسسوارات", categoryEn: "Accessories", price: 3200, stock: 18, capacity: 35, sold: 97, status: "draft" },
    { id: "PRD-10", name: "زيت أرغان للشعر", nameEn: "Argan Hair Oil", sku: "BT-ARG-10", category: "عطور", categoryEn: "Perfume", price: 299, stock: 210, capacity: 250, sold: 1240, status: "active" },
    { id: "PRD-11", name: "تمر سكري فاخر ١كجم", nameEn: "Premium Sukkari Dates 1kg", sku: "GR-DAT-11", category: "بقالة", categoryEn: "Grocery", price: 385, stock: 64, capacity: 80, sold: 733, status: "active" },
    { id: "PRD-12", name: "لوحة مفاتيح ميكانيكية", nameEn: "Mechanical Keyboard", sku: "EL-KBD-12", category: "إلكترونيات", categoryEn: "Electronics", price: 2750, stock: 31, capacity: 40, sold: 188, status: "archived" },
  ],
  finance: [
    { id: "JV-101", date: "2026-12-01", ref: "INV-2201", account: "العملاء", accountEn: "Accounts Receivable", description: "فاتورة مبيعات — شركة النيل للتجارة", descriptionEn: "Sales invoice — Nile Trading Co.", debit: 48500, credit: 0, reconciled: true },
    { id: "JV-102", date: "2026-12-02", ref: "PAY-118", account: "البنك الأهلي", accountEn: "National Bank", description: "تحصيل من العميل بشيك", descriptionEn: "Cheque collection from customer", debit: 0, credit: 48500, reconciled: true },
    { id: "JV-103", date: "2026-12-03", ref: "EXP-77", account: "مصروفات تشغيل", accountEn: "Operating Expenses", description: "إيجار مقر مدينة نصر", descriptionEn: "Nasr City office rent", debit: 18000, credit: 0, reconciled: true },
    { id: "JV-104", date: "2026-12-04", ref: "INV-2202", account: "العملاء", accountEn: "Accounts Receivable", description: "فاتورة مبيعات — متجر الدلتا", descriptionEn: "Sales invoice — Delta Store", debit: 12750, credit: 0, reconciled: false },
    { id: "JV-105", date: "2026-12-05", ref: "PUR-310", account: "الموردون", accountEn: "Accounts Payable", description: "شراء بضاعة — مصنع العاشر", descriptionEn: "Goods purchase — 10th of Ramadan factory", debit: 0, credit: 32000, reconciled: true },
    { id: "JV-106", date: "2026-12-07", ref: "PAY-119", account: "الخزينة", accountEn: "Cash", description: "سداد جزء من مستحقات المورد", descriptionEn: "Partial supplier payment", debit: 20000, credit: 0, reconciled: false },
    { id: "JV-107", date: "2026-12-08", ref: "INV-2203", account: "العملاء", accountEn: "Accounts Receivable", description: "فاتورة مبيعات — صيدليات الشفاء", descriptionEn: "Sales invoice — El-Shifa Pharmacies", debit: 9640, credit: 0, reconciled: false },
    { id: "JV-108", date: "2026-12-09", ref: "EXP-78", account: "مصروفات تشغيل", accountEn: "Operating Expenses", description: "كهرباء وإنترنت", descriptionEn: "Electricity & internet", debit: 3250, credit: 0, reconciled: true },
    { id: "JV-109", date: "2026-12-10", ref: "PAY-120", account: "البنك الأهلي", accountEn: "National Bank", description: "تحويل وارد — فودافون كاش", descriptionEn: "Incoming transfer — Vodafone Cash", debit: 0, credit: 6400, reconciled: true },
    { id: "JV-110", date: "2026-12-11", ref: "SAL-12", account: "الرواتب", accountEn: "Salaries", description: "رواتب شهر ديسمبر", descriptionEn: "December salaries", debit: 68500, credit: 0, reconciled: false },
    { id: "JV-111", date: "2026-12-13", ref: "INV-2204", account: "العملاء", accountEn: "Accounts Receivable", description: "فاتورة مبيعات — مكتبة الأهرام", descriptionEn: "Sales invoice — Al-Ahram Bookstore", debit: 22100, credit: 0, reconciled: false },
    { id: "JV-112", date: "2026-12-14", ref: "TAX-09", account: "الضرائب", accountEn: "Taxes", description: "ضريبة قيمة مضافة مستحقة", descriptionEn: "VAT payable", debit: 0, credit: 9130, reconciled: false },
  ],
  editable: [
    { id: "ITM-01", name: "قميص كتان صيفي", nameEn: "Summer Linen Shirt", category: "ملابس", categoryEn: "Apparel", qty: 12, price: 749, discount: 10 },
    { id: "ITM-02", name: "سماعات بلوتوث بلس", nameEn: "Bluetooth Headphones Plus", category: "إلكترونيات", categoryEn: "Electronics", qty: 4, price: 1899, discount: 0 },
    { id: "ITM-03", name: "بن مختص إثيوبي", nameEn: "Ethiopian Specialty Coffee", category: "بقالة", categoryEn: "Grocery", qty: 30, price: 420, discount: 5 },
    { id: "ITM-04", name: "عطر عود ملكي", nameEn: "Royal Oud Perfume", category: "عطور", categoryEn: "Perfume", qty: 6, price: 1650, discount: 15 },
    { id: "ITM-05", name: "كتاب تعلّم Laravel", nameEn: "Learn Laravel Book", category: "كتب", categoryEn: "Books", qty: 20, price: 350, discount: 0 },
    { id: "ITM-06", name: "ساعة جلد كلاسيك", nameEn: "Classic Leather Watch", category: "إكسسوارات", categoryEn: "Accessories", qty: 3, price: 2450, discount: 20 },
    { id: "ITM-07", name: "حذاء جري خفيف", nameEn: "Lightweight Running Shoes", category: "ملابس", categoryEn: "Apparel", qty: 9, price: 2199, discount: 10 },
    { id: "ITM-08", name: "زيت أرغان للشعر", nameEn: "Argan Hair Oil", category: "عطور", categoryEn: "Perfume", qty: 48, price: 299, discount: 0 },
    { id: "ITM-09", name: "تمر سكري فاخر", nameEn: "Premium Sukkari Dates", category: "بقالة", categoryEn: "Grocery", qty: 25, price: 385, discount: 8 },
    { id: "ITM-10", name: "لوحة مفاتيح ميكانيكية", nameEn: "Mechanical Keyboard", category: "إلكترونيات", categoryEn: "Electronics", qty: 7, price: 2750, discount: 12 },
  ],
  tree: [
    { id: "T-1000", parentId: null, name: "الأصول", nameEn: "Assets", code: "1000", type: "رئيسي", typeEn: "Header", count: 4, amount: 1250000, status: "active" },
    { id: "T-1100", parentId: "T-1000", name: "الأصول المتداولة", nameEn: "Current Assets", code: "1100", type: "فرعي", typeEn: "Sub-header", count: 3, amount: 860000, status: "active" },
    { id: "T-1110", parentId: "T-1100", name: "الخزينة", nameEn: "Cash on Hand", code: "1110", type: "حساب", typeEn: "Account", count: 128, amount: 145000, status: "active" },
    { id: "T-1120", parentId: "T-1100", name: "البنك الأهلي المصري", nameEn: "National Bank of Egypt", code: "1120", type: "حساب", typeEn: "Account", count: 342, amount: 520000, status: "active" },
    { id: "T-1130", parentId: "T-1100", name: "العملاء", nameEn: "Accounts Receivable", code: "1130", type: "حساب", typeEn: "Account", count: 96, amount: 195000, status: "active" },
    { id: "T-1200", parentId: "T-1000", name: "الأصول الثابتة", nameEn: "Fixed Assets", code: "1200", type: "فرعي", typeEn: "Sub-header", count: 2, amount: 390000, status: "active" },
    { id: "T-1210", parentId: "T-1200", name: "أثاث ومعدات المكتب", nameEn: "Office Furniture & Equipment", code: "1210", type: "حساب", typeEn: "Account", count: 44, amount: 260000, status: "active" },
    { id: "T-1220", parentId: "T-1200", name: "أجهزة كمبيوتر", nameEn: "Computers", code: "1220", type: "حساب", typeEn: "Account", count: 31, amount: 130000, status: "draft" },
    { id: "T-2000", parentId: null, name: "الخصوم", nameEn: "Liabilities", code: "2000", type: "رئيسي", typeEn: "Header", count: 3, amount: 480000, status: "active" },
    { id: "T-2100", parentId: "T-2000", name: "الموردون", nameEn: "Accounts Payable", code: "2100", type: "حساب", typeEn: "Account", count: 58, amount: 310000, status: "active" },
    { id: "T-2200", parentId: "T-2000", name: "الضرائب المستحقة", nameEn: "Taxes Payable", code: "2200", type: "حساب", typeEn: "Account", count: 12, amount: 95000, status: "active" },
    { id: "T-2300", parentId: "T-2000", name: "قروض قصيرة الأجل", nameEn: "Short-term Loans", code: "2300", type: "حساب", typeEn: "Account", count: 2, amount: 75000, status: "archived" },
    { id: "T-3000", parentId: null, name: "الإيرادات", nameEn: "Revenue", code: "3000", type: "رئيسي", typeEn: "Header", count: 2, amount: 980000, status: "active" },
    { id: "T-3100", parentId: "T-3000", name: "مبيعات المتجر", nameEn: "Store Sales", code: "3100", type: "حساب", typeEn: "Account", count: 1240, amount: 820000, status: "active" },
    { id: "T-3200", parentId: "T-3000", name: "مبيعات واتساب", nameEn: "WhatsApp Sales", code: "3200", type: "حساب", typeEn: "Account", count: 386, amount: 160000, status: "active" },
    { id: "T-4000", parentId: null, name: "المصروفات", nameEn: "Expenses", code: "4000", type: "رئيسي", typeEn: "Header", count: 3, amount: 640000, status: "active" },
    { id: "T-4100", parentId: "T-4000", name: "الرواتب والأجور", nameEn: "Salaries & Wages", code: "4100", type: "حساب", typeEn: "Account", count: 12, amount: 420000, status: "active" },
    { id: "T-4200", parentId: "T-4000", name: "الإيجار والمرافق", nameEn: "Rent & Utilities", code: "4200", type: "حساب", typeEn: "Account", count: 24, amount: 145000, status: "active" },
    { id: "T-4300", parentId: "T-4000", name: "التسويق والإعلان", nameEn: "Marketing & Ads", code: "4300", type: "حساب", typeEn: "Account", count: 37, amount: 75000, status: "draft" },
  ],
};

/* ------------------------------------------------------------ kind config */
const META: Record<TableSuiteKind, { en: string; ar: string; icon: LucideIcon; minWidth: number }> = {
  orders: { en: "Orders", ar: "الطلبات", icon: ShoppingBag, minWidth: 880 },
  employees: { en: "Employees", ar: "الموظفون", icon: Users, minWidth: 860 },
  products: { en: "Products", ar: "المنتجات", icon: Package, minWidth: 860 },
  finance: { en: "Ledger entries", ar: "قيود اليومية", icon: Landmark, minWidth: 880 },
  editable: { en: "Editable price list", ar: "قائمة أسعار قابلة للتحرير", icon: PencilLine, minWidth: 820 },
  tree: { en: "Chart of accounts", ar: "دليل الحسابات", icon: ListTree, minWidth: 760 },
};
const COLUMNS: Record<TableSuiteKind, Column[]> = {
  orders: [
    { key: "customer", en: "Customer", ar: "العميل", sortable: true },
    { key: "id", en: "Order", ar: "الطلب", sortable: true },
    { key: "city", en: "City", ar: "المدينة", sortable: true },
    { key: "items", en: "Items", ar: "المنتجات", align: "center", sortable: true },
    { key: "date", en: "Date", ar: "التاريخ", sortable: true },
    { key: "fulfilment", en: "Fulfilment", ar: "التنفيذ", sortable: true },
    { key: "payment", en: "Payment", ar: "الدفع", sortable: true },
    { key: "total", en: "Total", ar: "الإجمالي", align: "end", sortable: true },
  ],
  employees: [
    { key: "name", en: "Employee", ar: "الموظف", sortable: true },
    { key: "dept", en: "Department", ar: "القسم", sortable: true },
    { key: "today", en: "Today", ar: "حضور اليوم", sortable: true },
    { key: "attendanceRate", en: "Attendance", ar: "نسبة الحضور", sortable: true },
    { key: "performance", en: "Performance", ar: "الأداء", sortable: true },
    { key: "overtimeHours", en: "Overtime", ar: "إضافي (ساعة)", align: "center", sortable: true },
  ],
  products: [
    { key: "name", en: "Product", ar: "المنتج", sortable: true },
    { key: "category", en: "Category", ar: "التصنيف", sortable: true },
    { key: "price", en: "Price", ar: "السعر", align: "end", sortable: true },
    { key: "stock", en: "Stock", ar: "المخزون", sortable: true },
    { key: "sold", en: "Sold", ar: "المبيعات", align: "center", sortable: true },
    { key: "status", en: "Status", ar: "الحالة", sortable: true },
  ],
  finance: [
    { key: "date", en: "Date", ar: "التاريخ", sortable: true },
    { key: "ref", en: "Reference", ar: "المرجع", sortable: true },
    { key: "account", en: "Account / description", ar: "الحساب / البيان", sortable: true },
    { key: "debit", en: "Debit", ar: "مدين", align: "end", sortable: true },
    { key: "credit", en: "Credit", ar: "دائن", align: "end", sortable: true },
    { key: "balance", en: "Balance", ar: "الرصيد", align: "end" },
    { key: "reconciled", en: "Reconciled", ar: "مطابق", align: "center", sortable: true },
  ],
  editable: [
    { key: "name", en: "Item", ar: "الصنف", sortable: true },
    { key: "category", en: "Category", ar: "التصنيف", sortable: true },
    { key: "qty", en: "Qty", ar: "الكمية", align: "center", sortable: true },
    { key: "price", en: "Unit price", ar: "سعر الوحدة", align: "end", sortable: true },
    { key: "discount", en: "Discount %", ar: "خصم ٪", align: "center", sortable: true },
    { key: "lineTotal", en: "Line total", ar: "إجمالي السطر", align: "end", sortable: true },
  ],
  tree: [
    { key: "name", en: "Account", ar: "الحساب", sortable: true },
    { key: "code", en: "Code", ar: "الكود", sortable: true },
    { key: "type", en: "Type", ar: "النوع", sortable: true },
    { key: "count", en: "Entries", ar: "القيود", align: "center", sortable: true },
    { key: "amount", en: "Amount", ar: "المبلغ", align: "end", sortable: true },
    { key: "status", en: "Status", ar: "الحالة", sortable: true },
  ],
};
const FILTERS: Record<TableSuiteKind, FilterOpt[]> = {
  orders: [
    { key: "new", en: "New", ar: "جديد" }, { key: "processing", en: "Processing", ar: "قيد التنفيذ" },
    { key: "shipped", en: "Shipped", ar: "تم الشحن" }, { key: "delivered", en: "Delivered", ar: "تم التوصيل" },
    { key: "unpaid", en: "Unpaid", ar: "غير مدفوع" },
  ],
  employees: [
    { key: "present", en: "Present", ar: "حاضر" }, { key: "late", en: "Late", ar: "متأخر" },
    { key: "remote", en: "Remote", ar: "عن بُعد" }, { key: "leave", en: "On leave", ar: "إجازة" },
    { key: "absent", en: "Absent", ar: "غائب" },
  ],
  products: [
    { key: "active", en: "Active", ar: "نشط" }, { key: "low", en: "Low stock", ar: "مخزون منخفض" },
    { key: "out", en: "Out of stock", ar: "نفد" }, { key: "draft", en: "Draft", ar: "مسودة" },
  ],
  finance: [
    { key: "debit", en: "Debit", ar: "مدين" }, { key: "credit", en: "Credit", ar: "دائن" },
    { key: "reconciled", en: "Reconciled", ar: "مطابق" }, { key: "open", en: "Not reconciled", ar: "غير مطابق" },
  ],
  editable: [
    { key: "discounted", en: "Discounted", ar: "عليه خصم" },
    { key: "full", en: "Full price", ar: "بدون خصم" },
  ],
  tree: [
    { key: "active", en: "Active", ar: "نشط" }, { key: "draft", en: "Draft", ar: "مسودة" },
    { key: "archived", en: "Archived", ar: "مؤرشف" },
  ],
};
const BULK: Record<TableSuiteKind, Array<{ key: string; en: string; ar: string; danger?: boolean }>> = {
  orders: [
    { key: "ship", en: "Mark shipped", ar: "علّم كمشحون" },
    { key: "mark-paid", en: "Mark paid", ar: "علّم كمدفوع" },
    { key: "cancel", en: "Cancel", ar: "إلغاء", danger: true },
  ],
  employees: [
    { key: "approve", en: "Approve attendance", ar: "اعتماد الحضور" },
    { key: "remind", en: "Send reminder", ar: "إرسال تذكير" },
  ],
  products: [
    { key: "publish", en: "Publish", ar: "نشر" },
    { key: "archive", en: "Archive", ar: "أرشفة", danger: true },
  ],
  finance: [{ key: "reconcile", en: "Mark reconciled", ar: "تعليم كمطابق" }],
  editable: [
    { key: "duplicate", en: "Duplicate", ar: "تكرار" },
    { key: "delete", en: "Delete", ar: "حذف", danger: true },
  ],
  tree: [
    { key: "expand", en: "Expand", ar: "توسيع" },
    { key: "collapse", en: "Collapse", ar: "طي" },
  ],
};
const DEFAULT_SORT: Record<TableSuiteKind, { key: string; dir: 1 | -1 }> = {
  orders: { key: "date", dir: -1 }, employees: { key: "performance", dir: -1 },
  products: { key: "sold", dir: -1 }, finance: { key: "date", dir: 1 },
  editable: { key: "name", dir: 1 }, tree: { key: "code", dir: 1 },
};

/* ------------------------------------------------------------- local state */
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const source = computed<Row[]>(() => (props.rows as Row[] | undefined) ?? DEMO[props.kind]);
const localRows = ref<Row[]>(clone(source.value));
const snapshot = ref<Row[]>(clone(source.value));
const query = ref("");
const filter = ref("all");
const sort = ref({ ...DEFAULT_SORT[props.kind] });
const page = ref(0);
const pageSize = ref(props.pageSize);
const expanded = ref(new Set<string>());
const touched = ref(false);

watch(() => props.kind, (kind) => {
  localRows.value = clone(source.value);
  snapshot.value = clone(source.value);
  query.value = ""; filter.value = "all"; page.value = 0;
  sort.value = { ...DEFAULT_SORT[kind] };
  expanded.value = new Set(localRows.value.filter((r) => !r.parentId).map((r) => r.id));
  selected.value = [];
});
watch(() => props.rows, () => {
  localRows.value = clone(source.value);
  snapshot.value = clone(source.value);
});
expanded.value = new Set(localRows.value.filter((r) => !r.parentId).map((r) => r.id));
watch([query, filter, pageSize], () => (page.value = 0));

const columns = computed(() => COLUMNS[props.kind]);
const meta = computed(() => META[props.kind]);
const title = computed(() => props.title ?? tr(meta.value.en, meta.value.ar));

/* ------------------------------------------- tolerant Arabic search */
/** ة/ه، ي/ى، الهمزات، التشكيل والتطويل، والأرقام العربية — كلها تتساوى. */
function normalize(raw: string): string {
  return raw
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[إأآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
    .replace(/ؤ/g, "و").replace(/ئ/g, "ي")
    .toLowerCase().trim();
}
const matchesQuery = (r: Row) => {
  const q = normalize(query.value);
  if (!q) return true;
  const hay = normalize(Object.values(r).filter((v) => v != null).join(" "));
  return q.split(/\s+/).every((tok) => hay.includes(tok));
};

/* ---------------------------------------------------------------- filters */
function filterKey(r: Row): string[] {
  switch (props.kind) {
    case "orders":
      return [String(r.fulfilment), ...(r.payment !== "paid" ? ["unpaid"] : [])];
    case "employees": return [String(r.today)];
    case "products":
      return [String(r.status),
        ...(Number(r.stock) === 0 ? ["out"] : Number(r.stock) <= 10 ? ["low"] : [])];
    case "finance":
      return [Number(r.debit) > 0 ? "debit" : "credit", r.reconciled ? "reconciled" : "open"];
    case "editable": return [Number(r.discount) > 0 ? "discounted" : "full"];
    case "tree": return [String(r.status)];
  }
}
const filterCounts = computed(() => {
  const counts = new Map<string, number>();
  for (const r of localRows.value)
    for (const k of filterKey(r)) counts.set(k, (counts.get(k) ?? 0) + 1);
  return counts;
});
const filtered = computed(() =>
  localRows.value.filter((r) =>
    (filter.value === "all" || filterKey(r).includes(filter.value)) && matchesQuery(r)));

/* ---------------------------------------------------------------- sorting */
const lineTotal = (r: Row) =>
  Math.round(Number(r.qty || 0) * Number(r.price || 0) * (1 - Number(r.discount || 0) / 100) * 100) / 100;
function sortValue(r: Row, key: string): string | number {
  if (key === "lineTotal") return lineTotal(r);
  if (key === "customer") return String(r.customer ?? "");
  const v = r[key];
  return typeof v === "number" ? v : String(v ?? "");
}
function sortRows(rows: Row[]): Row[] {
  return [...rows].sort((a, b) => {
    const va = sortValue(a, sort.value.key), vb = sortValue(b, sort.value.key);
    const cmp = typeof va === "number" && typeof vb === "number"
      ? va - vb
      : String(va).localeCompare(String(vb), lang.value, { numeric: true });
    return cmp * sort.value.dir;
  });
}
function toggleSort(c: Column) {
  if (!c.sortable) return;
  sort.value = sort.value.key === c.key
    ? { key: c.key, dir: (sort.value.dir * -1) as 1 | -1 }
    : { key: c.key, dir: 1 };
}

/* ------------------------------------------------------------- tree logic */
const childrenOf = computed(() => {
  const map = new Map<string, Row[]>();
  for (const r of localRows.value) {
    if (!r.parentId) continue;
    map.set(String(r.parentId), [...(map.get(String(r.parentId)) ?? []), r]);
  }
  return map;
});
const byId = computed(() => new Map(localRows.value.map((r) => [r.id, r])));
/** Roots to show: all roots normally; ancestor roots of matches when searching/filtering. */
const treeRoots = computed<Row[]>(() => {
  const roots = sortRows(localRows.value.filter((r) => !r.parentId));
  if (filter.value === "all" && !query.value.trim()) return roots;
  const keep = new Set<string>();
  for (const r of filtered.value) {
    let cur: Row | undefined = r;
    while (cur) { keep.add(cur.id); cur = cur.parentId ? byId.value.get(String(cur.parentId)) : undefined; }
  }
  return roots.filter((r) => keep.has(r.id));
});
interface FlatRow { row: Row; depth: number; hasChildren: boolean }
function flatten(roots: Row[]): FlatRow[] {
  const searching = filter.value !== "all" || !!query.value.trim();
  const keep = new Set<string>();
  if (searching) {
    for (const r of filtered.value) {
      let cur: Row | undefined = r;
      while (cur) { keep.add(cur.id); cur = cur.parentId ? byId.value.get(String(cur.parentId)) : undefined; }
    }
  }
  const out: FlatRow[] = [];
  const walk = (rows: Row[], depth: number) => {
    for (const row of sortRows(rows)) {
      if (searching && !keep.has(row.id)) continue;
      const kids = childrenOf.value.get(row.id) ?? [];
      out.push({ row, depth, hasChildren: kids.length > 0 });
      if (kids.length && (searching || expanded.value.has(row.id))) walk(kids, depth + 1);
    }
  };
  walk(roots, 0);
  return out;
}
function toggleExpand(id: string) {
  const next = new Set(expanded.value);
  if (next.has(id)) next.delete(id); else next.add(id);
  expanded.value = next;
}
const expandAll = () => (expanded.value = new Set(localRows.value.map((r) => r.id)));
const collapseAll = () => (expanded.value = new Set());
function descendants(id: string): string[] {
  const out: string[] = [];
  const walk = (pid: string) => {
    for (const k of childrenOf.value.get(pid) ?? []) { out.push(k.id); walk(k.id); }
  };
  walk(id);
  return out;
}

/* ------------------------------------------------------------- pagination */
const totalUnits = computed(() => (props.kind === "tree" ? treeRoots.value.length : filtered.value.length));
const pages = computed(() => Math.max(1, Math.ceil(totalUnits.value / pageSize.value)));
const safePage = computed(() => Math.min(page.value, pages.value - 1));
const flatView = computed<FlatRow[]>(() => {
  const start = safePage.value * pageSize.value;
  if (props.kind === "tree")
    return flatten(treeRoots.value.slice(start, start + pageSize.value));
  return sortRows(filtered.value)
    .slice(start, start + pageSize.value)
    .map((row) => ({ row, depth: 0, hasChildren: false }));
});
const view = computed(() => flatView.value.map((f) => f.row));
const pageWindow = computed<Array<number | "…">>(() => {
  const total = pages.value, cur = safePage.value;
  if (total <= 7) return Array.from({ length: total }, (_, i) => i);
  const keep = new Set([0, 1, cur - 1, cur, cur + 1, total - 2, total - 1]
    .filter((i) => i >= 0 && i < total));
  const out: Array<number | "…"> = [];
  let prev = -2;
  for (const i of [...keep].sort((a, b) => a - b)) {
    if (i - prev > 1) out.push("…");
    out.push(i); prev = i;
  }
  return out;
});

/* -------------------------------------------------------------- selection */
const selectedSet = computed(() => new Set(selected.value.map(String)));
const pageIds = computed(() => view.value.map((r) => r.id));
const allChecked = computed(() =>
  pageIds.value.length > 0 && pageIds.value.every((id) => selectedSet.value.has(id)));
const someChecked = computed(() => pageIds.value.some((id) => selectedSet.value.has(id)));
function toggle(id: string) {
  const ids = props.kind === "tree" ? [id, ...descendants(id)] : [id];
  selected.value = selectedSet.value.has(id)
    ? selected.value.filter((x) => !ids.includes(String(x)))
    : [...new Set([...selected.value.map(String), ...ids])];
}
function toggleAll() {
  selected.value = allChecked.value
    ? selected.value.filter((id) => !pageIds.value.includes(String(id)))
    : [...new Set([...selected.value.map(String), ...pageIds.value])];
}

/* ------------------------------------------------------------ bulk actions */
function applyBulk(action: string) {
  const ids = [...selected.value];
  const idSet = new Set(ids.map(String));
  const before = clone(localRows.value);
  const patch = (fn: (r: Row) => void) =>
    localRows.value.forEach((r) => { if (idSet.has(r.id)) fn(r); });
  switch (`${props.kind}:${action}`) {
    case "orders:ship": patch((r) => (r.fulfilment = "shipped")); break;
    case "orders:mark-paid": patch((r) => (r.payment = "paid")); break;
    case "orders:cancel": patch((r) => (r.fulfilment = "cancelled")); break;
    case "employees:approve": patch((r) => (r.approved = true)); break;
    case "products:publish": patch((r) => (r.status = "active")); break;
    case "products:archive": patch((r) => (r.status = "archived")); break;
    case "finance:reconcile": patch((r) => (r.reconciled = true)); break;
    case "editable:duplicate": {
      const copies = localRows.value.filter((r) => idSet.has(r.id))
        .map((r) => ({ ...clone(r), id: `${r.id}-COPY-${Math.random().toString(36).slice(2, 6).toUpperCase()}` }));
      localRows.value = [...localRows.value, ...copies];
      break;
    }
    case "editable:delete":
      localRows.value = localRows.value.filter((r) => !idSet.has(r.id));
      break;
    case "tree:expand": expanded.value = new Set([...expanded.value, ...ids.map(String)]); break;
    case "tree:collapse": {
      const next = new Set(expanded.value);
      ids.forEach((id) => next.delete(String(id)));
      expanded.value = next;
      break;
    }
  }
  emit("bulkAction", action, ids);
  const label = BULK[props.kind].find((b) => b.key === action);
  push({
    title: tr(
      `${label?.en ?? action} — ${ids.length} row(s)`,
      `${label?.ar ?? action} — ${fmtNum(ids.length, lang.value)} صف`),
    tone: label?.danger ? "danger" : "success",
    action: action === "remind" ? undefined : {
      label: tr("Undo", "تراجع"),
      onClick: () => { localRows.value = before; },
    },
  });
  if (props.kind === "editable" && action === "delete") selected.value = [];
}

/* --------------------------------------------------------------- editable */
type EditField = "name" | "qty" | "price" | "discount";
const errors = computed(() => {
  const map = new Map<string, Partial<Record<EditField, string>>>();
  if (props.kind !== "editable") return map;
  for (const r of localRows.value) {
    const e: Partial<Record<EditField, string>> = {};
    if (String(r.name ?? "").trim().length < 2)
      e.name = tr("Name is required (2+ characters)", "الاسم مطلوب (حرفين على الأقل)");
    if (!Number.isInteger(Number(r.qty)) || Number(r.qty) < 1 || Number(r.qty) > 999)
      e.qty = tr("Qty: whole number 1–999", "الكمية: عدد صحيح من ١ إلى ٩٩٩");
    if (!(Number(r.price) > 0))
      e.price = tr("Price must be above zero", "السعر لازم يكون أكبر من صفر");
    if (!(Number(r.discount) >= 0 && Number(r.discount) <= 90))
      e.discount = tr("Discount: 0–90%", "الخصم: من ٠ إلى ٩٠٪");
    if (Object.keys(e).length) map.set(r.id, e);
  }
  return map;
});
const dirty = computed(() =>
  props.kind === "editable" && JSON.stringify(localRows.value) !== JSON.stringify(snapshot.value));
const editableTotal = computed(() => localRows.value.reduce((s, r) => s + lineTotal(r), 0));
function setField(r: Row, field: EditField, raw: string) {
  touched.value = true;
  if (field === "name") { r.name = raw; return; }
  const n = parseAmount(raw);
  r[field] = n ?? (raw.trim() === "" ? "" : raw);
}
function revertField(r: Row, field: EditField) {
  const orig = snapshot.value.find((x) => x.id === r.id);
  if (orig) r[field] = orig[field];
}
async function saveEdits() {
  touched.value = true;
  if (errors.value.size) {
    push({
      title: tr("Fix the highlighted cells first", "صلّح الخلايا المعلّمة الأول"),
      hint: tr(`${errors.value.size} row(s) need attention`, `${fmtNum(errors.value.size, lang.value)} صف محتاج مراجعة`),
      tone: "danger",
    });
    await nextTick();
    document.querySelector<HTMLElement>("[data-table-suite] [aria-invalid='true']")?.focus();
    return;
  }
  snapshot.value = clone(localRows.value);
  touched.value = false;
  emit("save", clone(localRows.value) as unknown as TableSuiteEditableRow[]);
  push({ title: tr("Changes saved", "اتحفظت التعديلات"), tone: "success" });
}
function undoEdits() {
  localRows.value = clone(snapshot.value);
  touched.value = false;
  push({ title: tr("Changes reverted", "رجعنا لآخر نسخة محفوظة"), tone: "info" });
}
function addEditableRow() {
  const id = `ITM-${String(localRows.value.length + 1).padStart(2, "0")}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
  localRows.value = [{ id, name: "", category: "عام", categoryEn: "General", qty: 1, price: 0, discount: 0 }, ...localRows.value];
  query.value = ""; filter.value = "all"; page.value = 0;
  touched.value = true;
  nextTick(() => document.querySelector<HTMLElement>(`[data-edit-name="${id}"]`)?.focus());
}
function deleteEditableRow(r: Row) {
  const before = clone(localRows.value);
  localRows.value = localRows.value.filter((x) => x.id !== r.id);
  selected.value = selected.value.filter((x) => String(x) !== r.id);
  touched.value = true;
  push({
    title: tr(`Deleted ${r.name || r.id}`, `اتحذف ${r.name || r.id}`), tone: "danger",
    action: { label: tr("Undo", "تراجع"), onClick: () => { localRows.value = before; } },
  });
}

/* ---------------------------------------------------------------- finance */
const balances = computed(() => {
  const map = new Map<string, number>();
  let running = 0;
  const chronological = [...localRows.value].sort((a, b) =>
    String(a.date).localeCompare(String(b.date)) || a.id.localeCompare(b.id));
  for (const r of chronological) {
    running += Number(r.debit || 0) - Number(r.credit || 0);
    map.set(r.id, running);
  }
  return map;
});
const financeTotals = computed(() => ({
  debit: filtered.value.reduce((s, r) => s + Number(r.debit || 0), 0),
  credit: filtered.value.reduce((s, r) => s + Number(r.credit || 0), 0),
}));

/* ------------------------------------------------------------------ stats */
const stats = computed<Array<{ en: string; ar: string; value: string }>>(() => {
  const rows = filtered.value;
  const sum = (k: string) => rows.reduce((s, r) => s + Number(r[k] || 0), 0);
  switch (props.kind) {
    case "orders": return [
      { en: "Orders", ar: "الطلبات", value: fmtNum(rows.length, lang.value) },
      { en: "Revenue", ar: "الإيرادات", value: fmtMoney(sum("total"), lang.value) },
      { en: "Awaiting payment", ar: "بانتظار الدفع", value: fmtNum(rows.filter((r) => r.payment !== "paid").length, lang.value) },
      { en: "In fulfilment", ar: "قيد التنفيذ", value: fmtNum(rows.filter((r) => r.fulfilment === "processing").length, lang.value) },
    ];
    case "employees": return [
      { en: "Employees", ar: "الموظفون", value: fmtNum(rows.length, lang.value) },
      { en: "Present today", ar: "حاضرون اليوم", value: fmtNum(rows.filter((r) => ["present", "remote", "late"].includes(String(r.today))).length, lang.value) },
      { en: "Avg attendance", ar: "متوسط الحضور", value: fmtPct(rows.length ? Math.round(sum("attendanceRate") / rows.length) : 0, lang.value) },
      { en: "Avg performance", ar: "متوسط الأداء", value: fmtPct(rows.length ? Math.round(sum("performance") / rows.length) : 0, lang.value) },
    ];
    case "products": return [
      { en: "Products", ar: "المنتجات", value: fmtNum(rows.length, lang.value) },
      { en: "Units in stock", ar: "وحدات بالمخزون", value: fmtNum(sum("stock"), lang.value) },
      { en: "Low / out", ar: "منخفض / نفد", value: fmtNum(rows.filter((r) => Number(r.stock) <= 10).length, lang.value) },
      { en: "Units sold", ar: "وحدات مباعة", value: fmtNum(sum("sold"), lang.value) },
    ];
    case "finance": return [
      { en: "Entries", ar: "القيود", value: fmtNum(rows.length, lang.value) },
      { en: "Total debit", ar: "إجمالي المدين", value: fmtMoney(financeTotals.value.debit, lang.value) },
      { en: "Total credit", ar: "إجمالي الدائن", value: fmtMoney(financeTotals.value.credit, lang.value) },
      { en: "Net balance", ar: "صافي الرصيد", value: fmtMoney(financeTotals.value.debit - financeTotals.value.credit, lang.value) },
    ];
    case "editable": return [
      { en: "Items", ar: "الأصناف", value: fmtNum(rows.length, lang.value) },
      { en: "Grand total", ar: "الإجمالي العام", value: fmtMoney(editableTotal.value, lang.value) },
      { en: "With discount", ar: "عليها خصم", value: fmtNum(rows.filter((r) => Number(r.discount) > 0).length, lang.value) },
      { en: "Unsaved changes", ar: "تعديلات غير محفوظة", value: dirty.value ? tr("Yes", "نعم") : tr("No", "لا") },
    ];
    case "tree": return [
      { en: "Accounts", ar: "الحسابات", value: fmtNum(localRows.value.length, lang.value) },
      { en: "Root groups", ar: "المجموعات الرئيسية", value: fmtNum(localRows.value.filter((r) => !r.parentId).length, lang.value) },
      { en: "Entries", ar: "القيود", value: fmtNum(localRows.value.filter((r) => r.parentId).reduce((s, r) => s + Number(r.count || 0), 0), lang.value) },
      { en: "Active", ar: "نشط", value: fmtNum(localRows.value.filter((r) => r.status === "active").length, lang.value) },
    ];
  }
});

/* -------------------------------------------------------------- cell bits */
const FULFILMENT: Record<string, { en: string; ar: string; tone: StatusTone }> = {
  new: { en: "New", ar: "جديد", tone: "brand" },
  processing: { en: "Processing", ar: "قيد التنفيذ", tone: "info" },
  shipped: { en: "Shipped", ar: "تم الشحن", tone: "info" },
  delivered: { en: "Delivered", ar: "تم التوصيل", tone: "success" },
  cancelled: { en: "Cancelled", ar: "ملغي", tone: "neutral" },
};
const TODAY: Record<string, { en: string; ar: string; tone: StatusTone }> = {
  present: { en: "Present", ar: "حاضر", tone: "success" },
  late: { en: "Late", ar: "متأخر", tone: "warning" },
  remote: { en: "Remote", ar: "عن بُعد", tone: "info" },
  leave: { en: "On leave", ar: "إجازة", tone: "neutral" },
  absent: { en: "Absent", ar: "غائب", tone: "danger" },
};
const PRODUCT_ICON: Record<string, LucideIcon> = {
  "ملابس": Shirt, "إلكترونيات": Headphones, "بقالة": Coffee,
  "إكسسوارات": Watch, "كتب": BookOpen, "عطور": Sparkles,
};
const loc = (r: Row, key: string) =>
  String(lang.value === "ar" ? r[key] ?? r[`${key}En`] ?? "" : r[`${key}En`] ?? r[key] ?? "");
const stockState = (r: Row) =>
  Number(r.stock) === 0
    ? { en: "Out of stock", ar: "نفد من المخزون", tone: "danger" as StatusTone }
    : Number(r.stock) <= 10
      ? { en: "Low stock", ar: "مخزون منخفض", tone: "warning" as StatusTone }
      : { en: "In stock", ar: "متوفر", tone: "success" as StatusTone };
/** GuiProgressBar tone is a CSS colour. */
const barTone = (v: number) =>
  v >= 90 ? "var(--gui-success)" : v >= 75 ? "var(--gui-info)" : v >= 60 ? "#d97706" : "var(--gui-danger)";

function exportCsv() {
  const rows = (props.kind === "tree" ? flatten(treeRoots.value).map((f) => f.row) : sortRows(filtered.value))
    .map((r) => Object.fromEntries(columns.value.map((c) => {
      const v = c.key === "lineTotal" ? lineTotal(r)
        : c.key === "balance" ? balances.value.get(r.id)
        : r[c.key] ?? r[`${c.key}En`] ?? "";
      return [tr(c.en, c.ar), v];
    })));
  download(`${props.kind}.csv`, toCsv(rows), "text/csv;charset=utf-8");
}
const clearFilters = () => { query.value = ""; filter.value = "all"; };

/* --------------------------------------------------------------- keyboard */
function onRowKey(e: KeyboardEvent, flat: FlatRow) {
  // Never steal keys from inline editors / buttons inside the row.
  if ((e.target as HTMLElement).closest("input, textarea, select, button, a")) return;
  const el = e.currentTarget as HTMLElement;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const sib = e.key === "ArrowDown" ? el.nextElementSibling : el.previousElementSibling;
    (sib as HTMLElement | null)?.focus();
  } else if (e.key === "Enter" && props.kind !== "editable") {
    emit("rowClick", flat.row as unknown as TableSuiteRow);
  } else if (e.key === " " && props.selectable) {
    e.preventDefault();
    toggle(flat.row.id);
  } else if (props.kind === "tree" && flat.hasChildren && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
    e.preventDefault();
    const expandKey = dir.value === "rtl" ? "ArrowLeft" : "ArrowRight";
    if (e.key === expandKey) expanded.value = new Set([...expanded.value, flat.row.id]);
    else { const n = new Set(expanded.value); n.delete(flat.row.id); expanded.value = n; }
  }
}
</script>

<template>
  <GuiRoot :lang="lang" :dir="dir" class="min-w-0 max-w-full" data-table-suite>
    <GuiCard class="min-w-0 overflow-hidden">
      <!-- header -->
      <div class="grid min-w-0 gap-3 px-4 pb-3 pt-4 sm:px-5">
        <div class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
          <span class="grid size-10 flex-none place-items-center rounded-xl"
            style="background: var(--gui-brand-soft); color: var(--gui-brand-strong)" aria-hidden="true">
            <component :is="meta.icon" :size="19" />
          </span>
          <div class="me-auto grid min-w-0 leading-tight">
            <h3 class="truncate text-base font-bold">{{ title }}</h3>
            <p class="truncate text-[13px] leading-relaxed gui-muted" aria-live="polite">
              {{ subtitle ?? tr(
                `${filtered.length} of ${localRows.length} rows`,
                `${fmtNum(filtered.length, lang)} من ${fmtNum(localRows.length, lang)} صف`) }}
            </p>
          </div>
          <template v-if="kind === 'editable'">
            <GuiButton variant="ghost" size="sm" :disabled="!dirty" @click="undoEdits">
              <Undo2 :size="15" aria-hidden="true" />{{ tr("Undo", "تراجع") }}
            </GuiButton>
            <GuiButton size="sm" :disabled="!dirty && touched === false" @click="saveEdits">
              <Save :size="15" aria-hidden="true" />{{ tr("Save changes", "حفظ التعديلات") }}
              <span v-if="dirty" class="gui-dot" style="background: currentColor" aria-hidden="true" />
            </GuiButton>
            <GuiButton variant="soft" size="sm" @click="addEditableRow">
              <Plus :size="15" aria-hidden="true" />{{ tr("Add item", "إضافة صنف") }}
            </GuiButton>
          </template>
          <template v-else-if="kind === 'tree'">
            <GuiButton variant="ghost" size="sm" @click="expandAll">
              <ChevronsUpDown :size="15" aria-hidden="true" />{{ tr("Expand all", "توسيع الكل") }}
            </GuiButton>
            <GuiButton variant="ghost" size="sm" @click="collapseAll">
              <ChevronsDownUp :size="15" aria-hidden="true" />{{ tr("Collapse all", "طي الكل") }}
            </GuiButton>
          </template>
          <GuiButton v-else size="sm" @click="emit('add')">
            <Plus :size="15" aria-hidden="true" />{{ tr("Add", "إضافة") }}
          </GuiButton>
        </div>

        <!-- summary stats -->
        <dl class="grid grid-cols-2 gap-2 lg:grid-cols-4">
          <div v-for="s in stats" :key="s.en" class="gui-inset grid gap-0.5 px-3 py-2">
            <dt class="text-xs font-semibold gui-muted">{{ tr(s.en, s.ar) }}</dt>
            <dd class="gui-num truncate text-[15px] font-bold">{{ s.value }}</dd>
          </div>
        </dl>

        <!-- search + filters -->
        <div class="flex min-w-0 flex-wrap items-center gap-2">
          <label v-if="searchable" class="relative min-w-0 flex-1 basis-full sm:basis-52 sm:max-w-72">
            <Search :size="16" aria-hidden="true" class="absolute top-1/2 -translate-y-1/2"
              style="inset-inline-start: .65rem; color: var(--gui-faint)" />
            <input v-model="query" type="search"
              class="gui-input h-10! min-h-10! py-0! text-sm! leading-normal! max-sm:text-base!"
              :style="{ paddingInlineStart: '2.15rem', paddingInlineEnd: query ? '2.4rem' : undefined }"
              :placeholder="tr('Search… (Arabic-friendly)', 'دوّر… (بيفهم ة/ه وي/ى)')"
              :aria-label="tr('Search rows', 'ابحث في الصفوف')"
              @keydown.escape="query && (query = '')" />
            <button v-if="query" type="button" :aria-label="tr('Clear search', 'امسح البحث')"
              class="absolute top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md"
              style="inset-inline-end: .15rem; color: var(--gui-faint)" @click="query = ''">
              <X :size="15" aria-hidden="true" />
            </button>
          </label>
          <div class="scrollbar-none -mx-1 flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto px-1 py-0.5"
            role="group" :aria-label="tr('Filter rows', 'فلتر الصفوف')">
            <button type="button" class="gui-chip min-h-9! gap-1.5! px-2.5! py-0.5! text-[13px]! font-semibold!"
              :data-active="filter === 'all'" :aria-pressed="filter === 'all'" @click="filter = 'all'">
              {{ tr("All", "الكل") }}<span class="gui-count gui-num">{{ fmtNum(localRows.length, lang) }}</span>
            </button>
            <button v-for="f in FILTERS[kind]" :key="f.key" type="button"
              class="gui-chip min-h-9! gap-1.5! px-2.5! py-0.5! text-[13px]! font-semibold!"
              :data-active="filter === f.key" :aria-pressed="filter === f.key"
              @click="filter = filter === f.key ? 'all' : f.key">
              {{ tr(f.en, f.ar) }}
              <span class="gui-count gui-num">{{ fmtNum(filterCounts.get(f.key) ?? 0, lang) }}</span>
            </button>
          </div>
          <GuiButton variant="ghost" size="sm" @click="exportCsv">
            <Download :size="15" aria-hidden="true" />CSV
          </GuiButton>
        </div>

        <!-- bulk bar -->
        <div v-if="selectable && selected.length"
          class="flex flex-wrap items-center gap-2 rounded-xl px-3 py-2"
          style="background: var(--gui-brand-soft)" role="region"
          :aria-label="tr('Bulk actions', 'إجراءات جماعية')">
          <span class="text-[13px] font-bold" style="color: var(--gui-brand-strong)" aria-live="polite">
            {{ tr(`${selected.length} selected`, `تم تحديد ${fmtNum(selected.length, lang)}`) }}
          </span>
          <GuiButton v-for="b in BULK[kind]" :key="b.key" size="sm"
            :variant="b.danger ? 'danger-soft' : 'soft'" @click="applyBulk(b.key)">
            <Trash2 v-if="b.key === 'delete'" :size="14" aria-hidden="true" />
            <Copy v-else-if="b.key === 'duplicate'" :size="14" aria-hidden="true" />
            <Check v-else :size="14" aria-hidden="true" />
            {{ tr(b.en, b.ar) }}
          </GuiButton>
          <button type="button" class="ms-auto min-h-9 px-2 text-[13px] font-semibold underline underline-offset-2"
            @click="selected = []">{{ tr("Clear selection", "إلغاء التحديد") }}</button>
        </div>
      </div>

      <!-- body -->
      <AsyncBoundary
        :state="filtered.length === 0 && state === 'ready' ? 'empty' : state"
        :lang="lang" retryable
        :empty-title="query || filter !== 'all'
          ? tr('No rows match your search or filters', 'مفيش صفوف مطابقة للبحث أو الفلاتر')
          : tr('Nothing here yet', 'لسه مفيش بيانات')"
        :empty-hint="tr('Try a different search, or clear the filters.', 'جرّب بحث تاني، أو امسح الفلاتر.')"
        @retry="emit('retry')">
        <template #emptyAction>
          <GuiButton variant="soft" size="sm" @click="clearFilters">{{ tr("Clear filters", "امسح الفلاتر") }}</GuiButton>
        </template>

        <div class="gui-scroll max-w-full overflow-x-auto">
          <table class="gui-table" :style="{ minWidth: `${meta.minWidth}px`, fontSize: '.875rem' }"
            :aria-label="title">
            <thead>
              <tr class="[&>th]:px-3! [&>th]:py-1.5! [&>th]:text-xs! [&>th]:font-semibold!">
                <th v-if="selectable" scope="col" style="width: 44px">
                  <GuiCheckbox :model-value="allChecked" :indeterminate="someChecked && !allChecked"
                    :aria-label="tr('Select all on this page', 'حدّد كل اللي في الصفحة')"
                    @update:model-value="toggleAll" />
                </th>
                <th v-for="c in columns" :key="c.key" scope="col"
                  :style="{ textAlign: c.align === 'end' ? 'end' : c.align === 'center' ? 'center' : 'start' }"
                  :aria-sort="sort.key === c.key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined">
                  <button v-if="c.sortable" type="button"
                    class="-mx-1 inline-flex min-h-9 items-center gap-1 whitespace-nowrap rounded-md px-1 text-xs font-semibold normal-case tracking-normal"
                    :aria-label="tr(`Sort by ${c.en}`, `رتّب حسب ${c.ar}`)" @click="toggleSort(c)">
                    {{ tr(c.en, c.ar) }}
                    <ArrowUp v-if="sort.key === c.key && sort.dir === 1" :size="13" aria-hidden="true" />
                    <ArrowDown v-else-if="sort.key === c.key" :size="13" aria-hidden="true" />
                    <ArrowUpDown v-else :size="13" aria-hidden="true" class="opacity-40" />
                  </button>
                  <template v-else>{{ tr(c.en, c.ar) }}</template>
                </th>
                <th v-if="kind === 'editable'" scope="col" style="width: 52px">
                  <span class="sr-only">{{ tr("Row actions", "إجراءات الصف") }}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="flat in flatView" :key="flat.row.id"
                :data-selected="selectedSet.has(flat.row.id) || undefined"
                :data-clickable="kind !== 'editable' || undefined"
                tabindex="0"
                :aria-label="tr(`Row ${flat.row.id}`, `صف ${flat.row.id}`)"
                :aria-expanded="kind === 'tree' && flat.hasChildren ? expanded.has(flat.row.id) : undefined"
                class="[&>td]:px-3! [&>td]:py-2!"
                @click="kind !== 'editable' && emit('rowClick', flat.row as unknown as TableSuiteRow)"
                @keydown="onRowKey($event, flat)">
                <td v-if="selectable" @click.stop @keydown.stop>
                  <GuiCheckbox :model-value="selectedSet.has(flat.row.id)"
                    :aria-label="tr(`Select ${flat.row.id}`, `حدّد ${flat.row.id}`)"
                    @update:model-value="toggle(flat.row.id)" />
                </td>

                <!-- orders -->
                <template v-if="kind === 'orders'">
                  <td>
                    <span class="flex min-w-44 items-center gap-2.5">
                      <GuiAvatar :name="loc(flat.row, 'customer')" :size="32" />
                      <span class="grid leading-tight">
                        <strong class="truncate text-sm font-semibold">{{ loc(flat.row, 'customer') }}</strong>
                        <span class="gui-num text-xs gui-muted" dir="ltr"
                          :style="{ textAlign: lang === 'ar' ? 'right' : 'left' }">{{ flat.row.phone }}</span>
                      </span>
                    </span>
                  </td>
                  <td><code dir="ltr" class="gui-num text-[13px] font-semibold" style="color: var(--gui-brand-strong)">{{ flat.row.id }}</code></td>
                  <td class="whitespace-nowrap">{{ loc(flat.row, 'city') }}</td>
                  <td class="gui-num text-center">{{ fmtNum(Number(flat.row.items), lang) }}</td>
                  <td class="gui-num whitespace-nowrap text-[13px] gui-muted">{{ fmtDate(String(flat.row.date), lang) }}</td>
                  <td>
                    <StatusBadge :lang="lang" size="sm" class="whitespace-nowrap"
                      :label="tr(FULFILMENT[String(flat.row.fulfilment)].en, FULFILMENT[String(flat.row.fulfilment)].ar)"
                      :tone="FULFILMENT[String(flat.row.fulfilment)].tone"
                      :pulse="flat.row.fulfilment === 'processing'" />
                  </td>
                  <td>
                    <StatusBadge :lang="lang" size="sm" class="whitespace-nowrap"
                      :status="flat.row.payment as StatusKey"
                      :pulse="flat.row.payment === 'pending'" />
                  </td>
                  <td class="text-end"><strong class="gui-num whitespace-nowrap text-sm font-bold">{{ fmtMoney(Number(flat.row.total), lang) }}</strong></td>
                </template>

                <!-- employees -->
                <template v-else-if="kind === 'employees'">
                  <td>
                    <span class="flex min-w-48 items-center gap-2.5">
                      <GuiAvatar :name="loc(flat.row, 'name')" :size="34" />
                      <span class="grid leading-tight">
                        <strong class="truncate text-sm font-semibold">
                          {{ loc(flat.row, 'name') }}
                          <Check v-if="flat.row.approved" :size="14" class="inline align-[-2px]"
                            style="color: var(--gui-success)" :aria-label="tr('Attendance approved', 'الحضور معتمد')" />
                        </strong>
                        <span class="truncate text-xs gui-muted">{{ loc(flat.row, 'role') }}</span>
                      </span>
                    </span>
                  </td>
                  <td class="whitespace-nowrap">{{ loc(flat.row, 'dept') }}</td>
                  <td>
                    <span class="flex items-center gap-2 whitespace-nowrap">
                      <StatusBadge :lang="lang" size="sm"
                        :label="tr(TODAY[String(flat.row.today)].en, TODAY[String(flat.row.today)].ar)"
                        :tone="TODAY[String(flat.row.today)].tone" />
                      <span v-if="flat.row.checkIn" class="gui-num text-xs gui-muted" dir="ltr">{{ flat.row.checkIn }}</span>
                    </span>
                  </td>
                  <td>
                    <span class="grid min-w-28 gap-1">
                      <span class="gui-num text-[13px] font-semibold">{{ fmtPct(Number(flat.row.attendanceRate), lang) }}</span>
                      <GuiProgressBar :value="Number(flat.row.attendanceRate)" :tone="barTone(Number(flat.row.attendanceRate))"
                        :label="tr('Attendance rate', 'نسبة الحضور')" />
                    </span>
                  </td>
                  <td>
                    <span class="grid min-w-28 gap-1">
                      <span class="gui-num text-[13px] font-semibold">{{ fmtPct(Number(flat.row.performance), lang) }}</span>
                      <GuiProgressBar :value="Number(flat.row.performance)" :tone="barTone(Number(flat.row.performance))"
                        :label="tr('Performance score', 'درجة الأداء')" />
                    </span>
                  </td>
                  <td class="gui-num text-center">{{ fmtNum(Number(flat.row.overtimeHours), lang) }}</td>
                </template>

                <!-- products -->
                <template v-else-if="kind === 'products'">
                  <td>
                    <span class="flex min-w-52 items-center gap-3">
                      <span class="grid size-11 flex-none place-items-center rounded-xl text-white"
                        :style="{ background: `linear-gradient(135deg,hsl(${hueFrom(String(flat.row.name))} 55% 42%),hsl(${(hueFrom(String(flat.row.name)) + 50) % 360} 60% 32%))` }"
                        aria-hidden="true">
                        <component :is="PRODUCT_ICON[String(flat.row.category)] ?? Package" :size="20" />
                      </span>
                      <span class="grid leading-tight">
                        <strong class="truncate text-sm font-semibold">{{ loc(flat.row, 'name') }}</strong>
                        <span class="gui-num text-xs gui-muted" dir="ltr"
                          :style="{ textAlign: lang === 'ar' ? 'right' : 'left' }">{{ flat.row.sku }}</span>
                      </span>
                    </span>
                  </td>
                  <td class="whitespace-nowrap">{{ loc(flat.row, 'category') }}</td>
                  <td class="text-end"><strong class="gui-num whitespace-nowrap text-sm font-bold">{{ fmtMoney(Number(flat.row.price), lang) }}</strong></td>
                  <td>
                    <span class="grid min-w-32 gap-1">
                      <span class="flex items-center gap-2 whitespace-nowrap">
                        <strong class="gui-num text-[13px]">{{ fmtNum(Number(flat.row.stock), lang) }}</strong>
                        <StatusBadge :lang="lang" size="sm"
                          :label="tr(stockState(flat.row).en, stockState(flat.row).ar)"
                          :tone="stockState(flat.row).tone" />
                      </span>
                      <GuiProgressBar
                        :value="Number(flat.row.capacity) ? (Number(flat.row.stock) / Number(flat.row.capacity)) * 100 : 0"
                        :tone="stockState(flat.row).tone === 'danger' ? 'var(--gui-danger)' : stockState(flat.row).tone === 'warning' ? '#d97706' : 'var(--gui-success)'"
                        :label="tr(`Stock level for ${flat.row.nameEn ?? flat.row.name}`, `مستوى مخزون ${flat.row.name}`)" />
                    </span>
                  </td>
                  <td class="gui-num text-center">{{ fmtNum(Number(flat.row.sold), lang) }}</td>
                  <td><StatusBadge :lang="lang" size="sm" class="whitespace-nowrap" :status="flat.row.status as StatusKey" /></td>
                </template>

                <!-- finance -->
                <template v-else-if="kind === 'finance'">
                  <td class="gui-num whitespace-nowrap text-[13px] gui-muted">{{ fmtDate(String(flat.row.date), lang) }}</td>
                  <td><code dir="ltr" class="gui-num text-[13px] font-semibold" style="color: var(--gui-brand-strong)">{{ flat.row.ref }}</code></td>
                  <td>
                    <span class="grid min-w-56 leading-tight">
                      <strong class="truncate text-sm font-semibold">{{ loc(flat.row, 'account') }}</strong>
                      <span class="truncate text-xs gui-muted">{{ loc(flat.row, 'description') }}</span>
                    </span>
                  </td>
                  <td class="text-end">
                    <strong v-if="Number(flat.row.debit) > 0" class="gui-num whitespace-nowrap text-sm font-bold">{{ fmtMoney(Number(flat.row.debit), lang) }}</strong>
                    <span v-else class="gui-muted" aria-hidden="true">—</span>
                  </td>
                  <td class="text-end">
                    <strong v-if="Number(flat.row.credit) > 0" class="gui-num whitespace-nowrap text-sm font-bold" style="color: var(--gui-success)">{{ fmtMoney(Number(flat.row.credit), lang) }}</strong>
                    <span v-else class="gui-muted" aria-hidden="true">—</span>
                  </td>
                  <td class="text-end"><span class="gui-num whitespace-nowrap text-sm font-semibold">{{ fmtMoney(balances.get(flat.row.id) ?? 0, lang) }}</span></td>
                  <td class="text-center">
                    <StatusBadge :lang="lang" size="sm" class="whitespace-nowrap"
                      :label="flat.row.reconciled ? tr('Reconciled', 'مطابق') : tr('Open', 'غير مطابق')"
                      :tone="flat.row.reconciled ? 'success' : 'warning'" />
                  </td>
                </template>

                <!-- editable -->
                <template v-else-if="kind === 'editable'">
                  <td @click.stop>
                    <input :value="flat.row.name" type="text" :data-edit-name="flat.row.id"
                      class="gui-input h-10! min-h-10! min-w-44 py-0! text-sm! leading-normal!"
                      :aria-invalid="touched && errors.get(flat.row.id)?.name ? 'true' : undefined"
                      :aria-label="tr(`Item name ${flat.row.id}`, `اسم الصنف ${flat.row.id}`)"
                      :placeholder="tr('Item name…', 'اسم الصنف…')"
                      @input="setField(flat.row, 'name', ($event.target as HTMLInputElement).value)"
                      @keydown.esc="revertField(flat.row, 'name')"
                      @keydown.enter="($event.target as HTMLInputElement).blur()" />
                    <p v-if="touched && errors.get(flat.row.id)?.name" class="pt-1 text-xs font-semibold" style="color: var(--gui-danger)">
                      {{ errors.get(flat.row.id)?.name }}
                    </p>
                  </td>
                  <td class="whitespace-nowrap">{{ loc(flat.row, 'category') }}</td>
                  <td @click.stop>
                    <input :value="flat.row.qty" type="text" inputmode="numeric" dir="ltr"
                      class="gui-input gui-num h-10! min-h-10! w-20 py-0! text-center text-sm! leading-normal!"
                      :aria-invalid="touched && errors.get(flat.row.id)?.qty ? 'true' : undefined"
                      :aria-label="tr(`Quantity ${flat.row.id}`, `كمية ${flat.row.id}`)"
                      @input="setField(flat.row, 'qty', ($event.target as HTMLInputElement).value)"
                      @keydown.esc="revertField(flat.row, 'qty')"
                      @keydown.enter="($event.target as HTMLInputElement).blur()" />
                    <p v-if="touched && errors.get(flat.row.id)?.qty" class="pt-1 text-xs font-semibold" style="color: var(--gui-danger)">
                      {{ errors.get(flat.row.id)?.qty }}
                    </p>
                  </td>
                  <td class="text-end" @click.stop>
                    <input :value="flat.row.price" type="text" inputmode="decimal" dir="ltr"
                      class="gui-input gui-num h-10! min-h-10! w-28 py-0! text-end text-sm! leading-normal!"
                      :aria-invalid="touched && errors.get(flat.row.id)?.price ? 'true' : undefined"
                      :aria-label="tr(`Unit price ${flat.row.id}`, `سعر وحدة ${flat.row.id}`)"
                      @input="setField(flat.row, 'price', ($event.target as HTMLInputElement).value)"
                      @keydown.esc="revertField(flat.row, 'price')"
                      @keydown.enter="($event.target as HTMLInputElement).blur()" />
                    <p v-if="touched && errors.get(flat.row.id)?.price" class="pt-1 text-xs font-semibold" style="color: var(--gui-danger)">
                      {{ errors.get(flat.row.id)?.price }}
                    </p>
                  </td>
                  <td @click.stop>
                    <input :value="flat.row.discount" type="text" inputmode="numeric" dir="ltr"
                      class="gui-input gui-num h-10! min-h-10! w-20 py-0! text-center text-sm! leading-normal!"
                      :aria-invalid="touched && errors.get(flat.row.id)?.discount ? 'true' : undefined"
                      :aria-label="tr(`Discount percent ${flat.row.id}`, `نسبة خصم ${flat.row.id}`)"
                      @input="setField(flat.row, 'discount', ($event.target as HTMLInputElement).value)"
                      @keydown.esc="revertField(flat.row, 'discount')"
                      @keydown.enter="($event.target as HTMLInputElement).blur()" />
                    <p v-if="touched && errors.get(flat.row.id)?.discount" class="pt-1 text-xs font-semibold" style="color: var(--gui-danger)">
                      {{ errors.get(flat.row.id)?.discount }}
                    </p>
                  </td>
                  <td class="text-end">
                    <strong class="gui-num whitespace-nowrap text-sm font-bold">{{ fmtMoney(lineTotal(flat.row), lang) }}</strong>
                  </td>
                  <td @click.stop @keydown.stop>
                    <GuiIconButton :label="tr(`Delete ${flat.row.name || flat.row.id}`, `حذف ${flat.row.name || flat.row.id}`)"
                      class="size-9!" @click="deleteEditableRow(flat.row)">
                      <Trash2 :size="16" aria-hidden="true" style="color: var(--gui-danger)" />
                    </GuiIconButton>
                  </td>
                </template>

                <!-- tree -->
                <template v-else>
                  <td>
                    <span class="flex min-w-56 items-center gap-1.5"
                      :style="{ paddingInlineStart: `${flat.depth * 1.6}rem` }">
                      <button v-if="flat.hasChildren" type="button"
                        class="grid size-9 flex-none place-items-center rounded-md"
                        :aria-expanded="expanded.has(flat.row.id)"
                        :aria-label="expanded.has(flat.row.id)
                          ? tr(`Collapse ${loc(flat.row, 'name')}`, `طي ${loc(flat.row, 'name')}`)
                          : tr(`Expand ${loc(flat.row, 'name')}`, `توسيع ${loc(flat.row, 'name')}`)"
                        @click.stop="toggleExpand(flat.row.id)" @keydown.stop>
                        <ChevronDown v-if="expanded.has(flat.row.id)" :size="16" aria-hidden="true" />
                        <ChevronRight v-else :size="16" aria-hidden="true" class="rtl:rotate-180" />
                      </button>
                      <span v-else class="size-9 flex-none" aria-hidden="true" />
                      <span class="gui-dot flex-none" aria-hidden="true"
                        :style="{ background: flat.depth === 0 ? 'var(--gui-brand)' : flat.hasChildren ? 'var(--gui-accent)' : 'var(--gui-line-strong)' }" />
                      <strong :class="['truncate text-sm', flat.depth === 0 ? 'font-bold' : 'font-semibold']">
                        {{ loc(flat.row, 'name') }}
                      </strong>
                    </span>
                  </td>
                  <td><code dir="ltr" class="gui-num text-[13px] font-semibold" style="color: var(--gui-brand-strong)">{{ flat.row.code }}</code></td>
                  <td class="whitespace-nowrap">{{ loc(flat.row, 'type') }}</td>
                  <td class="gui-num text-center">{{ fmtNum(Number(flat.row.count), lang) }}</td>
                  <td class="text-end"><strong class="gui-num whitespace-nowrap text-sm font-bold">{{ fmtMoney(Number(flat.row.amount), lang) }}</strong></td>
                  <td><StatusBadge :lang="lang" size="sm" class="whitespace-nowrap" :status="flat.row.status as StatusKey" /></td>
                </template>
              </tr>
            </tbody>
            <tfoot v-if="kind === 'finance' || kind === 'editable'">
              <tr class="[&>td]:px-3! [&>td]:py-2.5!" style="background: var(--gui-surface-2)">
                <td v-if="selectable" />
                <template v-if="kind === 'finance'">
                  <td colspan="3" class="text-sm font-bold">
                    {{ tr("Totals (filtered)", "الإجماليات (حسب الفلتر)") }}
                  </td>
                  <td class="text-end"><strong class="gui-num whitespace-nowrap text-sm font-bold">{{ fmtMoney(financeTotals.debit, lang) }}</strong></td>
                  <td class="text-end"><strong class="gui-num whitespace-nowrap text-sm font-bold" style="color: var(--gui-success)">{{ fmtMoney(financeTotals.credit, lang) }}</strong></td>
                  <td class="text-end"><strong class="gui-num whitespace-nowrap text-sm font-bold">{{ fmtMoney(financeTotals.debit - financeTotals.credit, lang) }}</strong></td>
                  <td />
                </template>
                <template v-else>
                  <td colspan="5" class="text-sm font-bold">
                    {{ tr("Grand total (all items)", "الإجمالي العام (كل الأصناف)") }}
                    <span v-if="dirty" class="text-xs font-semibold" style="color: var(--gui-warning)">
                      · {{ tr("unsaved", "غير محفوظ") }}
                    </span>
                  </td>
                  <td class="text-end"><strong class="gui-num whitespace-nowrap text-[15px] font-bold">{{ fmtMoney(editableTotal, lang) }}</strong></td>
                  <td />
                </template>
              </tr>
            </tfoot>
          </table>
        </div>
      </AsyncBoundary>

      <!-- footer / pagination -->
      <footer class="flex flex-wrap items-center gap-x-3 gap-y-2 border-t px-4 py-2.5 sm:px-5"
        style="border-color: var(--gui-line)">
        <span class="text-[13px] gui-muted" aria-live="polite">
          <template v-if="totalUnits === 0">{{ tr("No rows", "مفيش صفوف") }}</template>
          <template v-else-if="kind === 'tree'">
            {{ tr(
              `Groups ${safePage * pageSize + 1}–${Math.min(totalUnits, safePage * pageSize + pageSize)} of ${totalUnits} · ${view.length} rows shown`,
              `مجموعات ${fmtNum(safePage * pageSize + 1, lang)}–${fmtNum(Math.min(totalUnits, safePage * pageSize + pageSize), lang)} من ${fmtNum(totalUnits, lang)} · ظاهر ${fmtNum(view.length, lang)} صف`) }}
          </template>
          <template v-else>
            {{ tr(
              `${safePage * pageSize + 1}–${Math.min(totalUnits, safePage * pageSize + pageSize)} of ${totalUnits}`,
              `${fmtNum(safePage * pageSize + 1, lang)}–${fmtNum(Math.min(totalUnits, safePage * pageSize + pageSize), lang)} من ${fmtNum(totalUnits, lang)}`) }}
          </template>
        </span>
        <label class="ms-auto flex items-center gap-2 text-[13px] gui-muted">
          {{ kind === "tree" ? tr("Groups per page", "مجموعات في الصفحة") : tr("Per page", "في الصفحة") }}
          <select v-model.number="pageSize"
            class="gui-input h-9! min-h-9! w-auto! py-0! text-[13px]! leading-normal!"
            :aria-label="tr('Rows per page', 'عدد الصفوف في الصفحة')">
            <option v-for="n in [5, 6, 10, 20]" :key="n" :value="n">{{ fmtNum(n, lang) }}</option>
          </select>
        </label>
        <nav class="flex items-center gap-1" :aria-label="tr('Pagination', 'الصفحات')">
          <GuiIconButton :label="tr('Previous page', 'الصفحة اللي قبلها')" class="size-9!"
            :disabled="safePage === 0" @click="page = safePage - 1">
            <ChevronLeft :size="16" aria-hidden="true" class="rtl:rotate-180" />
          </GuiIconButton>
          <template v-for="(i, k) in pageWindow" :key="k">
            <span v-if="i === '…'" class="px-1 gui-muted" aria-hidden="true">…</span>
            <button v-else type="button"
              class="gui-page-btn gui-num grid size-9 min-h-9! min-w-9! place-items-center rounded-md text-[13px] font-semibold"
              :style="safePage === i
                ? { background: 'var(--gui-brand)', color: 'var(--gui-brand-ink)' }
                : { color: 'var(--gui-muted)' }"
              :aria-label="tr(`Page ${i + 1}`, `صفحة ${fmtNum(i + 1, lang)}`)"
              :aria-current="safePage === i ? 'page' : undefined" @click="page = i">
              {{ fmtNum(i + 1, lang) }}
            </button>
          </template>
          <GuiIconButton :label="tr('Next page', 'الصفحة اللي بعدها')" class="size-9!"
            :disabled="safePage >= pages - 1" @click="page = safePage + 1">
            <ChevronRight :size="16" aria-hidden="true" class="rtl:rotate-180" />
          </GuiIconButton>
        </nav>
      </footer>
    </GuiCard>
    <ToastStack :toasts="toasts" :lang="lang" @dismiss="dismiss" />
  </GuiRoot>
</template>
