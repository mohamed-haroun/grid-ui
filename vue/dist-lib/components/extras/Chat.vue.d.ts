import { type GuiCommonProps } from "../../lib/utils";
export interface ChatMessage {
    id: string;
    from: "me" | "them";
    text: string;
    time?: string;
    name?: string;
}
declare const _default: import("vue").DefineComponent<GuiCommonProps & {
    title: string;
    subtitle?: string;
    quickReplies?: string[];
    typing?: boolean;
} & {
    /** v-model = messages. Sending appends locally and emits `send`. */
    modelValue?: ChatMessage[];
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:modelValue": (value: ChatMessage[]) => any;
    send: (text: string) => any;
}, string, import("vue").PublicProps, Readonly<GuiCommonProps & {
    title: string;
    subtitle?: string;
    quickReplies?: string[];
    typing?: boolean;
} & {
    /** v-model = messages. Sending appends locally and emits `send`. */
    modelValue?: ChatMessage[];
}> & Readonly<{
    "onUpdate:modelValue"?: ((value: ChatMessage[]) => any) | undefined;
    onSend?: ((text: string) => any) | undefined;
}>, {
    quickReplies: string[];
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
