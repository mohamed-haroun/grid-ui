import { type GuiCommonProps } from "../lib/utils";
type __VLS_Props = GuiCommonProps & {
    label?: string;
    error?: string;
    hint?: string;
    disabled?: boolean;
    required?: boolean;
    actions?: boolean;
    id?: string;
};
type __VLS_PublicProps = __VLS_Props & {
    /** v-model = local digits (010…); change emits (local, international, valid). */
    modelValue?: string;
};
declare const _default: import("vue").DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    change: (local: string, international: string, valid: boolean) => any;
    "update:modelValue": (value: string) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    onChange?: ((local: string, international: string, valid: boolean) => any) | undefined;
    "onUpdate:modelValue"?: ((value: string) => any) | undefined;
}>, {
    actions: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
