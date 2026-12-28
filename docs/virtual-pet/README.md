# Virtual pet

A small ginger cat walks along clear section edges on the homepage. It looks towards your mouse and occasionally jumps up beside the NVM logo on wide screens. It steps out of the way during scrolling and while a menu or dialog is open. When there is no clear space beside the content, it waits offscreen.

- Click or tap the cat, or focus **Pet the cat** and press Enter or Space. Look for a smile and a pink heart.
- Leave the page still for 18 seconds to see it nap. Move the pointer, tap or use the keyboard to wake it.
- Play **Hello Vietnam** from the [header](../music/README.md) or [desk](../workspace/README.md) to make it dance. Pausing the song ends the dance.
- Pick a [season](../theme/seasonal-themes.md#cat-charms) to change its ear charm. Default removes the charm.
- Hover, tap or focus the cat to reveal **Hide cat**. You can also press Escape while either cat button has focus. Reload the page to bring it back.

Reduced motion keeps the cat still and preserves the heart, nap and seasonal charms. The [component](../../src/components/effects/virtual-pet.tsx) uses the existing music player and seasonal hook. The [CSS model](../../src/components/effects/virtual-pet.module.css) layers the ears, head and face in 3D without a second WebGL canvas.
