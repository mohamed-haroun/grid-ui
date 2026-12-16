import { type GuiCommonProps } from "../lib/utils";
export type ExportFormat = "csv" | "xlsx" | "json" | "pdf";
export type ExportScope = "filtered" | "selected" | "all";
type __VLS_Props = GuiCommonProps & {
    rows?: Array<Record<string, unknown>>;
    counts?: Record<ExportScope, number>;
    filename?: string;
    variant?: "menu" | "panel";
};
declare const _default: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    export: (format: ExportFormat, scope: ExportScope, columns: string[]) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    onExport?: ((format: ExportFormat, scope: ExportScope, columns: string[]) => any) | undefined;
}>, {
    variant: "menu" | "panel";
    counts: Record<ExportScope, number>;
    filename: string;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
