// Re-export the single source of truth from the root content.js
// so edits to either root content.js or imports from ./content.js stay in sync.
export { content } from '../content.js';
