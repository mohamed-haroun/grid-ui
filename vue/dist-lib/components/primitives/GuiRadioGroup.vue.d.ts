export interface GuiRadioOption {
    value: string;
    label: string;
    hint?: string;
    disabled?: boolean;
}
type __VLS_Props = {
    options: GuiRadioOption[];
    label?: string;
    name?: string;
    orientation?: "vertical" | "horizontal";
    disabled?: boolean;
};
type __VLS_PublicProps = __VLS_Props & {
    modelValue?: string;
};
declare const _default: import("vue").DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:modelValue": (value: string) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: string) => any) | undefined;
}>, {
    orientation: "vertical" | "horizontal";
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
