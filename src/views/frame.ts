// The box every view sits in. On small screens it runs between the header and
// the bottom bar and scrolls when the view is taller, its edges fading out. On
// large screens it fills the frame and lays the view out on the stage grid.
export const FRAME =
  'scroller mt-[var(--row-top)] h-[calc(100%-var(--row-top)-var(--row-bottom))] px-5 py-8 [mask-image:linear-gradient(to_bottom,transparent,#000_1.5rem,#000_calc(100%_-_1.5rem),transparent)] md:px-10 lg:stage lg:mt-0 lg:h-full lg:py-0 lg:[mask-image:none]'
