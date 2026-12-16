import {
  getDeviceCardSuggestion,
  getIntegrationCardSuggestion,
} from '@delegates/utils/entity-suggestion';
import type { HomeAssistant } from '@homeassistant-extras/hass/types';
import { expect } from 'chai';

describe('entity-suggestion.ts', () => {
  const mockHass = {
    entities: {
      'light.kitchen': {
        entity_id: 'light.kitchen',
        device_id: 'kitchen_device',
        platform: 'hue',
      },
      'input_boolean.guest_mode': {
        entity_id: 'input_boolean.guest_mode',
      },
    },
  } as unknown as HomeAssistant;

  describe('getDeviceCardSuggestion', () => {
    it("suggests the entity's device, plain and with the entity state", () => {
      expect(getDeviceCardSuggestion(mockHass, 'light.kitchen')).to.deep.equal([
        {
          label: 'Device card',
          config: { type: 'custom:device-card', device_id: 'kitchen_device' },
        },
        {
          label: 'Device card with entity state',
          config: { type: 'custom:device-card', entity_id: 'light.kitchen' },
        },
      ]);
    });

    it('returns null for unknown or deviceless entities', () => {
      expect(getDeviceCardSuggestion(mockHass, 'sensor.missing')).to.be.null;
      expect(getDeviceCardSuggestion(mockHass, 'input_boolean.guest_mode')).to
        .be.null;
    });
  });

  describe('getIntegrationCardSuggestion', () => {
    it("suggests the entity's integration", () => {
      expect(
        getIntegrationCardSuggestion(mockHass, 'light.kitchen'),
      ).to.deep.equal([
        {
          label: 'Integration card',
          config: { type: 'custom:integration-card', integration: 'hue' },
        },
      ]);
    });

    it('returns null when the integration is unknown', () => {
      expect(getIntegrationCardSuggestion(mockHass, 'sensor.missing')).to.be
        .null;
      expect(getIntegrationCardSuggestion(mockHass, 'input_boolean.guest_mode'))
        .to.be.null;
    });
  });
});
