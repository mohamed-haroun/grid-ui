import { type AsyncState, type GuiCommonProps } from "../lib/utils";
export type ActivityKind = "created" | "paid" | "status" | "comment" | "assigned" | "shipped" | "delivered" | "approved" | "edited";
export interface ActivityEvent {
    id: string;
    kind: ActivityKind;
    actor: string;
    title: {
        en: string;
        ar: string;
    } | string;
    detail?: string;
    at: string;
    amount?: number;
}
export declare const DEMO_ACTIVITY: ActivityEvent[];
declare const _default: import("vue").DefineComponent<GuiCommonProps & {
    state?: AsyncState;
    composer?: boolean;
    currentUser?: string;
    pageSize?: number;
    bare?: boolean;
} & {
    modelValue?: ActivityEvent[];
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:modelValue": (value: ActivityEvent[]) => any;
    retry: () => any;
    addNote: (text: string) => any;
}, string, import("vue").PublicProps, Readonly<GuiCommonProps & {
    state?: AsyncState;
    composer?: boolean;
    currentUser?: string;
    pageSize?: number;
    bare?: boolean;
} & {
    modelValue?: ActivityEvent[];
}> & Readonly<{
    "onUpdate:modelValue"?: ((value: ActivityEvent[]) => any) | undefined;
    onRetry?: (() => any) | undefined;
    onAddNote?: ((text: string) => any) | undefined;
}>, {
    state: AsyncState;
    pageSize: number;
    composer: boolean;
    currentUser: string;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
