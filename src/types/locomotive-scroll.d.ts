declare module 'locomotive-scroll' {
  interface LocomotiveScrollOptions {
    el: HTMLElement;
    smooth?: boolean;
    lerp?: number;
    multiplier?: number;
    touchMultiplier?: number;
    firefoxMultiplier?: number;
    reloadOnContextChange?: boolean;
    getDirection?: boolean;
    tablet?: {
      smooth?: boolean;
      breakpoint?: number;
      lerp?: number;
      multiplier?: number;
      touchMultiplier?: number;
    };
    smartphone?: {
      smooth?: boolean;
      lerp?: number;
      multiplier?: number;
      touchMultiplier?: number;
    };
  }

  interface LocomotiveScrollEvent {
    scroll: {
      x: number;
      y: number;
    };
  }

  interface LocomotiveScrollToOptions {
    offset?: number;
    duration?: number;
    disableLerp?: boolean;
  }

  export default class LocomotiveScroll {
    constructor(options: LocomotiveScrollOptions);
    on(event: 'scroll', callback: (event: LocomotiveScrollEvent) => void): void;
    update(): void;
    scrollTo(target: number | string | HTMLElement, options?: LocomotiveScrollToOptions): void;
    start(): void;
    stop(): void;
    destroy(): void;
  }
}
