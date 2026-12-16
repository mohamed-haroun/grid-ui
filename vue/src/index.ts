/**
 * GridUI for Vue 3 — blocks ported from GridUI React, MIT licensed.
 * Primitives (the shadcn-style foundation, Arabic-first) + connected
 * back-office blocks + extras. Everything here is MIT licensed.
 * Advanced blocks/pages are not in this Vue package yet (see README).
 * Arabic-first (lang="ar" default, RTL), English via lang="en" / locale="en",
 * themed through --gui-* / --paper/--primary CSS variables (src/styles.css).
 */
import type { App, Component } from "vue";

/* primitives */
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
export { default as GuiBadge } from "./components/primitives/GuiBadge.vue";
export type { GuiBadgeVariant } from "./components/primitives/GuiBadge.vue";
export { default as GuiAlert } from "./components/primitives/GuiAlert.vue";
export type { GuiAlertVariant } from "./components/primitives/GuiAlert.vue";
export { default as GuiLabel } from "./components/primitives/GuiLabel.vue";
export { default as GuiSeparator } from "./components/primitives/GuiSeparator.vue";
export { default as GuiRadioGroup } from "./components/primitives/GuiRadioGroup.vue";
export type { GuiRadioOption } from "./components/primitives/GuiRadioGroup.vue";
export { default as GuiSlider } from "./components/primitives/GuiSlider.vue";
export { default as GuiToggle } from "./components/primitives/GuiToggle.vue";
export { default as GuiToggleGroup } from "./components/primitives/GuiToggleGroup.vue";
export type { GuiToggleOption } from "./components/primitives/GuiToggleGroup.vue";
export { default as GuiBreadcrumb } from "./components/primitives/GuiBreadcrumb.vue";
export type { GuiCrumb } from "./components/primitives/GuiBreadcrumb.vue";
export { default as GuiPagination } from "./components/primitives/GuiPagination.vue";
export { default as GuiTooltip } from "./components/primitives/GuiTooltip.vue";
export { default as GuiPopover } from "./components/primitives/GuiPopover.vue";
export { default as GuiCollapsible } from "./components/primitives/GuiCollapsible.vue";
export { default as GuiTable } from "./components/primitives/GuiTable.vue";
export { default as GuiTableHeader } from "./components/primitives/GuiTableHeader.vue";
export { default as GuiTableBody } from "./components/primitives/GuiTableBody.vue";
export { default as GuiTableFooter } from "./components/primitives/GuiTableFooter.vue";
export { default as GuiTableRow } from "./components/primitives/GuiTableRow.vue";
export { default as GuiTableHead } from "./components/primitives/GuiTableHead.vue";
export { default as GuiTableCell } from "./components/primitives/GuiTableCell.vue";
export { default as GuiTableCaption } from "./components/primitives/GuiTableCaption.vue";
export { default as GuiAspectRatio } from "./components/primitives/GuiAspectRatio.vue";
export { default as GuiScrollArea } from "./components/primitives/GuiScrollArea.vue";
export { default as GuiInputOtp } from "./components/primitives/GuiInputOtp.vue";
export { default as GuiCarousel } from "./components/primitives/GuiCarousel.vue";

/* Familiar aliases (same components, shadcn-style names). The API stays
 * GridUI's: Dialog/Sheet take :open + @close, DropdownMenu takes a
 * #trigger slot — they are not compound-component clones. */
export { default as Dialog } from "./components/primitives/GuiModal.vue";
export { default as Sheet } from "./components/primitives/GuiDrawer.vue";
export { default as DropdownMenu } from "./components/primitives/GuiDropdown.vue";

/* core blocks */
export { default as ResourceTable } from "./components/ResourceTable.vue";
export type { ResourceColumn } from "./components/ResourceTable.vue";
export { default as TableSuite } from "./components/TableSuite.vue";
export { default as AppSuite } from "./components/AppSuite.vue";
export type { AppSuiteKind, AppSuiteState, AppSuitePayload } from "./components/AppSuite.vue";
export type {
  TableSuiteKind, TableSuiteRow, TableSuiteOrderRow, TableSuiteEmployeeRow,
  TableSuiteProductRow, TableSuiteFinanceRow, TableSuiteEditableRow, TableSuiteTreeRow,
} from "./components/TableSuite.vue";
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

/* extras — namespaced where they collide with primitives */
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

/* helpers & types */
export * from "./lib/utils";

import GuiRoot from "./components/primitives/GuiRoot.vue";
import GuiButton from "./components/primitives/GuiButton.vue";
import GuiCard from "./components/primitives/GuiCard.vue";
import GuiField from "./components/primitives/GuiField.vue";
import GuiInput from "./components/primitives/GuiInput.vue";
import GuiCheckbox from "./components/primitives/GuiCheckbox.vue";
import GuiSwitch from "./components/primitives/GuiSwitch.vue";
import GuiIconButton from "./components/primitives/GuiIconButton.vue";
import GuiTextarea from "./components/primitives/GuiTextarea.vue";
import GuiSelect from "./components/primitives/GuiSelect.vue";
import GuiAvatar from "./components/primitives/GuiAvatar.vue";
import GuiAvatarStack from "./components/primitives/GuiAvatarStack.vue";
import GuiProgressBar from "./components/primitives/GuiProgressBar.vue";
import GuiSpinner from "./components/primitives/GuiSpinner.vue";
import LoadingState from "./components/primitives/LoadingState.vue";
import EmptyState from "./components/primitives/EmptyState.vue";
import ErrorState from "./components/primitives/ErrorState.vue";
import AsyncBoundary from "./components/primitives/AsyncBoundary.vue";
import GuiDropdown from "./components/primitives/GuiDropdown.vue";
import GuiMenuItem from "./components/primitives/GuiMenuItem.vue";
import GuiModal from "./components/primitives/GuiModal.vue";
import GuiDrawer from "./components/primitives/GuiDrawer.vue";
import ToastStack from "./components/primitives/ToastStack.vue";
import SegmentedControl from "./components/primitives/SegmentedControl.vue";
import GuiBadge from "./components/primitives/GuiBadge.vue";
import GuiAlert from "./components/primitives/GuiAlert.vue";
import GuiLabel from "./components/primitives/GuiLabel.vue";
import GuiSeparator from "./components/primitives/GuiSeparator.vue";
import GuiRadioGroup from "./components/primitives/GuiRadioGroup.vue";
import GuiSlider from "./components/primitives/GuiSlider.vue";
import GuiToggle from "./components/primitives/GuiToggle.vue";
import GuiToggleGroup from "./components/primitives/GuiToggleGroup.vue";
import GuiBreadcrumb from "./components/primitives/GuiBreadcrumb.vue";
import GuiPagination from "./components/primitives/GuiPagination.vue";
import GuiTooltip from "./components/primitives/GuiTooltip.vue";
import GuiPopover from "./components/primitives/GuiPopover.vue";
import GuiCollapsible from "./components/primitives/GuiCollapsible.vue";
import GuiTable from "./components/primitives/GuiTable.vue";
import GuiTableHeader from "./components/primitives/GuiTableHeader.vue";
import GuiTableBody from "./components/primitives/GuiTableBody.vue";
import GuiTableFooter from "./components/primitives/GuiTableFooter.vue";
import GuiTableRow from "./components/primitives/GuiTableRow.vue";
import GuiTableHead from "./components/primitives/GuiTableHead.vue";
import GuiTableCell from "./components/primitives/GuiTableCell.vue";
import GuiTableCaption from "./components/primitives/GuiTableCaption.vue";
import GuiAspectRatio from "./components/primitives/GuiAspectRatio.vue";
import GuiScrollArea from "./components/primitives/GuiScrollArea.vue";
import GuiInputOtp from "./components/primitives/GuiInputOtp.vue";
import GuiCarousel from "./components/primitives/GuiCarousel.vue";
import ResourceTable from "./components/ResourceTable.vue";
import TableSuite from "./components/TableSuite.vue";
import AppSuite from "./components/AppSuite.vue";
import FilterBar from "./components/FilterBar.vue";
import SavedViews from "./components/SavedViews.vue";
import BulkActions from "./components/BulkActions.vue";
import RowDrawer from "./components/RowDrawer.vue";
import ResourceForm from "./components/ResourceForm.vue";
import AsyncSelect from "./components/AsyncSelect.vue";
import DateRange from "./components/DateRange.vue";
import MoneyField from "./components/MoneyField.vue";
import PhoneField from "./components/PhoneField.vue";
import ErrorSummary from "./components/ErrorSummary.vue";
import ConfirmAction from "./components/ConfirmAction.vue";
import ApprovalCard from "./components/ApprovalCard.vue";
import ActivityTimeline from "./components/ActivityTimeline.vue";
import StatusBadge from "./components/StatusBadge.vue";
import StatusSelect from "./components/StatusSelect.vue";
import ExportMenu from "./components/ExportMenu.vue";
import StatCard from "./components/extras/StatCard.vue";
import Chart from "./components/extras/Chart.vue";
import Calendar from "./components/extras/Calendar.vue";
import Tabs from "./components/extras/Tabs.vue";
import Accordion from "./components/extras/Accordion.vue";
import Avatar from "./components/extras/Avatar.vue";
import AvatarStack from "./components/extras/AvatarStack.vue";
import ProgressRing from "./components/extras/ProgressRing.vue";
import ProgressBar from "./components/extras/ProgressBar.vue";
import Stepper from "./components/extras/Stepper.vue";
import ToastViewport from "./components/extras/ToastViewport.vue";
import Kanban from "./components/extras/Kanban.vue";
import Chat from "./components/extras/Chat.vue";
import CommandPalette from "./components/extras/CommandPalette.vue";
import Pricing from "./components/extras/Pricing.vue";
import Skeleton from "./components/extras/Skeleton.vue";

const components: Record<string, Component> = {
  GuiRoot, GuiButton, GuiIconButton, GuiCard, GuiField, GuiInput, GuiTextarea,
  GuiSelect, GuiCheckbox, GuiSwitch, GuiAvatar, GuiAvatarStack, GuiProgressBar,
  GuiSpinner, LoadingState, EmptyState, ErrorState, AsyncBoundary,
  GuiDropdown, GuiMenuItem, GuiModal, GuiDrawer, ToastStack, SegmentedControl,
  GuiBadge, GuiAlert, GuiLabel, GuiSeparator, GuiRadioGroup, GuiSlider,
  GuiToggle, GuiToggleGroup, GuiBreadcrumb, GuiPagination, GuiTooltip,
  GuiPopover, GuiCollapsible, GuiTable, GuiTableHeader, GuiTableBody,
  GuiTableFooter, GuiTableRow, GuiTableHead, GuiTableCell, GuiTableCaption,
  GuiAspectRatio, GuiScrollArea, GuiInputOtp, GuiCarousel,
  Dialog: GuiModal, Sheet: GuiDrawer, DropdownMenu: GuiDropdown,
  ResourceTable, TableSuite, AppSuite, FilterBar, SavedViews, BulkActions, RowDrawer, ResourceForm,
  AsyncSelect, DateRange, MoneyField, PhoneField, ErrorSummary, ConfirmAction,
  ApprovalCard, ActivityTimeline, StatusBadge, StatusSelect, ExportMenu,
  StatCard, Chart, Calendar, Tabs, Accordion, Avatar, AvatarStack,
  ProgressRing, ProgressBar, Stepper, ToastViewport, Kanban, Chat,
  CommandPalette, Pricing, Skeleton,
};

/** Optional plugin: `app.use(GridUiVue)` registers every component globally (primitives, blocks, extras, aliases). */
export const GridUiVue = {
  install(app: App) {
    for (const [name, component] of Object.entries(components)) {
      app.component(name, component);
    }
  },
};
export default GridUiVue;
