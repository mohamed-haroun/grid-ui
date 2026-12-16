import type { AsyncState, Lang } from "../../lib/utils";
type __VLS_Props = {
    state: AsyncState;
    lang?: Lang;
    emptyTitle?: string;
    emptyHint?: string;
    retryable?: boolean;
};
declare var __VLS_17: {}, __VLS_19: {};
type __VLS_Slots = {} & {
    emptyAction?: (props: typeof __VLS_17) => any;
} & {
    default?: (props: typeof __VLS_19) => any;
};
declare const __VLS_component: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    retry: () => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    onRetry?: (() => any) | undefined;
}>, {
    lang: Lang;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: __VLS_WithSlots<typeof __VLS_component, __VLS_Slots>;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
