import { type GuiCommonProps } from "../../lib/utils";
type __VLS_Props = GuiCommonProps & {
    /** ISO date → dot count/labels */
    events?: Record<string, number>;
    min?: string;
    max?: string;
};
type __VLS_PublicProps = __VLS_Props & {
    /** v-model = ISO yyyy-mm-dd */
    modelValue?: string;
};
declare const _default: import("vue").DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    change: (date: string) => any;
    "update:modelValue": (value: string) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    onChange?: ((date: string) => any) | undefined;
    "onUpdate:modelValue"?: ((value: string) => any) | undefined;
}>, {
    events: Record<string, number>;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
