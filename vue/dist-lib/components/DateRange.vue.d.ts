import { type GuiCommonProps } from "../lib/utils";
export interface DateRangeValue {
    from: string | null;
    to: string | null;
}
export declare const DATE_PRESETS: readonly [{
    readonly key: "today";
    readonly en: "Today";
    readonly ar: "النهارده";
    readonly range: () => DateRangeValue;
}, {
    readonly key: "yesterday";
    readonly en: "Yesterday";
    readonly ar: "امبارح";
    readonly range: () => DateRangeValue;
}, {
    readonly key: "week";
    readonly en: "Last 7 days";
    readonly ar: "آخر 7 أيام";
    readonly range: () => DateRangeValue;
}, {
    readonly key: "month";
    readonly en: "Last 30 days";
    readonly ar: "آخر 30 يوم";
    readonly range: () => DateRangeValue;
}, {
    readonly key: "this-month";
    readonly en: "This month";
    readonly ar: "الشهر دا";
    readonly range: () => DateRangeValue;
}, {
    readonly key: "last-month";
    readonly en: "Last month";
    readonly ar: "الشهر اللي فات";
    readonly range: () => DateRangeValue;
}];
declare const _default: import("vue").DefineComponent<GuiCommonProps & {
    label?: string;
    maxDate?: string;
    minDate?: string;
    error?: string;
    hint?: string;
    disabled?: boolean;
    id?: string;
} & {
    modelValue?: DateRangeValue;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:modelValue": (value: DateRangeValue) => any;
}, string, import("vue").PublicProps, Readonly<GuiCommonProps & {
    label?: string;
    maxDate?: string;
    minDate?: string;
    error?: string;
    hint?: string;
    disabled?: boolean;
    id?: string;
} & {
    modelValue?: DateRangeValue;
}> & Readonly<{
    "onUpdate:modelValue"?: ((value: DateRangeValue) => any) | undefined;
}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
