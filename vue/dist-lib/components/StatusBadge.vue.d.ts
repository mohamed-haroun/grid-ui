import { type GuiCommonProps, type StatusKey, type StatusTone } from "../lib/utils";
type __VLS_Props = GuiCommonProps & {
    status?: StatusKey;
    label?: string;
    tone?: StatusTone;
    variant?: "dot" | "soft" | "solid";
    size?: "sm" | "md";
    pulse?: boolean;
    icon?: boolean;
};
declare const _default: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    size: "sm" | "md";
    variant: "dot" | "soft" | "solid";
    status: StatusKey;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
