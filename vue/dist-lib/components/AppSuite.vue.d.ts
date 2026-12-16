import { type GuiCommonProps } from "../lib/utils";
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
export type AppSuiteKind = "register" | "login" | "multi-step" | "upload" | "payment" | "settings-form" | "dashboard" | "reports" | "settings";
export type AppSuiteState = "ready" | "loading" | "empty" | "error" | "success";
export interface RegisterValues {
    name: string;
    email: string;
    phone: string;
    password: string;
    terms: boolean;
}
export interface LoginValues {
    identifier: string;
    password: string;
    remember: boolean;
}
export interface MultiStepValues {
    name: string;
    email: string;
    storeName: string;
    businessType: string;
    city: string;
    channels: string[];
    teamSize: string;
    notifyWhatsApp: boolean;
    terms: boolean;
}
export interface UploadFileMeta {
    name: string;
    size: number;
    type: string;
    status: "done" | "error" | "uploading";
}
export interface PaymentValues {
    method: "card" | "wallet" | "cod" | "transfer";
    total: number;
    currency: string;
    discountCode: string;
    cardLast4?: string;
    walletPhone?: string;
    walletProvider?: string;
    reference?: string;
}
export interface SettingsFormValues {
    storeName: string;
    slug: string;
    email: string;
    phone: string;
    city: string;
    currency: string;
    language: "ar" | "en";
    timezone: string;
    bio: string;
    logoName: string;
    notifyOrders: boolean;
    notifyLowStock: boolean;
    publicStore: boolean;
}
export interface ReportRequest {
    type: string;
    preset: string;
    from: string;
    to: string;
    format: "csv" | "xlsx" | "pdf";
    includeTotals: boolean;
    includeCancelled: boolean;
}
export type AppSuitePayload = {
    kind: "register";
    values: RegisterValues;
} | {
    kind: "login";
    values: LoginValues;
} | {
    kind: "multi-step";
    values: MultiStepValues;
} | {
    kind: "upload";
    files: UploadFileMeta[];
} | {
    kind: "payment";
    values: PaymentValues;
} | {
    kind: "settings-form";
    values: SettingsFormValues;
} | {
    kind: "dashboard";
    period: string;
} | {
    kind: "reports";
    values: ReportRequest;
} | {
    kind: "settings";
    section: string;
    values: Record<string, unknown>;
};
declare const _default: import("vue").DefineComponent<GuiCommonProps & {
    kind?: AppSuiteKind;
    state?: AppSuiteState;
    title?: string;
    subtitle?: string;
    /** Payment kind: order subtotal before shipping/fees/discount. */
    amount?: number;
    currency?: string;
    /** Awaited on submit; throw to show the error banner and keep entries. */
    onSubmit?: (payload: AppSuitePayload) => void | Promise<void>;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    action: (name: string, detail?: unknown) => any;
    cancel: () => any;
    submit: (payload: AppSuitePayload) => any;
    retry: () => any;
}, string, import("vue").PublicProps, Readonly<GuiCommonProps & {
    kind?: AppSuiteKind;
    state?: AppSuiteState;
    title?: string;
    subtitle?: string;
    /** Payment kind: order subtotal before shipping/fees/discount. */
    amount?: number;
    currency?: string;
    /** Awaited on submit; throw to show the error banner and keep entries. */
    onSubmit?: (payload: AppSuitePayload) => void | Promise<void>;
}> & Readonly<{
    onAction?: ((name: string, detail?: unknown) => any) | undefined;
    onCancel?: (() => any) | undefined;
    onSubmit?: ((payload: AppSuitePayload) => any) | undefined;
    onRetry?: (() => any) | undefined;
}>, {
    currency: string;
    state: AppSuiteState;
    kind: AppSuiteKind;
    amount: number;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
