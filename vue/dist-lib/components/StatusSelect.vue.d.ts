import { type GuiCommonProps, type StatusKey } from "../lib/utils";
type __VLS_Props = GuiCommonProps & {
    options?: StatusKey[];
    variant?: "dot" | "soft" | "solid";
    disabled?: boolean;
};
type __VLS_PublicProps = __VLS_Props & {
    modelValue?: StatusKey;
};
declare const _default: import("vue").DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    change: (status: StatusKey) => any;
    "update:modelValue": (value: StatusKey) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    onChange?: ((status: StatusKey) => any) | undefined;
    "onUpdate:modelValue"?: ((value: StatusKey) => any) | undefined;
}>, {
    variant: "dot" | "soft" | "solid";
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
