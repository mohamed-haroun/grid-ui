/**
 * Menu dropdown: fixed-positioned so it is never clipped by card/table
 * overflow, flips above the trigger near the viewport bottom, full
 * keyboard support (arrows/Home/End/Esc/Tab), focus returns to trigger.
 */
type __VLS_Props = {
    align?: "start" | "end";
    label?: string;
};
declare var __VLS_1: {
    open: boolean;
}, __VLS_3: {
    close: () => void;
};
type __VLS_Slots = {} & {
    trigger?: (props: typeof __VLS_1) => any;
} & {
    default?: (props: typeof __VLS_3) => any;
};
declare const __VLS_component: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    align: "start" | "end";
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: __VLS_WithSlots<typeof __VLS_component, __VLS_Slots>;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
