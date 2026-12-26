# Motion for interaction

Define the cause, moving object, destination and final state. Start with a clear static transition. Add motion where it explains continuity, confirms input or reveals a change that would otherwise be missed.

- **Direct manipulation.** Follow the input while dragging. On release, respect direction and velocity within the allowed range. Keep a stable anchor. For a spring, tune stiffness for response and damping for settling. Reduce overshoot for precise positioning.
- **Frequent controls.** Make acknowledgement immediate. Use existing motion tokens and a short local transition. Check repeated input and reversal halfway through. Resume from the current visual state so a fast second action never jumps or queues behind decoration.
- **Navigation.** Keep a common object or edge visible through the change. Coordinate incoming and outgoing elements so the eye has one path. Let distance, size and frequency inform timing. Use stagger only when it explains order and keeps the first useful action available.
- **Expressive moments.** Spend extra time on an infrequent, meaningful reveal. Compare the experience on repeat visits. Remove ambient movement that competes with reading.

For reduced motion preserve feedback through clear endpoints, instant state changes or a restrained opacity change when appropriate. Avoid large travel, parallax and unnecessary zoom. Check interruption, cancellation and keyboard focus in a working implementation. A Figma state pair describes endpoints. Verify easing and timing only when playback is available.

See [Carbon motion](https://carbondesignsystem.com/building-blocks/foundations/motion/overview) and [WCAG animation from interactions](https://www.w3.org/TR/WCAG22/#animation-from-interactions).
