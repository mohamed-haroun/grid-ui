import { type GuiCommonProps } from "../lib/utils";
export interface OrderFormValues {
    customerId: string | null;
    phone: string;
    city: string;
    address: string;
    amount: number | null;
    payment: "cash" | "card" | "transfer" | "wallet";
    deposit: number | null;
    notes: string;
    notifyWhatsApp: boolean;
    giftWrap: boolean;
}
export declare const EMPTY_ORDER_FORM: OrderFormValues;
declare const _default: import("vue").DefineComponent<GuiCommonProps & {
    variant?: "single" | "two-column" | "steps";
    title?: string;
    initialValues?: Partial<OrderFormValues>;
    onSubmit?: (values: OrderFormValues) => void | Promise<void>;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    cancel: () => any;
    submit: (values: OrderFormValues) => any;
}, string, import("vue").PublicProps, Readonly<GuiCommonProps & {
    variant?: "single" | "two-column" | "steps";
    title?: string;
    initialValues?: Partial<OrderFormValues>;
    onSubmit?: (values: OrderFormValues) => void | Promise<void>;
}> & Readonly<{
    onCancel?: (() => any) | undefined;
    onSubmit?: ((values: OrderFormValues) => any) | undefined;
}>, {
    variant: "single" | "two-column" | "steps";
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
