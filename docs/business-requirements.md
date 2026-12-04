# Business requirements

## Purpose and scope

The application simulates an industrial vending machine that distributes workplace supplies. It is an educational QA project and must not imply connection to real users, devices, or production inventory.

## Core dispensing

- Display nine machine slots in a three-by-three layout, each with a product, category, slot identifier, and stock level.
- Allow the operator to choose a seeded employee identity, select a slot, and request one item.
- Validate active identity, device availability, stock, product permission, and employee allocation limits before a successful dispense.
- Record every request with a stable transaction ID, timestamp, employee, device, product, status, correlation ID, and any error code.
- A rejected dispense must not reduce inventory. A successful confirmation must reduce device stock exactly once and write an inventory movement.

## Follow-on workflows

The product roadmap includes employee and inventory administration, five independent devices with central/local inventory comparison, deterministic fault injection, searchable/exportable audit data, simulated staged releases, and accessible responsive administration views. These are not claims about the current milestone; see the README for current implementation limits.

## Safety and demonstration constraints

- Identities and locations are fixtures only.
- No real device, physical actuator, or production service is contacted.
- State changes must remain observable and resettable for repeatable QA scenarios.
