import type { CustomCardSuggestion } from '@homeassistant-extras/hass/data/lovelace_custom_cards';
import type { HomeAssistant } from '@homeassistant-extras/hass/types';

/**
 * Suggests the device card for an entity in Home Assistant's card picker
 * (Home Assistant 2026.6+).
 *
 * Only offered when the entity belongs to a device. Two variants are
 * returned: the device on its own, and the device with the picked entity's
 * state shown in the header.
 *
 * @param hass - The Home Assistant object
 * @param entityId - The entity selected in the card picker
 * @returns Suggestions, or `null` if the entity has no device
 */
export const getDeviceCardSuggestion = (
  hass: HomeAssistant,
  entityId: string,
): CustomCardSuggestion[] | null => {
  const deviceId = hass.entities[entityId]?.device_id;
  if (!deviceId) {
    return null;
  }

  return [
    {
      label: 'Device card',
      config: { type: 'custom:device-card', device_id: deviceId },
    },
    {
      label: 'Device card with entity state',
      config: { type: 'custom:device-card', entity_id: entityId },
    },
  ];
};

/**
 * Suggests the integration card for an entity in Home Assistant's card picker
 * (Home Assistant 2026.6+), using the integration that provides the entity.
 *
 * @param hass - The Home Assistant object
 * @param entityId - The entity selected in the card picker
 * @returns Suggestions, or `null` if the entity's integration is unknown
 */
export const getIntegrationCardSuggestion = (
  hass: HomeAssistant,
  entityId: string,
): CustomCardSuggestion[] | null => {
  const integration = hass.entities[entityId]?.platform;
  if (!integration) {
    return null;
  }

  return [
    {
      label: 'Integration card',
      config: { type: 'custom:integration-card', integration },
    },
  ];
};
