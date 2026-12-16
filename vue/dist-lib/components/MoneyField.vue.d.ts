import { type CurrencyCode, type GuiCommonProps } from "../lib/utils";
type __VLS_Props = GuiCommonProps & {
    label?: string;
    fixedCurrency?: boolean;
    min?: number;
    max?: number;
    step?: number;
    quickAmounts?: number[];
    showWords?: boolean;
    error?: string;
    hint?: string;
    disabled?: boolean;
    required?: boolean;
    placeholder?: string;
    id?: string;
};
type __VLS_PublicProps = __VLS_Props & {
    modelValue?: number | null;
    "currency"?: CurrencyCode;
};
declare const _default: import("vue").DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    change: (value: number | null, currency: "EGP" | "SAR" | "AED" | "KWD" | "USD") => any;
    "update:modelValue": (value: number | null) => any;
    "update:currency": (value: "EGP" | "SAR" | "AED" | "KWD" | "USD") => any;
}, string, import("vue").PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    onChange?: ((value: number | null, currency: "EGP" | "SAR" | "AED" | "KWD" | "USD") => any) | undefined;
    "onUpdate:modelValue"?: ((value: number | null) => any) | undefined;
    "onUpdate:currency"?: ((value: "EGP" | "SAR" | "AED" | "KWD" | "USD") => any) | undefined;
}>, {
    min: number;
    step: number;
    quickAmounts: number[];
    showWords: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
