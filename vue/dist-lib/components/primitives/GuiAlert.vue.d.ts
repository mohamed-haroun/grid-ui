import { type GuiCommonProps } from "../../lib/utils";
export type GuiAlertVariant = "default" | "destructive" | "success" | "warning" | "info";
type __VLS_Props = GuiCommonProps & {
    variant?: GuiAlertVariant;
    title?: string;
    dismissible?: boolean;
};
declare var __VLS_5: {}, __VLS_7: {};
type __VLS_Slots = {} & {
    default?: (props: typeof __VLS_5) => any;
} & {
    action?: (props: typeof __VLS_7) => any;
};
declare const __VLS_component: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    dismiss: () => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    onDismiss?: (() => any) | undefined;
}>, {
    variant: GuiAlertVariant;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: __VLS_WithSlots<typeof __VLS_component, __VLS_Slots>;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
