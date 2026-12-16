import { type GuiCommonProps } from "../../lib/utils";
export interface KanbanCard {
    id: string;
    title: string;
    tag?: string;
    meta?: string;
    assignees?: string[];
}
export interface KanbanColumn {
    id: string;
    title: string;
    color?: string;
    cards: KanbanCard[];
}
declare const _default: import("vue").DefineComponent<GuiCommonProps & {
    /** v-model = columns (drag, move buttons and inline add all emit updates). */
    modelValue: KanbanColumn[];
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    change: (columns: KanbanColumn[]) => any;
    "update:modelValue": (value: KanbanColumn[]) => any;
}, string, import("vue").PublicProps, Readonly<GuiCommonProps & {
    /** v-model = columns (drag, move buttons and inline add all emit updates). */
    modelValue: KanbanColumn[];
}> & Readonly<{
    onChange?: ((columns: KanbanColumn[]) => any) | undefined;
    "onUpdate:modelValue"?: ((value: KanbanColumn[]) => any) | undefined;
}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
