import { type GuiCommonProps } from "../../lib/utils";
type __VLS_Props = GuiCommonProps & {
    variant?: "inbox" | "search" | "error" | "success";
    title?: string;
    hint?: string;
    compact?: boolean;
};
declare var __VLS_9: {};
type __VLS_Slots = {} & {
    action?: (props: typeof __VLS_9) => any;
};
declare const __VLS_component: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    variant: "inbox" | "search" | "error" | "success";
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: __VLS_WithSlots<typeof __VLS_component, __VLS_Slots>;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
