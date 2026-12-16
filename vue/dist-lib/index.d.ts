/**
 * GridUI for Vue 3 — free blocks ported from GridUI React.
 * 16 free core blocks + primitives + 15 free extras.
 * Pro blocks/pages are NOT included (see README: "Pro — coming soon").
 * Arabic-first (lang="ar" default, RTL), English via lang="en" / locale="en",
 * themed through --gui-* / --paper/--primary CSS variables (src/styles.css).
 */
import type { App } from "vue";
export { default as GuiRoot } from "./components/primitives/GuiRoot.vue";
export { default as GuiButton } from "./components/primitives/GuiButton.vue";
export { default as GuiIconButton } from "./components/primitives/GuiIconButton.vue";
export { default as GuiCard } from "./components/primitives/GuiCard.vue";
export { default as GuiField } from "./components/primitives/GuiField.vue";
export { default as GuiInput } from "./components/primitives/GuiInput.vue";
export { default as GuiTextarea } from "./components/primitives/GuiTextarea.vue";
export { default as GuiSelect } from "./components/primitives/GuiSelect.vue";
export { default as GuiCheckbox } from "./components/primitives/GuiCheckbox.vue";
export { default as GuiSwitch } from "./components/primitives/GuiSwitch.vue";
export { default as GuiAvatar } from "./components/primitives/GuiAvatar.vue";
export { default as GuiAvatarStack } from "./components/primitives/GuiAvatarStack.vue";
export { default as GuiProgressBar } from "./components/primitives/GuiProgressBar.vue";
export { default as GuiSpinner } from "./components/primitives/GuiSpinner.vue";
export { default as LoadingState } from "./components/primitives/LoadingState.vue";
export { default as EmptyState } from "./components/primitives/EmptyState.vue";
export { default as ErrorState } from "./components/primitives/ErrorState.vue";
export { default as AsyncBoundary } from "./components/primitives/AsyncBoundary.vue";
export { default as GuiDropdown } from "./components/primitives/GuiDropdown.vue";
export { default as GuiMenuItem } from "./components/primitives/GuiMenuItem.vue";
export { default as GuiModal } from "./components/primitives/GuiModal.vue";
export { default as GuiDrawer } from "./components/primitives/GuiDrawer.vue";
export { default as ToastStack } from "./components/primitives/ToastStack.vue";
export { default as SegmentedControl } from "./components/primitives/SegmentedControl.vue";
export { default as ResourceTable } from "./components/ResourceTable.vue";
export type { ResourceColumn } from "./components/ResourceTable.vue";
export { default as FilterBar, EMPTY_FILTERS, countActiveFilters } from "./components/FilterBar.vue";
export type { FilterState } from "./components/FilterBar.vue";
export { default as SavedViews, DEMO_VIEWS } from "./components/SavedViews.vue";
export type { SavedView } from "./components/SavedViews.vue";
export { default as BulkActions } from "./components/BulkActions.vue";
export type { BulkAction } from "./components/BulkActions.vue";
export { default as RowDrawer } from "./components/RowDrawer.vue";
export { default as ResourceForm, EMPTY_ORDER_FORM } from "./components/ResourceForm.vue";
export type { OrderFormValues } from "./components/ResourceForm.vue";
export { default as AsyncSelect, DEMO_CUSTOMERS, demoFetcher } from "./components/AsyncSelect.vue";
export type { AsyncOption } from "./components/AsyncSelect.vue";
export { default as DateRange, DATE_PRESETS } from "./components/DateRange.vue";
export type { DateRangeValue } from "./components/DateRange.vue";
export { default as DateRangeSummary } from "./components/DateRangeSummary.vue";
export { default as MoneyField } from "./components/MoneyField.vue";
export { default as PhoneField } from "./components/PhoneField.vue";
export { default as ErrorSummary, DEMO_ERRORS } from "./components/ErrorSummary.vue";
export type { FieldError } from "./components/ErrorSummary.vue";
export { default as ErrorSummaryDemo } from "./components/ErrorSummaryDemo.vue";
export { default as ConfirmAction } from "./components/ConfirmAction.vue";
export { default as ApprovalCard, DEMO_APPROVAL } from "./components/ApprovalCard.vue";
export type { ApprovalDecision, ApprovalRequest } from "./components/ApprovalCard.vue";
export { default as ActivityTimeline, DEMO_ACTIVITY } from "./components/ActivityTimeline.vue";
export type { ActivityEvent, ActivityKind } from "./components/ActivityTimeline.vue";
export { default as StatusBadge } from "./components/StatusBadge.vue";
export { default as StatusSelect } from "./components/StatusSelect.vue";
export { default as StatusBadgeShowcase } from "./components/StatusBadgeShowcase.vue";
export { default as ExportMenu } from "./components/ExportMenu.vue";
export type { ExportFormat, ExportScope } from "./components/ExportMenu.vue";
export { default as StatCard } from "./components/extras/StatCard.vue";
export { default as Chart } from "./components/extras/Chart.vue";
export type { ChartPoint } from "./components/extras/Chart.vue";
export { default as Calendar } from "./components/extras/Calendar.vue";
export { default as Tabs } from "./components/extras/Tabs.vue";
export type { GuiTab } from "./components/extras/Tabs.vue";
export { default as Accordion } from "./components/extras/Accordion.vue";
export type { AccordionItem } from "./components/extras/Accordion.vue";
export { default as Avatar } from "./components/extras/Avatar.vue";
export { default as AvatarStack } from "./components/extras/AvatarStack.vue";
export { default as ProgressRing } from "./components/extras/ProgressRing.vue";
export { default as ProgressBar } from "./components/extras/ProgressBar.vue";
export { default as Stepper } from "./components/extras/Stepper.vue";
export type { StepperStep } from "./components/extras/Stepper.vue";
export { default as ToastViewport } from "./components/extras/ToastViewport.vue";
export { useToast } from "./components/extras/toast";
export type { ToastItem, ToastKind } from "./components/extras/toast";
export { default as Kanban } from "./components/extras/Kanban.vue";
export type { KanbanCard, KanbanColumn } from "./components/extras/Kanban.vue";
export { default as Chat } from "./components/extras/Chat.vue";
export type { ChatMessage } from "./components/extras/Chat.vue";
export { default as CommandPalette } from "./components/extras/CommandPalette.vue";
export type { CommandItem } from "./components/extras/CommandPalette.vue";
export { default as Pricing } from "./components/extras/Pricing.vue";
export type { PricingPlan } from "./components/extras/Pricing.vue";
export { default as ExtrasEmptyState } from "./components/extras/EmptyState.vue";
export { default as Skeleton } from "./components/extras/Skeleton.vue";
export * from "./lib/utils";
/** Optional plugin: `app.use(GridUiVue)` registers the main blocks globally. */
export declare const GridUiVue: {
    install(app: App): void;
};
export default GridUiVue;
