import { type Lang } from "../../lib/utils";
type __VLS_Props = {
    open: boolean;
    lang?: Lang;
    title?: string;
    description?: string;
    width?: number;
};
declare var __VLS_16: {}, __VLS_18: {};
type __VLS_Slots = {} & {
    default?: (props: typeof __VLS_16) => any;
} & {
    footer?: (props: typeof __VLS_18) => any;
};
declare const __VLS_component: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    close: () => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    onClose?: (() => any) | undefined;
}>, {
    lang: Lang;
    width: number;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: __VLS_WithSlots<typeof __VLS_component, __VLS_Slots>;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
