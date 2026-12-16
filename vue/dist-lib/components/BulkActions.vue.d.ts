import { type GuiCommonProps } from "../lib/utils";
export type BulkAction = "assign" | "tag" | "export" | "archive" | "delete";
type __VLS_Props = GuiCommonProps & {
    variant?: "floating" | "inline";
    /** Omit for the self-contained demo (starts at 4). */
    count?: number;
    totalAmount?: number;
};
declare const _default: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    clear: () => any;
    action: (action: BulkAction, payload?: string | undefined) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    onClear?: (() => any) | undefined;
    onAction?: ((action: BulkAction, payload?: string | undefined) => any) | undefined;
}>, {
    variant: "floating" | "inline";
    totalAmount: number;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
