import type { ComponentType } from "react";

/**
 * Shared types for flow-based wizards across LLD and LLM
 *
 * These types are platform-agnostic and used by both platforms:
 * - LLD uses them with FlowWizardOrchestrator (custom navigation in Dialog)
 * - LLM uses them with FlowStackNavigator (React Navigation Stack)
 */

export type FlowStep = string;

export const FLOW_STATUS = {
  IDLE: "IDLE",
  ERROR: "ERROR",
  SUCCESS: "SUCCESS",
} as const;

export type FlowStatus = (typeof FLOW_STATUS)[keyof typeof FLOW_STATUS];

export type FlowStepConfig<TStep extends FlowStep = FlowStep> = Readonly<{
  id: TStep;
  canGoBack: boolean;
  showHeader?: boolean;
}>;

export type FlowStatusActions = Readonly<{
  setStatus: (status: FlowStatus) => void;
  setError: () => void;
  setSuccess: () => void;
  resetStatus: () => void;
}>;

export type StepRenderer = ComponentType<unknown>;

export type StepRegistry<TStep extends FlowStep = FlowStep> = Partial<Record<TStep, StepRenderer>>;

export type FlowConfig<
  TStep extends FlowStep = FlowStep,
  TStepConfig extends FlowStepConfig<TStep> = FlowStepConfig<TStep>,
> = Readonly<{
  stepOrder: readonly TStep[];
  stepConfigs: Record<TStep, TStepConfig>;
  initialStep?: TStep;
  initialHistory?: TStep[];
}>;
