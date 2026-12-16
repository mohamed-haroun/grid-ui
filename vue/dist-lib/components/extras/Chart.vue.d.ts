import { type GuiCommonProps } from "../../lib/utils";
export interface ChartPoint {
    label: string;
    value: number;
    color?: string;
}
declare const _default: import("vue").DefineComponent<GuiCommonProps & {
    type?: "bar" | "line" | "donut";
    data: ChartPoint[];
    height?: number;
    format?: (value: number) => string;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<GuiCommonProps & {
    type?: "bar" | "line" | "donut";
    data: ChartPoint[];
    height?: number;
    format?: (value: number) => string;
}> & Readonly<{}>, {
    type: "bar" | "line" | "donut";
    height: number;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
