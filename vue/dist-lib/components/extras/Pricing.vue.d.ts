import { type GuiCommonProps } from "../../lib/utils";
export interface PricingPlan {
    name: string;
    blurb?: string;
    monthly: number;
    yearly: number;
    featured?: boolean;
    cta: string;
    features: Array<{
        label: string;
        included: boolean;
    }>;
}
declare const _default: import("vue").DefineComponent<GuiCommonProps & {
    plans: PricingPlan[];
    currency?: string;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    choose: (plan: PricingPlan, yearly: boolean) => any;
}, string, import("vue").PublicProps, Readonly<GuiCommonProps & {
    plans: PricingPlan[];
    currency?: string;
}> & Readonly<{
    onChoose?: ((plan: PricingPlan, yearly: boolean) => any) | undefined;
}>, {
    currency: string;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
