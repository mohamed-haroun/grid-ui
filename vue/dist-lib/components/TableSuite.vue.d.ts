import { type AsyncState, type GuiCommonProps } from "../lib/utils";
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
export type TableSuiteKind = "orders" | "employees" | "products" | "finance" | "editable" | "tree";
export interface TableSuiteOrderRow {
    id: string;
    customer: string;
    customerEn?: string;
    phone: string;
    city: string;
    cityEn?: string;
    items: number;
    date: string;
    total: number;
    channel?: string;
    fulfilment: "new" | "processing" | "shipped" | "delivered" | "cancelled";
    payment: "paid" | "pending" | "partial" | "overdue";
}
export interface TableSuiteEmployeeRow {
    id: string;
    name: string;
    nameEn?: string;
    role: string;
    roleEn?: string;
    dept: string;
    deptEn?: string;
    today: "present" | "late" | "remote" | "leave" | "absent";
    checkIn?: string;
    attendanceRate: number;
    performance: number;
    overtimeHours: number;
}
export interface TableSuiteProductRow {
    id: string;
    name: string;
    nameEn?: string;
    sku: string;
    category: string;
    categoryEn?: string;
    price: number;
    stock: number;
    capacity: number;
    sold: number;
    status: "active" | "draft" | "archived";
}
export interface TableSuiteFinanceRow {
    id: string;
    date: string;
    ref: string;
    account: string;
    accountEn?: string;
    description: string;
    descriptionEn?: string;
    debit: number;
    credit: number;
    reconciled: boolean;
}
export interface TableSuiteEditableRow {
    id: string;
    name: string;
    nameEn?: string;
    category: string;
    categoryEn?: string;
    qty: number;
    price: number;
    discount: number;
}
export interface TableSuiteTreeRow {
    id: string;
    parentId?: string | null;
    name: string;
    nameEn?: string;
    code: string;
    type: string;
    typeEn?: string;
    count: number;
    amount: number;
    status: "active" | "draft" | "archived";
}
export type TableSuiteRow = TableSuiteOrderRow | TableSuiteEmployeeRow | TableSuiteProductRow | TableSuiteFinanceRow | TableSuiteEditableRow | TableSuiteTreeRow;
declare const _default: import("vue").DefineComponent<GuiCommonProps & {
    kind?: TableSuiteKind;
    rows?: TableSuiteRow[];
    state?: AsyncState;
    title?: string;
    subtitle?: string;
    pageSize?: number;
    searchable?: boolean;
    selectable?: boolean;
} & {
    /** v-model:selected = selected row ids. */
    selected?: Array<string | number>;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    add: () => any;
    retry: () => any;
    "update:selected": (value: (string | number)[]) => any;
    rowClick: (row: TableSuiteRow) => any;
    bulkAction: (action: string, ids: (string | number)[]) => any;
    save: (rows: TableSuiteEditableRow[]) => any;
}, string, import("vue").PublicProps, Readonly<GuiCommonProps & {
    kind?: TableSuiteKind;
    rows?: TableSuiteRow[];
    state?: AsyncState;
    title?: string;
    subtitle?: string;
    pageSize?: number;
    searchable?: boolean;
    selectable?: boolean;
} & {
    /** v-model:selected = selected row ids. */
    selected?: Array<string | number>;
}> & Readonly<{
    onAdd?: (() => any) | undefined;
    onRetry?: (() => any) | undefined;
    "onUpdate:selected"?: ((value: (string | number)[]) => any) | undefined;
    onRowClick?: ((row: TableSuiteRow) => any) | undefined;
    onBulkAction?: ((action: string, ids: (string | number)[]) => any) | undefined;
    onSave?: ((rows: TableSuiteEditableRow[]) => any) | undefined;
}>, {
    state: AsyncState;
    pageSize: number;
    searchable: boolean;
    selectable: boolean;
    kind: TableSuiteKind;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
