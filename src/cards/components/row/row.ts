import { isUnavailable } from '@delegates/utils/has-problem';
import type { Config } from '@device/types';
import { entityRow } from '@homeassistant-extras/hass/html/entity-row';
import { HassConfigMixin } from '@homeassistant-extras/hass/mixins/hass-config-mixin';
import { attributes } from '@html/attributes';
import { percentBar } from '@html/percent';
import type { EntityInformation } from '@type/config';
import {
  LitElement,
  html,
  nothing,
  type CSSResult,
  type TemplateResult,
} from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { styles } from './styles';

@customElement('device-card-row')
export class DeviceCardRow extends HassConfigMixin<typeof LitElement, Config>(
  LitElement,
) {
  @property({ attribute: false })
  public entity!: EntityInformation;

  /** Attribute-detail expansion for this row only (tap action `fire-dom-event`). */
  @state()
  private _expanded = false;

  /**
   * Handles the ll-custom expand event to toggle entity attribute visibility.
   * Entity ID comes from ev.detail.device_card.entity_id.
   *
   * @param ev - The CustomEvent with detail.device_card.expand and detail.device_card.entity_id
   */
  private readonly _handleLLCustomEvent = (ev: Event): void => {
    const ce = ev as CustomEvent<{
      device_card?: { expand?: boolean; entity_id?: string };
    }>;
    const dc = ce.detail?.device_card;
    if (!dc?.expand || dc.entity_id !== this.entity?.entity_id) {
      return;
    }
    ev.stopPropagation();
    this._expanded = !this._expanded;
  };

  /**
   * Returns the component's styles
   */
  static override get styles(): CSSResult {
    return styles;
  }

  /**
   * renders the lit element card
   * @returns {TemplateResult} The rendered HTML template
   */
  override render(): TemplateResult | typeof nothing {
    let statusClassName: string | undefined;

    if (this.entity.isProblemEntity) {
      statusClassName = this.entity.isActive ? 'status-error' : 'status-ok';
    }

    if (
      this.config?.features?.includes('flag_unavailable') &&
      isUnavailable(this.entity)
    ) {
      statusClassName = 'status-error';
    }

    const unitOfMeasurement = this.entity.attributes.unit_of_measurement;
    const showBar =
      typeof unitOfMeasurement === 'string' &&
      unitOfMeasurement.includes('%') &&
      !Number.isNaN(Number(this.entity.state));

    const inverseEntities = this.config?.inverse_percent || [];

    return html`<div
      class="${[
        'row',
        statusClassName,
        this._expanded ? 'expanded-row' : '',
      ].join(' ')}"
      @ll-custom=${this._handleLLCustomEvent}
    >
      <div class="row-content">
        ${entityRow(
          this.hass,
          {
            entity: this.entity.entity_id,
            name: this.entity.name,
            ...this.entity.config,
          },
          statusClassName,
        )}
        ${
          showBar
            ? percentBar(
                this.entity,
                inverseEntities,
                this.config?.percent_colors,
              )
            : nothing
        }
      </div>
      ${this._expanded ? attributes(this.entity) : nothing}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'device-card-row': DeviceCardRow;
  }
}
