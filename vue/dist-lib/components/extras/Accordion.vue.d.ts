import { type Component } from "vue";
import { type GuiCommonProps } from "../../lib/utils";
export interface AccordionItem {
    title: string;
    body?: string;
    icon?: Component;
}
type __VLS_Props = GuiCommonProps & {
    items: AccordionItem[];
    multiple?: boolean;
    defaultOpen?: number[];
};
declare var __VLS_14: `item-${number}`, __VLS_15: {
    item: AccordionItem;
};
type __VLS_Slots = {} & {
    [K in NonNullable<typeof __VLS_14>]?: (props: typeof __VLS_15) => any;
};
declare const __VLS_component: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    multiple: boolean;
    defaultOpen: number[];
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: __VLS_WithSlots<typeof __VLS_component, __VLS_Slots>;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
