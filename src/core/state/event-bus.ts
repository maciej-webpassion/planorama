import { effect, signal } from '@preact/signals-core';

type PlanoramaEvent =
  | 'select:action:alignX'
  | 'select:action:alignY'
  | 'select:action:alignInCols'
  | 'select:action:spreadCircle'
  | 'select:action:rotate'
  | 'select:action:discardSelection'
  | 'select:action:deleteSelectedItems'
  | 'select:action:cloneSelectedItems'
  | 'viewport:action:centerOnItem'
  | 'viewport:action:centerOnPos'
  | 'viewport:action:centerOnItems'
  | 'select:action:selectById'
  | 'select:action:transformChange'
  | 'select:action:transformEnd'
  | 'select:action:transformStart'
  | 'viewport:changing'
  | 'item:action:updateById'
  | 'item:action:exportAll'
  | 'item:action:importAll'
  | 'stage:action:exportToImage';

type EventMap = {
  [K in PlanoramaEvent]: any;
};

const eventSignal = signal<{ type: string; payload?: any } | null>(null);

export function emit<T extends keyof EventMap>(type: T, payload?: EventMap[T]) {
  eventSignal.value = { type, payload };
}

export function on<T extends keyof EventMap>(type: T, handler: (payload: EventMap[T]) => void) {
  effect(() => {
    const event = eventSignal.value;
    if (event && event.type === type) {
      handler(event.payload);
    }
  });
}
