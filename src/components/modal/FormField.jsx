import { TextInput, PasswordInput, Checkbox } from '@mantine/core';
import classes from '../../styles/Demo.module.css';

const FormField = ({
  label,
  placeholder,
  readOnly,
  type,
  value,
  onChange,
  checkboxProps,
  name,
  icon,
  disabled,
  radius = 'xl',
  hasError,
  maxLength
}) => {
  const InputComponent =
    type === 'checkbox' ? Checkbox : type === 'password' ? PasswordInput : TextInput;

  const inputStyles = {
    input: {
      fontSize: '14px',
      paddingLeft: icon ? '40px' : undefined,
      ...(type === 'password' && { paddingBlock: '20px' }),
      ...(hasError && { borderColor: '#F43F5E' }),
    },
    placeholder: {
      fontSize: '14px',
    },
    label: {
      fontWeight: '700',
      fontSize: '14px',
    },
  };

  return (
    <div>
      <label style={{ fontSize: '14px', fontWeight: '700' }}>{label}</label>
      <InputComponent
        name={name}
        value={value}
        onChange={onChange}
        leftSectionPointerEvents="none"
        leftSection={icon}
        radius={radius}
        disabled={disabled}
        classNames={classes}
        placeholder={placeholder}
        styles={inputStyles}
        {...checkboxProps}
        readOnly={readOnly}
        maxLength={maxLength}
      />
    </div>
  );
};

export default FormField;
