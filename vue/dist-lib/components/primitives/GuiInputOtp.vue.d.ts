import { type GuiCommonProps } from "../../lib/utils";
type __VLS_Props = GuiCommonProps & {
    length?: number;
    label?: string;
    disabled?: boolean;
    invalid?: boolean;
};
type __VLS_PublicProps = __VLS_Props & {
    modelValue?: string;
};
declare const _default: import("vue").DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:modelValue": (value: string) => any;
    complete: (code: string) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: string) => any) | undefined;
    onComplete?: ((code: string) => any) | undefined;
}>, {
    length: number;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
