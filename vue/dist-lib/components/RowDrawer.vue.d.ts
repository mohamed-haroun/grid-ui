import { type GuiCommonProps, type OrderRow, type StatusKey } from "../lib/utils";
type __VLS_Props = GuiCommonProps & {
    row?: OrderRow;
};
type __VLS_PublicProps = __VLS_Props & {
    /** v-model:open. Omit the trigger slot to control it yourself. */
    "open"?: boolean;
};
declare var __VLS_5: {};
type __VLS_Slots = {} & {
    trigger?: (props: typeof __VLS_5) => any;
};
declare const __VLS_component: import("vue").DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    close: () => any;
    statusChange: (status: StatusKey, row: OrderRow) => any;
    save: (row: OrderRow) => any;
    "update:open": (value: boolean) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    onClose?: (() => any) | undefined;
    onStatusChange?: ((status: StatusKey, row: OrderRow) => any) | undefined;
    onSave?: ((row: OrderRow) => any) | undefined;
    "onUpdate:open"?: ((value: boolean) => any) | undefined;
}>, {
    row: OrderRow;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: __VLS_WithSlots<typeof __VLS_component, __VLS_Slots>;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
