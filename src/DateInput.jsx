import {formatDateVN} from './dateUtils.js';

export default function DateInput({id, value, onChange, prefix = '', className = ''}) {
  const openPicker = (event) => {
    try {
      event.currentTarget.showPicker?.();
    } catch {
      // Trình duyệt không hỗ trợ showPicker sẽ dùng hành vi mặc định
    }
  };

  return (
    <div className={`date-input-wrap ${className}`.trim()}>
      <span className="date-input-display">
        {prefix}
        {formatDateVN(value)}
      </span>
      <input
        id={id}
        type="date"
        className="date-native-input"
        value={value}
        onChange={(event) => {
          if (event.target.value) {
            onChange(event.target.value);
          }
        }}
        onClick={openPicker}
      />
    </div>
  );
}
