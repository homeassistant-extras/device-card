/**
 * @file Card Configuration TypeScript type definitions
 * @description Core type definitions for card configuration.
 */

import type { EntityCategory } from '@homeassistant-extras/hass/data/entity/entity_registry';
import type { ActionConfig } from '@homeassistant-extras/hass/data/lovelace/config/action';

/**
 * Configuration settings for entity display and behavior within Home Assistant.
 */
export interface BaseConfig {
  /** Optional display title for the device */
  title?: string;

  /** Optional icon to display next to the heading (e.g. mdi:thermometer) */
  icon?: string;

  /** How many sensors to preview */
  preview_count?: number;

  /** The entities to exclude */
  exclude_entities?: string[];

  /** The sections to exclude */
  exclude_sections?: string[];

  /** The order in which sections should be displayed */
  section_order?: string[];

  /** Entity IDs that should use inverted percent bar colors (green for low, red for high) */
  inverse_percent?: string[];

  /**
   * Custom percent bar colors keyed by entity pattern (exact, `*` wildcard, or `/regex/`).
   * A string value is a single solid color; a list of thresholds picks a color by value.
   * Takes precedence over `inverse_percent`. YAML-only.
   */
  percent_colors?: PercentColors;

  /** The order in which entities should be displayed */
  sort?: SortConfig;

  /** Action to perform on tap */
  tap_action?: ActionConfig;

  /** Action to perform on hold */
  hold_action?: ActionConfig;

  /** Action to perform on double tap */
  double_tap_action?: ActionConfig;

  /** Options to enable disable features **/
  features?: Features[];
}

/**
 * A percent bar color threshold. The color applies from `value` upward
 * until the next higher threshold.
 */
export interface PercentThreshold {
  /** Lower bound (inclusive) for this color */
  value: number;

  /** Any CSS color (e.g. `#03a9f4`, `var(--primary-color)`) */
  color: string;
}

/** Entity pattern → solid CSS color or threshold list */
export type PercentColors = Record<string, string | PercentThreshold[]>;

/** Features to enable or disable functionality */
export type Features =
  | 'collapse'
  | 'compact'
  | 'expanded'
  | 'entity_picture'
  | 'flag_unavailable'
  | 'hide_device_model'
  | 'hide_icon'
  | 'hide_title'
  | 'hide_entity_state'
  | 'show_hidden_entities';

/**
 * Configuration settings for sorting entities within the card.
 */
export interface SortConfig {
  type: 'domain' | 'entity_id' | 'name' | 'state';
  direction?: 'asc' | 'desc';
}

/**
 * Configuration settings for sorting devices within the integration card.
 */
export interface DeviceSortConfig {
  type: 'name';
  direction?: 'asc' | 'desc';
}

/**
 * Represents the states of various sensors in a Z-Wave device
 */
export interface Device {
  /** The Home Assistant device registry ID */
  id?: string;

  /** The name of the device */
  name?: string;

  /** The model of the device */
  model?: string;

  /** Entities used to control the unit */
  controls: EntityInformation[];

  /** The sensors of the device */
  sensors: EntityInformation[];

  /** The diagnostics of the device */
  diagnostics: EntityInformation[];

  /** The configurations of the device */
  configurations: EntityInformation[];

  /** State object for the header entity (entity_id), used for ha-state-icon */
  entity?: EntityState;
}

export interface EntityInformation extends EntityState {
  /** The name of the entity */
  name: string;

  /** Optional category of the entity */
  category?: EntityCategory;

  /** Translation key */
  translation_key: string | undefined;

  /** Whether this entity is a problem entity */
  isProblemEntity: boolean;

  /** Whether this entity is active */
  isActive: boolean;

  /** The entity configuration */
  config?: EntityConfig;
}

export interface EntityState {
  /** ID of the entity this state belongs to */
  entity_id: string;

  /** Current state value as a string (e.g., "on", "off", "25.5") */
  state: string;

  /** Additional attributes associated with the state */
  attributes: Record<string, unknown>;
}

/**
 * Configuration for an individual entity including display and interaction options.
 */
export interface EntityConfig {
  /** Action to perform on tap */
  tap_action?: ActionConfig;

  /** Action to perform on hold */
  hold_action?: ActionConfig;

  /** Action to perform on double tap */
  double_tap_action?: ActionConfig;
}
