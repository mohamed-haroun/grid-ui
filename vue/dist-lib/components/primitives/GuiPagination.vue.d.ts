import { type GuiCommonProps } from "../../lib/utils";
type __VLS_Props = GuiCommonProps & {
    totalPages: number;
    siblingCount?: number;
    disabled?: boolean;
};
type __VLS_PublicProps = __VLS_Props & {
    modelValue?: number;
};
declare const _default: import("vue").DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:modelValue": (value: number) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: number) => any) | undefined;
}>, {
    siblingCount: number;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
