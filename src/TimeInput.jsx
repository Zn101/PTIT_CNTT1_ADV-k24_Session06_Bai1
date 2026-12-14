import {formatTime24} from './dateUtils.js';

export default function TimeInput({id, value, onChange, className = ''}) {
  const openPicker = (event) => {
    try {
      event.currentTarget.showPicker?.();
    } catch {
      // Trình duyệt không hỗ trợ showPicker sẽ dùng hành vi mặc định
    }
  };

  return (
    <div className={`date-input-wrap ${className}`.trim()}>
      <span className="date-input-display">{formatTime24(value)}</span>
      <input
        id={id}
        type="time"
        step="60"
        className="date-native-input time-native-input"
        value={value}
        onChange={(event) => {
          if (event.target.value) {
            onChange(event.target.value.slice(0, 5));
          }
        }}
        onClick={openPicker}
      />
    </div>
  );
}
