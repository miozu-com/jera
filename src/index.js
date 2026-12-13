/**
 * @miozu/jera
 *
 * A minimal, reactive component library for Svelte 5.
 * Designed for elegance, scalability, and AI-assisted development.
 *
 * @author Nicholas Glazer <glazer.nicholas@gmail.com>
 * @license MIT
 *
 * @example
 * // Import components (deep-path — preferred)
 * import Button from '@miozu/jera/components/primitives/Button';
 * import Input from '@miozu/jera/components/forms/Input';
 * import Modal from '@miozu/jera/components/overlays/Modal';
 * import Toast, { getToastState } from '@miozu/jera/components/feedback/Toast';
 *
 * // Import utilities
 * import { cn, cv } from '@miozu/jera/utils';
 *
 * // Import actions
 * import { clickOutside, focusTrap } from '@miozu/jera/actions';
 *
 * // Import tokens (CSS)
 * import '@miozu/jera/tokens';
 */

// --------------------------------------------
// COMPONENTS - Primitives
// --------------------------------------------

export { default as Button } from "./components/primitives/Button.svelte";
export { default as Badge } from "./components/primitives/Badge.svelte";
export { default as Divider } from "./components/primitives/Divider.svelte";
export { default as Avatar } from "./components/primitives/Avatar.svelte";
export { default as Card } from "./components/primitives/Card.svelte";
export { default as Stat } from "./components/primitives/Stat.svelte";
export { default as Link } from "./components/primitives/Link.svelte";
export { default as LinkCard } from "./components/primitives/LinkCard.svelte";
export { default as ActionRow } from "./components/primitives/ActionRow.svelte";
export { default as LazyImage } from "./components/primitives/LazyImage.svelte";
export { default as MetricCard } from "./components/primitives/MetricCard.svelte";
export { default as ChecklistCard } from "./components/primitives/ChecklistCard.svelte";
export { default as FilterChip } from "./components/primitives/FilterChip.svelte";
export { default as StatusLine } from "./components/primitives/StatusLine.svelte";
export { default as StageMark } from "./components/primitives/StageMark.svelte";
export { default as FactList } from "./components/primitives/FactList.svelte";
export { default as Tooltip } from "./components/primitives/Tooltip.svelte";
export { default as MemberCard } from "./components/primitives/MemberCard.svelte";
export { default as DashCard } from "./components/primitives/DashCard.svelte";
export { default as DistributionBar } from "./components/primitives/DistributionBar.svelte";
export { default as ColorSwatch } from "./components/primitives/ColorSwatch.svelte";
export { default as ThemeToggle } from "./components/primitives/ThemeToggle.svelte";
export { default as ThemeSelect } from "./components/primitives/ThemeSelect.svelte";

// --------------------------------------------
// COMPONENTS - Forms
// --------------------------------------------

export { default as Input } from "./components/forms/Input.svelte";
export { default as IconInput } from "./components/forms/IconInput.svelte";
export { default as Textarea } from "./components/forms/Textarea.svelte";
export { default as Select } from "./components/forms/Select.svelte";
export { default as Checkbox } from "./components/forms/Checkbox.svelte";
export { default as Switch } from "./components/forms/Switch.svelte";
export { default as NumberInput } from "./components/forms/NumberInput.svelte";
export { default as Radio } from "./components/forms/Radio.svelte";
export { default as RadioGroup, RadioGroupState } from "./components/forms/RadioGroup.svelte";
export { default as CardRadioGroup } from "./components/forms/CardRadioGroup.svelte";
export { default as FileUpload } from "./components/forms/FileUpload.svelte";
export { default as RangeSlider } from "./components/forms/RangeSlider.svelte";
export { default as SearchInput } from "./components/forms/SearchInput.svelte";
export { default as Combobox } from "./components/forms/Combobox.svelte";
export { default as PinInput } from "./components/forms/PinInput.svelte";
export { default as Dropzone } from "./components/forms/Dropzone.svelte";
export { default as ImageDropzone } from "./components/forms/ImageDropzone.svelte";
export { default as ButtonInput } from "./components/forms/ButtonInput.svelte";
export { default as CopyField } from "./components/forms/CopyField.svelte";
export { default as DatePicker } from "./components/forms/DatePicker.svelte";
export { default as TagInput } from "./components/forms/TagInput.svelte";
export { default as OptionCard } from "./components/forms/OptionCard.svelte";
export { default as FormField } from "./components/forms/FormField.svelte";
export { default as ColorInput } from "./components/forms/ColorInput.svelte";
export { default as ChoiceGrid } from "./components/forms/ChoiceGrid.svelte";
export { default as ChoiceList } from "./components/forms/ChoiceList.svelte";

// --------------------------------------------
// COMPONENTS - Feedback
// --------------------------------------------

export {
  default as Toast,
  ToastController,
  getToastState,
  resetToastState,
} from "./components/feedback/Toast.svelte";

export { default as Skeleton } from "./components/feedback/Skeleton.svelte";
export { default as ProgressBar } from "./components/feedback/ProgressBar.svelte";
export { default as Spinner } from "./components/feedback/Spinner.svelte";
export { default as EmptyState } from "./components/feedback/EmptyState.svelte";
export { default as Alert } from "./components/feedback/Alert.svelte";
export { default as DiffBlock } from "./components/feedback/DiffBlock.svelte";

// --------------------------------------------
// COMPONENTS - Overlays
// --------------------------------------------

export { default as Modal } from "./components/overlays/Modal.svelte";
export { default as Sheet } from "./components/overlays/Sheet.svelte";
export { default as ToolPanel } from "./components/overlays/ToolPanel.svelte";
export { default as HoverCard } from "./components/overlays/HoverCard.svelte";
export { default as Popover } from "./components/overlays/Popover.svelte";
export { default as Dropdown } from "./components/overlays/Dropdown.svelte";
export { default as DropdownItem } from "./components/overlays/DropdownItem.svelte";
export { default as DropdownDivider } from "./components/overlays/DropdownDivider.svelte";
export { default as DropdownSub } from "./components/overlays/DropdownSub.svelte";
export { default as ConfirmDialog } from "./components/overlays/ConfirmDialog.svelte";

// --------------------------------------------
// COMPONENTS - Navigation
// --------------------------------------------

export { default as Tabs } from "./components/navigation/Tabs.svelte";
export { default as Accordion, AccordionState } from "./components/navigation/Accordion.svelte";
export { default as AccordionItem } from "./components/navigation/AccordionItem.svelte";

// NavBar (Horizontal mega-menu)
export { default as NavBar } from "./components/navigation/NavBar.svelte";

// LeftBar Components (Admin-style sidebar)
export { default as LeftBar, LeftBarState } from "./components/navigation/LeftBar.svelte";
export { default as LeftBarSection } from "./components/navigation/LeftBarSection.svelte";
export { default as LeftBarItem } from "./components/navigation/LeftBarItem.svelte";
export { default as LeftBarGroup } from "./components/navigation/LeftBarGroup.svelte";
export { default as LeftBarToggle } from "./components/navigation/LeftBarToggle.svelte";
export { default as DropdownContainer } from "./components/navigation/DropdownContainer.svelte";

// --------------------------------------------
// COMPONENTS - Layout
// --------------------------------------------

export { default as PageHeader } from "./components/layout/PageHeader.svelte";
export { default as SectionHeader } from "./components/layout/SectionHeader.svelte";
export { default as SettingCard } from "./components/layout/SettingCard.svelte";
export { default as SettingItem } from "./components/layout/SettingItem.svelte";
export { default as BottomPanel } from "./components/layout/BottomPanel.svelte";
export { default as ResizeHandle } from "./components/layout/ResizeHandle.svelte";
export { default as ScrollStrip } from "./components/layout/ScrollStrip.svelte";
export { default as Carousel } from "./components/layout/Carousel.svelte";

// --------------------------------------------
// COMPONENTS - Documentation
// --------------------------------------------

export { default as CodeBlock } from "./components/docs/CodeBlock.svelte";
export { default as PropsTable } from "./components/docs/PropsTable.svelte";
export { default as SplitPane } from "./components/docs/SplitPane.svelte";
export { default as DocSection } from "./components/docs/DocSection.svelte";

// --------------------------------------------
// UTILITIES - Class Composition
// --------------------------------------------

export { cn, rcn, cv, mergeClasses, when, match } from "./utils/cn.svelte.js";

// --------------------------------------------
// UTILITIES - Reactive State
// --------------------------------------------

export {
  createReactive,
  createDerived,
  ThemeState,
  getTheme,
  resetTheme,
  createComponentState,
  createIdGenerator,
  generateId,
} from "./utils/reactive.svelte.js";

// Cookie policy (consent gate for jera's preference cookies)
export {
  setCookiePolicy,
  cookieAllowed,
  writeCookie,
} from "./utils/cookiePolicy.js";

// Active Route Checker (used by LeftBar consumers)
export { createActiveChecker } from "./utils/navigation.svelte.js";

// Code Highlighting
export {
  getHighlighter,
  highlightCode,
  DEFAULT_LANGUAGES,
} from "./utils/highlighter.js";

// --------------------------------------------
// ACTIONS
// --------------------------------------------

export {
  clickOutside,
  focusTrap,
  autoFocus,
  longPress,
  escapeKey,
  portal,
  intersect,
  resize,
  copy,
} from "./actions/index.js";
