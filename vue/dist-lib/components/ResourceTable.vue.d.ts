import { type AsyncState, type GuiCommonProps, type StatusKey } from "../lib/utils";
import type { VNode } from "vue";
export interface ResourceColumn<Row> {
    key: string;
    header: {
        en: string;
        ar: string;
    } | string;
    sortable?: boolean;
    align?: "start" | "end" | "center";
    hideable?: boolean;
    value?: (row: Row) => string | number;
    /** Return a VNode (h(...)) or string. Or use the `cell-<key>` slot. */
    render?: (row: Row) => VNode | string;
}
declare const _default: <Row extends {
    id: string | number;
}>(__VLS_props: NonNullable<Awaited<typeof __VLS_setup>>["props"], __VLS_ctx?: __VLS_PrettifyLocal<Pick<NonNullable<Awaited<typeof __VLS_setup>>, "attrs" | "emit" | "slots">>, __VLS_expose?: NonNullable<Awaited<typeof __VLS_setup>>["expose"], __VLS_setup?: Promise<{
    props: __VLS_PrettifyLocal<Pick<Partial<{}> & Omit<{
        readonly onAdd?: (() => any) | undefined;
        readonly onRetry?: (() => any) | undefined;
        readonly "onUpdate:selected"?: ((value: (string | number)[]) => any) | undefined;
        readonly onRowClick?: ((row: Row) => any) | undefined;
        readonly onEdit?: ((row: Row) => any) | undefined;
    } & import("vue").VNodeProps & import("vue").AllowedComponentProps & import("vue").ComponentCustomProps, never>, "onRetry" | "onAdd" | "onUpdate:selected" | "onRowClick" | "onEdit"> & (GuiCommonProps & {
        rows?: Row[];
        columns?: Array<ResourceColumn<Row>>;
        variant?: "connected" | "compact" | "cards";
        state?: AsyncState;
        title?: string;
        subtitle?: string;
        pageSize?: number;
        searchable?: boolean;
        selectable?: boolean;
        statusFilters?: StatusKey[];
        getStatus?: (row: Row) => StatusKey | undefined;
        searchText?: (row: Row) => string;
    } & {
        /** v-model:selected = selected row ids. */
        selected?: Array<string | number>;
    }) & Partial<{}>> & import("vue").PublicProps;
    expose(exposed: import("vue").ShallowUnwrapRef<{}>): void;
    attrs: any;
    slots: {
        [x: `cell-${string}`]: ((props: {
            row: Row;
            column: ResourceColumn<Row>;
        }) => any) | undefined;
    };
    emit: (((evt: "add") => void) & ((evt: "retry") => void) & ((evt: "rowClick", row: Row) => void) & ((evt: "edit", row: Row) => void)) & ((evt: "update:selected", value: (string | number)[]) => void);
}>) => import("vue").VNode & {
    __ctx?: Awaited<typeof __VLS_setup>;
};
export default _default;
type __VLS_PrettifyLocal<T> = {
    [K in keyof T]: T[K];
} & {};
