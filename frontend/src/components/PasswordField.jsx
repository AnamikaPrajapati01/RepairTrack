import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

function PasswordField({
  id,
  name,
  label,
  value,
  onChange,
  placeholder,
  required = false,
  minLength,
  autoComplete,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <>
      {label ? <label htmlFor={id || name}>{label}</label> : null}
      <div className="password-field">
        <input
          id={id || name}
          type={visible ? "text" : "password"}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
        />
        <button
          type="button"
          className="password-toggle"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </>
  );
}

export default PasswordField;
