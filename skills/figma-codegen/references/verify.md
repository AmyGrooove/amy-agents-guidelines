# Verify design fidelity in the project

Use the project's existing preview or an authorized run command. Reproduce the target route, state, locale, font faces, theme and representative data. Confirm assets and fonts have loaded. Use the actual CSS viewport or component container dimensions of the reference. Match scale and crop before comparing the render with `get_screenshot`. An outer window size can differ from its viewport.

1. Compare the silhouette, primary action, fold, column widths and density. Check each region for missing elements or wrong order. Start with the first divergent ancestor. A wrong container width or font can shift every child.
2. Compare baselines, line breaks, padding, color profile, layered effects and image positioning at full size. Re-read the affected node to isolate the cause. Correct shared definitions only when the change belongs to all consumers.
3. Exercise the primary path, keyboard focus and applicable open, loading, error and empty states. Check actual spacing with localized content and alternate themes. Inspect the narrowest and widest target, then intermediate widths around reflow. Check document overflow separately from intentional internal scrolling.
4. Repeat the same comparison after corrections. Check sibling instances for regressions. Report unresolved differences and distinguish static inspection from rendered or interactive evidence.
