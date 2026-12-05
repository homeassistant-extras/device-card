import { computeIntegrationDevices } from '@delegates/integration-devices';
import type { HomeAssistant } from '@homeassistant-extras/hass/types';
import { expect } from 'chai';
import { describe, it } from 'mocha';

describe('integration-devices', () => {
  describe('computeIntegrationDevices', () => {
    it('returns integration name and device IDs from config entries', async () => {
      const mockHass = {
        callWS: () => Promise.resolve([{ entry_id: 'entry_1' }]),
        devices: {
          dev1: {
            id: 'dev1',
            config_entries: ['entry_1'],
            name: 'Device 1',
          },
          dev2: {
            id: 'dev2',
            config_entries: ['other_entry'],
            name: 'Device 2',
          },
          // HA 2026.8+ / 2027.8: only config_entry_id is sent
          dev3: { id: 'dev3', config_entry_id: 'entry_1', name: 'Device 3' },
          dev4: { id: 'dev4', config_entry_id: 'other', name: 'Device 4' },
        },
      } as unknown as HomeAssistant;

      const result = await computeIntegrationDevices(mockHass, {
        integration: 'zwave_js',
      });

      expect(result.name).to.equal('Zwave Js');
      expect(result.devices).to.deep.equal(['dev1', 'dev3']);
    });

    it('applies include filter', async () => {
      const mockHass = {
        callWS: () => Promise.resolve([{ entry_id: 'entry_1' }]),
        devices: {
          dev1: { id: 'dev1', config_entries: ['entry_1'], name: 'Device 1' },
          dev2: { id: 'dev2', config_entries: ['entry_1'], name: 'Device 2' },
        },
      } as unknown as HomeAssistant;

      const result = await computeIntegrationDevices(mockHass, {
        integration: 'test',
        includeDevices: ['dev1'],
      });

      expect(result.devices).to.deep.equal(['dev1']);
    });

    it('applies exclude filter', async () => {
      const mockHass = {
        callWS: () => Promise.resolve([{ entry_id: 'entry_1' }]),
        devices: {
          dev1: { id: 'dev1', config_entries: ['entry_1'], name: 'Device 1' },
          dev2: { id: 'dev2', config_entries: ['entry_1'], name: 'Device 2' },
        },
      } as unknown as HomeAssistant;

      const result = await computeIntegrationDevices(mockHass, {
        integration: 'test',
        excludeDevices: ['dev2'],
      });

      expect(result.devices).to.deep.equal(['dev1']);
    });

    it('sorts devices by name when sortDevices is provided', async () => {
      const mockHass = {
        callWS: () => Promise.resolve([{ entry_id: 'entry_1' }]),
        devices: {
          dev_c: {
            id: 'dev_c',
            config_entries: ['entry_1'],
            name: 'Charlie',
            name_by_user: null,
          },
          dev_a: {
            id: 'dev_a',
            config_entries: ['entry_1'],
            name: 'Alpha',
            name_by_user: null,
          },
          dev_b: {
            id: 'dev_b',
            config_entries: ['entry_1'],
            name: 'Beta',
            name_by_user: null,
          },
        },
      } as unknown as HomeAssistant;

      const result = await computeIntegrationDevices(mockHass, {
        integration: 'test',
        sortDevices: { type: 'name', direction: 'asc' },
      });

      expect(result.devices).to.deep.equal(['dev_a', 'dev_b', 'dev_c']);
    });
  });
});
