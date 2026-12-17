import { Select } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";

export function Choice({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: number;
  onChange: (index: number) => void;
}) {
  const items = options.map((label, value) => ({ label, value }));
  return (
    <Select.Root
      items={items}
      value={value}
      modal={false}
      onValueChange={(next) => {
        if (next !== null) onChange(next);
      }}
    >
      <Select.Trigger className="choiceTrigger" aria-label={label}>
        <Select.Value />
        <Select.Icon>
          <ChevronDown size={17} />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner
          className="choiceLayer"
          sideOffset={6}
          alignItemWithTrigger={false}
          collisionPadding={10}
        >
          <Select.Popup className="choicePopup">
            <Select.List className="choiceList">
              {items.map((item) => (
                <Select.Item
                  className="choiceItem"
                  key={item.value}
                  value={item.value}
                >
                  <Select.ItemText>{item.label}</Select.ItemText>
                  <Select.ItemIndicator>
                    <Check size={17} />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
