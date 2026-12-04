import type { InputSignal, InputSignalWithTransform, OutputEmitterRef } from '@angular/core';

export type UnwrapInput<T> =
  T extends InputSignalWithTransform<any, infer WriteT>
    ? WriteT
    : T extends InputSignal<infer ReadT>
      ? ReadT
      : T;

export type ComponentInputs<C> = {
  [K in keyof C]?: UnwrapInput<C[K]>;
};

export type ComponentInputsWide<C> = {
  [K in keyof C]?: UnwrapInput<C[K]> | (UnwrapInput<C[K]> extends string ? string & {} : never);
};

export type UnwrapOutput<T> = T extends OutputEmitterRef<infer T> ? T : never;

export type ComponentOutputs<C> = {
  [K in keyof C as C[K] extends OutputEmitterRef<any> ? K : never]: C[K] extends OutputEmitterRef<
    infer T
  >
    ? T
    : never;
};
