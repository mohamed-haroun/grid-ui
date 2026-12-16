import { type GuiCommonProps } from "../lib/utils";
export interface FieldError {
    /** id of the input element — clicking scrolls to and focuses it. */
    fieldId: string;
    label: string;
    message: string;
    section?: string;
}
export declare const DEMO_ERRORS: FieldError[];
declare const _default: import("vue").DefineComponent<GuiCommonProps & {
    errors?: FieldError[];
    title?: string;
    variant?: "error" | "success";
    dismissible?: boolean;
    autoFocus?: boolean;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    dismiss: () => any;
    jump: (error: FieldError) => any;
}, string, import("vue").PublicProps, Readonly<GuiCommonProps & {
    errors?: FieldError[];
    title?: string;
    variant?: "error" | "success";
    dismissible?: boolean;
    autoFocus?: boolean;
}> & Readonly<{
    onDismiss?: (() => any) | undefined;
    onJump?: ((error: FieldError) => any) | undefined;
}>, {
    variant: "error" | "success";
    dismissible: boolean;
    errors: FieldError[];
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
