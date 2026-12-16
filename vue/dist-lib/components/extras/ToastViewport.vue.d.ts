import { type GuiCommonProps } from "../../lib/utils";
import type { ToastItem } from "./toast";
type __VLS_Props = GuiCommonProps & {
    toasts: ToastItem[];
};
declare const _default: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    pause: (id: number) => any;
    dismiss: (id: number) => any;
    resume: (id: number) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    onPause?: ((id: number) => any) | undefined;
    onDismiss?: ((id: number) => any) | undefined;
    onResume?: ((id: number) => any) | undefined;
}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
