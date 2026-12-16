import { type GuiCommonProps } from "../../lib/utils";
export interface GuiCrumb {
    label: string;
    href?: string;
    current?: boolean;
}
type __VLS_Props = GuiCommonProps & {
    items: GuiCrumb[];
    label?: string;
};
declare const _default: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
