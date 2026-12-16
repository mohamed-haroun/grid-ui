import { type GuiCommonProps } from "../../lib/utils";
export interface GuiTab {
    id: string;
    label: string;
    badge?: number;
}
type __VLS_Props = GuiCommonProps & {
    tabs: GuiTab[];
    variant?: "pills" | "underline" | "boxed";
};
type __VLS_PublicProps = __VLS_Props & {
    /** v-model = active tab id; content via `tab-<id>` slots. */
    modelValue?: string;
};
declare var __VLS_6: `tab-${string}`, __VLS_7: {
    tab: GuiTab;
};
type __VLS_Slots = {} & {
    [K in NonNullable<typeof __VLS_6>]?: (props: typeof __VLS_7) => any;
};
declare const __VLS_component: import("vue").DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:modelValue": (value: string) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: string) => any) | undefined;
}>, {
    variant: "pills" | "underline" | "boxed";
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: __VLS_WithSlots<typeof __VLS_component, __VLS_Slots>;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
