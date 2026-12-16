import { type GuiCommonProps } from "../lib/utils";
import type { FilterState } from "./FilterBar.vue";
export interface SavedView {
    id: string;
    name: string;
    icon?: string;
    color?: string;
    count?: number;
    pinned?: boolean;
    isDefault?: boolean;
    shared?: boolean;
    filters?: Partial<FilterState>;
}
export declare const DEMO_VIEWS: SavedView[];
declare const _default: import("vue").DefineComponent<GuiCommonProps & {
    dirty?: boolean;
} & {
    /** v-model = views list; v-model:activeId = selected view. */
    modelValue?: SavedView[];
    activeId?: string;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    select: (view: SavedView) => any;
    "update:modelValue": (value: SavedView[]) => any;
    "update:activeId": (value: string) => any;
    saveCurrent: () => any;
}, string, import("vue").PublicProps, Readonly<GuiCommonProps & {
    dirty?: boolean;
} & {
    /** v-model = views list; v-model:activeId = selected view. */
    modelValue?: SavedView[];
    activeId?: string;
}> & Readonly<{
    onSelect?: ((view: SavedView) => any) | undefined;
    "onUpdate:modelValue"?: ((value: SavedView[]) => any) | undefined;
    "onUpdate:activeId"?: ((value: string) => any) | undefined;
    onSaveCurrent?: (() => any) | undefined;
}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
