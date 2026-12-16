export interface GuiToggleOption {
    value: string;
    label: string;
    disabled?: boolean;
}
type __VLS_Props = {
    options: GuiToggleOption[];
    type?: "single" | "multiple";
    label?: string;
    variant?: "default" | "outline";
    disabled?: boolean;
};
type __VLS_PublicProps = __VLS_Props & {
    modelValue?: string | string[];
};
declare const _default: import("vue").DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:modelValue": (value: string | string[]) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: string | string[]) => any) | undefined;
}>, {
    type: "single" | "multiple";
    variant: "default" | "outline";
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
