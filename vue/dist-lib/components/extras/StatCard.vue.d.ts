import { type Component } from "vue";
import { type GuiCommonProps } from "../../lib/utils";
type __VLS_Props = GuiCommonProps & {
    label: string;
    value: string;
    delta?: number;
    hint?: string;
    icon?: Component;
    spark?: number[];
    variant?: "plain" | "gradient" | "compact";
};
declare const _default: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    click: () => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    onClick?: (() => any) | undefined;
}>, {
    variant: "plain" | "gradient" | "compact";
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
