import { type GuiToast, type Lang } from "../../lib/utils";
type __VLS_Props = {
    toasts: GuiToast[];
    lang?: Lang;
};
declare const _default: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    dismiss: (id: string) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    onDismiss?: ((id: string) => any) | undefined;
}>, {
    lang: Lang;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
