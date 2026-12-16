import { type GuiCommonProps } from "../lib/utils";
type __VLS_Props = GuiCommonProps & {
    variant?: "dialog" | "inline";
    title?: string;
    description?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    tone?: "danger" | "warning" | "neutral";
    typeToConfirm?: string;
    requireReason?: boolean;
    consequences?: string[];
    /** Return a promise to show the loading state until it settles. */
    onConfirm?: (reason?: string) => void | Promise<void>;
};
type __VLS_PublicProps = __VLS_Props & {
    "open"?: boolean;
};
declare var __VLS_5: {};
type __VLS_Slots = {} & {
    trigger?: (props: typeof __VLS_5) => any;
};
declare const __VLS_component: import("vue").DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    cancel: () => any;
    "update:open": (value: boolean) => any;
    confirm: (reason?: string | undefined) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    onCancel?: (() => any) | undefined;
    "onUpdate:open"?: ((value: boolean) => any) | undefined;
    onConfirm?: ((reason?: string | undefined) => any) | undefined;
}>, {
    tone: "danger" | "warning" | "neutral";
    variant: "dialog" | "inline";
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: __VLS_WithSlots<typeof __VLS_component, __VLS_Slots>;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
