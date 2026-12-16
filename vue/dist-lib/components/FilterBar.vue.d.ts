import { type GuiCommonProps } from "../lib/utils";
import type { StatusKey } from "../lib/utils";
export interface FilterState {
    query: string;
    statuses: StatusKey[];
    cities: string[];
    channels: string[];
    assignees: string[];
    maxAmount: number;
    datePreset: "today" | "week" | "month" | "all";
}
export declare const EMPTY_FILTERS: FilterState;
export declare const countActiveFilters: (f: FilterState) => number;
declare const _default: import("vue").DefineComponent<GuiCommonProps & {
    variant?: "horizontal" | "sidebar" | "chips";
    resultCount?: number;
    totalCount?: number;
} & {
    modelValue?: FilterState;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:modelValue": (value: FilterState) => any;
}, string, import("vue").PublicProps, Readonly<GuiCommonProps & {
    variant?: "horizontal" | "sidebar" | "chips";
    resultCount?: number;
    totalCount?: number;
} & {
    modelValue?: FilterState;
}> & Readonly<{
    "onUpdate:modelValue"?: ((value: FilterState) => any) | undefined;
}>, {
    variant: "horizontal" | "sidebar" | "chips";
    totalCount: number;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
