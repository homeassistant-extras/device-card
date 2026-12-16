import { resetPoatCardHelpersForTests } from '@homeassistant-extras/hass/helpers/card-helpers';
import { expect } from 'chai';
import { stub, type SinonStub } from 'sinon';
import { version } from '../package.json';

describe('index.ts', () => {
  let customElementsStub: SinonStub;
  let customCardsStub: Array<Object> | undefined;
  let consoleInfoStub: sinon.SinonStub;
  let loadCardHelpersStub: sinon.SinonStub | undefined;

  beforeEach(() => {
    resetPoatCardHelpersForTests();
    // Stub customElements.define to prevent actual registration
    customElementsStub = stub(customElements, 'define');
    consoleInfoStub = stub(console, 'info');

    // Create a stub for globalThis.customCards
    customCardsStub = [];
    Object.defineProperty(globalThis, 'customCards', {
      get: () => customCardsStub,
      set: (value) => {
        customCardsStub = value;
      },
      configurable: true,
    });
  });

  afterEach(() => {
    resetPoatCardHelpersForTests();
    // Restore the original customElements.define
    customElementsStub.restore();
    consoleInfoStub.restore();
    customCardsStub = undefined;
    delete require.cache[require.resolve('@/index.ts')];
  });

  it('should call loadCardHelpers when available (preload)', () => {
    loadCardHelpersStub = stub().resolves({
      createRowElement: stub().returns(document.createElement('div')),
    });
    globalThis.loadCardHelpers = loadCardHelpersStub as any;

    require('@/index.ts');

    expect(loadCardHelpersStub.calledOnce).to.be.true;
  });

  it('should register all custom elements', () => {
    require('@/index.ts');
    expect(customElementsStub.callCount).to.equal(4);
    expect(customElementsStub.firstCall.args[0]).to.equal('device-card');
    expect(customElementsStub.secondCall.args[0]).to.equal(
      'device-card-editor',
    );
    expect(customElementsStub.thirdCall.args[0]).to.equal('integration-card');
    expect(customElementsStub.getCall(3).args[0]).to.equal(
      'integration-card-editor',
    );
  });

  it('should initialize globalThis.customCards if undefined', () => {
    customCardsStub = undefined;
    require('@/index.ts');

    expect(globalThis.customCards).to.be.an('array');
  });

  it('should add card configurations with all fields to globalThis.customCards', () => {
    require('@/index.ts');

    expect(globalThis.customCards).to.have.lengthOf(2);

    // Check device-card configuration
    const [deviceCard, integrationCard] = globalThis.customCards;
    expect(deviceCard).to.include({
      type: 'device-card',
      name: 'Device Card',
      description: 'A card to summarize the status of a Device.',
      preview: true,
      documentationURL: 'https://github.com/homeassistant-extras/device-card',
    });

    expect(deviceCard?.getEntitySuggestion).to.be.a('function');

    // Check integration-card configuration
    expect(integrationCard).to.include({
      type: 'integration-card',
      name: 'Integration Card',
      description: 'A card to display all devices from a specific integration.',
      preview: true,
      documentationURL: 'https://github.com/homeassistant-extras/device-card',
    });
    expect(integrationCard?.getEntitySuggestion).to.be.a('function');
  });

  it('should preserve existing cards when adding new card', () => {
    // Add an existing card
    globalThis.customCards = [
      {
        type: 'existing-card',
        name: 'Existing Card',
        description: 'A card to display existing cards.',
        preview: true,
        documentationURL: 'https://github.com/homeassistant-extras/device-card',
      },
    ];

    require('@/index.ts');

    expect(globalThis.customCards).to.have.lengthOf(3);
    expect(globalThis.customCards[0]).to.deep.equal({
      type: 'existing-card',
      name: 'Existing Card',
      description: 'A card to display existing cards.',
      preview: true,
      documentationURL: 'https://github.com/homeassistant-extras/device-card',
    });
  });

  it('should handle multiple imports without duplicating registration', () => {
    require('@/index.ts');
    require('@/index.ts');

    expect(globalThis.customCards).to.have.lengthOf(2);
    expect(customElementsStub.callCount).to.equal(4); // Called once for each component
  });

  it('should log the version with proper formatting', () => {
    require('@/index.ts');
    expect(consoleInfoStub.calledOnce).to.be.true;

    // Assert that it was called with the expected arguments
    expect(
      consoleInfoStub.calledWithExactly(
        `%c🐱 Poat's Tools: device-card - ${version}`,
        'color: #CFC493;',
      ),
    ).to.be.true;
  });
});
