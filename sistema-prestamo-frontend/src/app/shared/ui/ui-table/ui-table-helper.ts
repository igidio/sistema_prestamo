import type { Type } from '@angular/core';
import type { ComponentInputsWide } from '../component-inputs';

export type TableFieldFixed = 'left' | 'right';

export interface CreateTableOptions {
  sortable?: boolean;
  take_width?: boolean;
  fixed?: TableFieldFixed;
}

export interface TableField<TData, TComponent = unknown> {
  label: string;
  component?: Type<TComponent>;
  getInputs?: (row: TData) => ComponentInputsWide<TComponent>;
  getValue?: (row: TData) => string | number | null | undefined;
  isHtml?: boolean;
  name?: keyof TData;
  onClick?: (row: TData) => void;
  options?: CreateTableOptions;
}

export function create_table_field<TData, TComponent>(params: {
  label: string;
  component: Type<TComponent>;
  getInputs: (row: TData) => ComponentInputsWide<TComponent>;
  onClick?: (row: TData) => void;
  options?: CreateTableOptions;
  name?: keyof TData;
}): TableField<TData, TComponent> {
  const { label, component, getInputs, onClick, options, name } = params;
  return { label, component, getInputs, onClick, options, name };
}

export function create_text_field<TData>(params: {
  label: string;
  getValue: (row: TData) => string | number | null | undefined;
  onClick?: (row: TData) => void;
  options?: CreateTableOptions;
  name?: keyof TData;
}): TableField<TData> {
  const { label, getValue, onClick, options, name } = params;
  return { label, getValue, onClick, options, name };
}

export function create_html_field<TData>(params: {
  label: string;
  getValue: (row: TData) => string | number | null | undefined;
  onClick?: (row: TData) => void;
  options?: CreateTableOptions;
  name?: keyof TData;
}): TableField<TData> {
  const { label, getValue, onClick, options, name } = params;
  return { label, getValue, onClick, options, name, isHtml: true };
}
