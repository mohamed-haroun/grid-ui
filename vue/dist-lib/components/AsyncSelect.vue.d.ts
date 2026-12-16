import { type GuiCommonProps } from "../lib/utils";
export interface AsyncOption {
    id: string;
    label: string;
    hint?: string;
    avatar?: boolean;
    disabled?: boolean;
}
export declare const DEMO_CUSTOMERS: AsyncOption[];
/** Simulated API: 550ms latency, fails when the query contains "خطأ" or "error". */
export declare const demoFetcher: (query: string) => Promise<AsyncOption[]>;
declare const _default: import("vue").DefineComponent<GuiCommonProps & {
    label?: string;
    placeholder?: string;
    fetcher?: (query: string) => Promise<AsyncOption[]>;
    multiple?: boolean;
    allowCreate?: boolean;
    id?: string;
    error?: string;
    hint?: string;
    disabled?: boolean;
    required?: boolean;
} & {
    /** v-model: string | null (single) or string[] (multiple). */
    modelValue?: string | string[] | null;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    change: (value: string | string[] | null, option?: AsyncOption | AsyncOption[] | undefined) => any;
    "update:modelValue": (value: string | string[] | null) => any;
    create: (label: string) => any;
}, string, import("vue").PublicProps, Readonly<GuiCommonProps & {
    label?: string;
    placeholder?: string;
    fetcher?: (query: string) => Promise<AsyncOption[]>;
    multiple?: boolean;
    allowCreate?: boolean;
    id?: string;
    error?: string;
    hint?: string;
    disabled?: boolean;
    required?: boolean;
} & {
    /** v-model: string | null (single) or string[] (multiple). */
    modelValue?: string | string[] | null;
}> & Readonly<{
    onChange?: ((value: string | string[] | null, option?: AsyncOption | AsyncOption[] | undefined) => any) | undefined;
    "onUpdate:modelValue"?: ((value: string | string[] | null) => any) | undefined;
    onCreate?: ((label: string) => any) | undefined;
}>, {
    fetcher: (query: string) => Promise<AsyncOption[]>;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
