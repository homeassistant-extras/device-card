import type { Device, EntityInformation } from '@type/config';

/**
 * Whether an entity is offline (Home Assistant reports it as `unavailable`).
 * @param entity - The entity to check
 * @returns True when the entity's state is `unavailable`
 */
export const isUnavailable = (entity: EntityInformation): boolean =>
  entity.state === 'unavailable';

/**
 * Whether the device should be flagged as having a problem.
 * @param unit - The device to check
 * @param flagUnavailable - Also treat `unavailable` entities as problems
 * @returns True when any entity is an active problem (or offline, if enabled)
 */
export const hasProblem = (unit: Device, flagUnavailable = false): boolean =>
  unit
    ? [
        ...unit.controls,
        ...unit.sensors,
        ...unit.diagnostics,
        ...unit.configurations,
      ].some(
        (entity) =>
          (entity.isProblemEntity && entity.isActive) ||
          (flagUnavailable && isUnavailable(entity)),
      )
    : false;
