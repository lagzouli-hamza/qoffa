type TabsProps<T> = {
  label: string;
  options: [T, string][];
  value: T;
  onChange: (value: T) => void;
};

const Tabs = <T extends string | number>({ label, options, value, onChange }: TabsProps<T>) => (
  <div className="tabs" role="group" aria-label={label}>
    {options.map(([option, text]) => (
      <button key={option} type="button" aria-pressed={option === value} onClick={() => onChange(option)}>
        {text}
      </button>
    ))}
  </div>
);

export default Tabs;
