import { type GuiCommonProps } from "../../lib/utils";
import type { Component } from "vue";
export interface CommandItem {
    id: string;
    label: string;
    group?: string;
    hint?: string;
    icon?: Component;
    keywords?: string;
    run: () => void;
}
declare const _default: __VLS_WithSlots<import("vue").DefineComponent<GuiCommonProps & {
    commands: CommandItem[];
    hotkey?: boolean;
} & {
    /** v-model:open. Ctrl/⌘+K toggles when `hotkey` is on. */
    open?: boolean;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:open": (value: boolean) => any;
}, string, import("vue").PublicProps, Readonly<GuiCommonProps & {
    commands: CommandItem[];
    hotkey?: boolean;
} & {
    /** v-model:open. Ctrl/⌘+K toggles when `hotkey` is on. */
    open?: boolean;
}> & Readonly<{
    "onUpdate:open"?: ((value: boolean) => any) | undefined;
}>, {
    hotkey: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>, {
    trigger?: (props: {}) => any;
}>;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
