import { type GuiCommonProps } from "../lib/utils";
export type ApprovalDecision = "approved" | "rejected" | "changes-requested";
export interface ApprovalRequest {
    id: string;
    requester: string;
    role: string;
    title: {
        en: string;
        ar: string;
    } | string;
    reason?: string;
    amount?: number;
    changes?: Array<{
        field: string;
        from: string;
        to: string;
    }>;
    attachments?: Array<{
        name: string;
        size: string;
    }>;
    requestedAt: string;
    /** Hours until the SLA deadline. Negative = breached. */
    slaHoursLeft: number;
    priority?: "normal" | "high" | "urgent";
}
export declare const DEMO_APPROVAL: ApprovalRequest;
declare const _default: import("vue").DefineComponent<GuiCommonProps & {
    request?: ApprovalRequest;
    compact?: boolean;
    onDecide?: (decision: ApprovalDecision, comment?: string) => void | Promise<void>;
} & {
    decision?: ApprovalDecision | null;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:decision": (value: ApprovalDecision | null) => any;
    decide: (decision: ApprovalDecision, comment?: string | undefined) => any;
}, string, import("vue").PublicProps, Readonly<GuiCommonProps & {
    request?: ApprovalRequest;
    compact?: boolean;
    onDecide?: (decision: ApprovalDecision, comment?: string) => void | Promise<void>;
} & {
    decision?: ApprovalDecision | null;
}> & Readonly<{
    "onUpdate:decision"?: ((value: ApprovalDecision | null) => any) | undefined;
    onDecide?: ((decision: ApprovalDecision, comment?: string | undefined) => any) | undefined;
}>, {
    request: ApprovalRequest;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export default _default;
