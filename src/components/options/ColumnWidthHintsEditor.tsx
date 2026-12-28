import { SelectableValue, StandardEditorProps } from '@grafana/data';
import { Box, Button, IconButton, InlineField, Input, Select, Stack } from '@grafana/ui';
import React, { ChangeEvent, useMemo } from 'react';
import { getDataFrameFields } from 'data/transformations';
import { ColumnWidthHint } from 'types';

export function ColumnWidthHints(props: StandardEditorProps<ColumnWidthHint[]>) {
  const { onChange, value = [] } = props;
  // Memoize only the data-frame traversal — it's the expensive part and
  // stable as long as the data doesn't change. Spread to include 'row'
  // without mutating the memoized result; the cheap value-based filter
  // runs inline every render.
  const dataFields = useMemo(() => [...getDataFrameFields(props.context.data), 'row'], [props.context.data]);
  const availableFields = dataFields.reduce<SelectableValue[]>((selectableFields, field) => {
    if (value.find((item) => item.name === field)) {
      return selectableFields;
    }
    selectableFields.push({ value: field, label: field });
    return selectableFields;
  }, []);

  function handleNewColumnWidth() {
    onChange([...value, { name: '', width: '' }]);
  }

  function handleRemoveColumnWidth(index: number) {
    onChange([...value.slice(0, index), ...value.slice(index + 1)]);
  }

  function handleSelectChange(event: SelectableValue, selectIndex: number) {
    const newWidths = value.map((item: ColumnWidthHint, index: number) => {
      if (index === selectIndex) {
        return { name: event.value, width: item.width };
      }
      return item;
    });
    onChange(newWidths);
  }

  function handleWidthChange(event: ChangeEvent<HTMLInputElement>, selectIndex: number) {
    const target = event.target as HTMLInputElement;
    const newWidths = value.map((item: ColumnWidthHint, index: number) => {
      if (index === selectIndex) {
        return { name: item.name, width: target.value };
      }
      return item;
    });
    onChange(newWidths);
  }

  const currentWidths = value.map((item: ColumnWidthHint, index: number) => {
    const options = item.name === '' ? availableFields : [...availableFields, { value: item.name, label: item.name }];
    return (
      <div key={index} style={{ width: '100%' }}>
        <Stack justifyContent="start" direction="row" alignItems="start">
          <InlineField label="Column" tooltip="The column to apply width hints to. Use original name if an alias has been applied.">
            <Select
              width={15}
              options={options}
              allowCustomValue={true}
              aria-label={`Current selected column ${item.name}`}
              value={item.name || ''}
              onChange={(event) => handleSelectChange(event, index)}
            />
          </InlineField>
          <InlineField label="Width" tooltip="The width hint to apply. (add % or px)">
            <Input
              value={item.width || ''}
              onChange={(event) => {
                handleWidthChange(event, index);
              }}
            />
          </InlineField>
          <IconButton name="trash-alt" aria-label="Remove column" onClick={() => handleRemoveColumnWidth(index)} />
        </Stack>
      </div>
    );
  });

  return (
    <div>
      {currentWidths}
      <Box marginTop={1}>
        <Button fill="solid" variant="primary" icon="plus" onClick={handleNewColumnWidth}>
          Add Width Hint
        </Button>
      </Box>
    </div>
  );
}
