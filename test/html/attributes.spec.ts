import { attributes } from '@html/attributes';
import { fixture } from '@open-wc/testing-helpers';
import type { EntityState } from '@type/config';
import { expect } from 'chai';
import { stub } from 'sinon';

const entity = (
  entity_id: string,
  entityAttributes: Record<string, any>,
): EntityState => ({
  entity_id,
  state: 'on',
  attributes: entityAttributes,
});

describe('attributes.ts', () => {
  it('should render a list of attributes', async () => {
    const testAttributes = {
      temperature: 22,
      humidity: 45,
      unit_of_measurement: '°C',
      device_class: 'temperature',
    };

    const result = attributes(
      entity('sensor.test_temperature', testAttributes),
    );
    const el = await fixture(result);

    expect(el.tagName.toLowerCase()).to.equal('div');
    expect(el.classList.contains('entity-attributes')).to.be.true;

    // Check that all attributes are rendered
    const attributeRows = el.querySelectorAll('.attribute-row');
    expect(attributeRows).to.have.lengthOf(5);

    // Check specific attribute values
    const attributeValues = Array.from(attributeRows).map((row) => {
      const key = row
        .querySelector('.attribute-key')
        ?.textContent?.replace(':', '');
      const value = row.querySelector('.attribute-value')?.textContent;
      return { key, value };
    });

    // entity_id is rendered first, above individual attributes
    expect(attributeValues[0]?.key).to.equal('entity_id');
    expect(attributeValues[0]?.value).to.equal('sensor.test_temperature');
    expect(attributeValues[1]?.key).to.equal('temperature');
    expect(attributeValues[1]?.value).to.equal('22');
    expect(attributeValues[2]?.key).to.equal('humidity');
    expect(attributeValues[2]?.value).to.equal('45');
    expect(attributeValues[3]?.key).to.equal('unit_of_measurement');
    expect(attributeValues[3]?.value).to.equal('°C');
    expect(attributeValues[4]?.key).to.equal('device_class');
    expect(attributeValues[4]?.value).to.equal('temperature');
  });

  it('should fire hass-more-info when the attribute list is clicked', async () => {
    const result = attributes(entity('sensor.test_temperature', {}));
    const el = await fixture(result);

    const dispatchStub = stub(el, 'dispatchEvent');
    (el as HTMLElement).click();

    expect(dispatchStub.called).to.be.true;
    const event = dispatchStub.firstCall.args[0] as CustomEvent<{
      entityId: string;
    }>;
    expect(event.type).to.equal('hass-more-info');
    expect(event.detail.entityId).to.equal('sensor.test_temperature');
  });

  it('should filter out excluded attributes', async () => {
    const testAttributes = {
      temperature: 22,
      icon: 'mdi:thermometer',
      friendly_name: 'Living Room Temperature',
      entity_picture: '/images/temp.jpg',
      supported_features: 1,
      assumed_state: false,
      attribution: 'Data provided by API',
      hidden: false,
    };

    const result = attributes(entity('sensor.temperature', testAttributes));
    const el = await fixture(result);

    // Only entity_id and temperature should remain; entity_id renders first
    const attributeRows = el.querySelectorAll('.attribute-row');
    expect(attributeRows).to.have.lengthOf(2);

    const key = attributeRows[0]
      ?.querySelector('.attribute-key')
      ?.textContent?.replace(':', '');
    const value =
      attributeRows[0]?.querySelector('.attribute-value')?.textContent;

    expect(key).to.equal('entity_id');
    expect(value).to.equal('sensor.temperature');
  });

  it('should render entity ID when all attributes are filtered', async () => {
    const testAttributes = {
      icon: 'mdi:thermometer',
      friendly_name: 'Living Room Temperature',
    };

    const result = attributes(
      entity('sensor.living_room_temperature', testAttributes),
    );
    const el = await fixture(result);

    expect(el.tagName.toLowerCase()).to.equal('div');
    expect(el.classList.contains('entity-attributes')).to.be.true;

    const attributeRows = el.querySelectorAll('.attribute-row');
    expect(attributeRows).to.have.lengthOf(1);
    expect(
      attributeRows[0]?.querySelector('.attribute-key')?.textContent,
    ).to.equal('entity_id:');
    expect(
      attributeRows[0]?.querySelector('.attribute-value')?.textContent,
    ).to.equal('sensor.living_room_temperature');
  });

  it('should handle object values by converting to JSON string', async () => {
    const testAttributes = {
      options: { min: 0, max: 100, step: 5 },
      coordinates: { lat: 37.7749, lng: -122.4194 },
    };

    const result = attributes(entity('sensor.options', testAttributes));
    const el = await fixture(result);

    // entity_id is first, followed by the object-valued attributes
    const attributeRows = el.querySelectorAll('.attribute-row');
    expect(attributeRows).to.have.lengthOf(3);

    const firstValue =
      attributeRows[1]?.querySelector('.attribute-value')?.textContent;
    const secondValue =
      attributeRows[2]?.querySelector('.attribute-value')?.textContent;

    expect(firstValue).to.equal(JSON.stringify({ min: 0, max: 100, step: 5 }));
    expect(secondValue).to.equal(
      JSON.stringify({ lat: 37.7749, lng: -122.4194 }),
    );
  });

  it('should handle empty input attributes', async () => {
    const result = attributes(entity('sensor.empty', {}));
    const el = await fixture(result);

    expect(el.tagName.toLowerCase()).to.equal('div');
    expect(el.classList.contains('entity-attributes')).to.be.true;
    expect(el.textContent).to.contain('entity_id:');
    expect(el.textContent).to.contain('sensor.empty');
  });

  it('should handle various data types', async () => {
    const testAttributes = {
      boolean_value: true,
      number_value: 42,
      string_value: 'test string',
      null_value: null,
      array_value: [1, 2, 3],
    };

    const result = attributes(entity('sensor.types', testAttributes));
    const el = await fixture(result);

    const attributeRows = el.querySelectorAll('.attribute-row');
    expect(attributeRows).to.have.lengthOf(6);

    const values = Array.from(attributeRows).map(
      (row) => row.querySelector('.attribute-value')?.textContent,
    );

    // entity_id renders first, then the attributes in insertion order
    expect(values[0]).to.equal('sensor.types');
    expect(values[1]).to.equal('true');
    expect(values[2]).to.equal('42');
    expect(values[3]).to.equal('test string');
    expect(values[4]).to.equal('null');
    expect(values[5]).to.equal('[1,2,3]');
  });
});
