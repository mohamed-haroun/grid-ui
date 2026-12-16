/**
 * Non-modal popover: fixed-positioned (never clipped by card overflow),
 * flips above the trigger near the viewport bottom, closes on outside
 * click / Escape, focus moves in and returns to the trigger.
 */
type __VLS_Props = {
    align?: "start" | "end" | "center";
    label?: string;
};
type __VLS_PublicProps = __VLS_Props & {
    "open"?: boolean;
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
declare const __VLS_component: import("vue").DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:open": (value: boolean) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:open"?: ((value: boolean) => any) | undefined;
}>, {
    align: "start" | "end" | "center";
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: __VLS_WithSlots<typeof __VLS_component, __VLS_Slots>;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
