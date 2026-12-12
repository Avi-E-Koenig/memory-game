import './OptionGroup.css';

type Props<Value extends string | number> = {
  legend: string;
  name: string;
  options: readonly { value: Value; label: string }[];
  selected: Value;
  onSelect: (value: Value) => void;
};

/** Radio buttons styled as pills, so arrow keys and "1 of 4" come from the browser. */
export function OptionGroup<Value extends string | number>({
  legend,
  name,
  options,
  selected,
  onSelect,
}: Props<Value>) {
  return (
    <fieldset className="option-group">
      <legend className="option-group__legend">{legend}</legend>
      <div className={`option-group__options option-group__options--${options.length}`}>
        {options.map(({ value, label }) => (
          <label key={value} className="option-group__option">
            <input
              className="option-group__input"
              type="radio"
              name={name}
              value={value}
              checked={value === selected}
              onChange={() => onSelect(value)}
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
