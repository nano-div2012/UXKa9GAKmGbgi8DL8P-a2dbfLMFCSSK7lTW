# Living menu — handoff

## Implemented

- Art direction and composition in ART_BIBLE.md. Locally illustrated town plate and adapted logo based on the provided reference, not the original file.
- Canvas scene: moving cloud and foliage regions, birds, drifting petals, light variation, two independently timed neighbors and a kitten with seated and walking poses. Five tappable targets with sound and visual reactions.
- Play → World Entry preview; Avatar → Avatar Editor preview. Persistent music, effects, quality, reduced motion and mute. Local instrumental loop and chimes. Fullscreen where available.
- Landscape layout, portrait prompt, capped pixel density, slow-frame fallback in Auto, lower resolution and update rate in Low. Scene skips covered/hidden frames and rests between reduced-motion reactions.

## Validation

TypeScript check passed. Headless Chromium with touch enabled: opened and dismissed all three panels at 844×390, 915×412, 1280×720 and 1920×1080; exercised quality and motion controls, checked stored preferences after reload and verified the portrait prompt at 390×844. Separate 844×390 checks observed five bell play calls, advancing music playback, slider value changes and music pausing on mute. Reviewed landscape menu and settings captures. No page errors observed on the passing runs.

## Limits and next work

This milestone does not include Open Town gameplay, interiors or avatar creation. Architecture and scenery share a painted base; local animated patches are not a fully separated multi-plane set. Walking and blinking use sprite deformation rather than full frame-by-frame character rigs. Non-16:9 displays adapt the artwork to fill the viewport, with slight vertical cropping on wide phones. No physical Android device, speaker listening, sustained performance or cross-browser certification was performed. Validate on hardware before release. Audio playback depends on browser gesture policy and storage depends on browser permissions.
