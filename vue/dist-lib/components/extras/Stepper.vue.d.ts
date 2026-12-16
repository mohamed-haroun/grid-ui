import { type GuiCommonProps } from "../../lib/utils";
export interface StepperStep {
    label: string;
    hint?: string;
}
type __VLS_Props = GuiCommonProps & {
    steps: StepperStep[];
    orientation?: "horizontal" | "vertical";
};
type __VLS_PublicProps = __VLS_Props & {
    /** v-model = current step index (0-based). Clicking a step emits + moves. */
    modelValue?: number;
};
declare const _default: import("vue").DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:modelValue": (value: number) => any;
    step: (index: number) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: number) => any) | undefined;
    onStep?: ((index: number) => any) | undefined;
}>, {
    orientation: "horizontal" | "vertical";
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
