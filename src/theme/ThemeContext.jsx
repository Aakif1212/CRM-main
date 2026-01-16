import { createTheme, PasswordInput } from '@mantine/core';
import classes from '../styles/Demo.module.css';
import buttonClass from '../styles/Button.module.css';

export const themeContext = createTheme({
    fontFamily: 'Plus Jakarta Sans, sans-serif', // Global font family
    components: {
        Modal: {
            styles: {
                header: {
                    margin: 0,
                    padding: 4,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                },
                title: {
                    padding: '20px',
                    fontWeight: 'bold',
                    fontSize: '18px',
                    textAlign: 'center',
                    width: '100%',
                },
                close: {
                    position: 'absolute',
                    right: '16px',
                    top: '16px',
                },
                content: {
                    padding: '24px',
                },
            },
            defaultProps: {
                centered: true,
                radius: 'md',
                size: 'md',
            },
        },
        Button: {
            defaultProps: {
                radius: 'xl',
                size: 'md',
                variant: 'gradient',
                gradient: { from: '#2196F3', to: '#00BCD4', deg: 45 },
            },
            classNames: {
                // root: buttonClass.button,
                // inner: buttonClass.inner,
            },
            vars: (theme, props) => {
                return {
                    root: {
                        '--button-hover': "#01A3FE"
                    },
                };
            },
        },
        TextInput: {
            defaultProps: {
                size: 'md',
                radius: 'md',
            },
            styles: {
                input: {
                    padding: '12px 16px',
                },
            },
            classNames: { classes }
        },
        PasswordInput: {
            classNames: { classes },
        },
        DatePickerInput: {
            defaultProps: {
                radius: 'xl',
                variant: 'default',
                rightSection: (
                    <img
                        src='/img/calendar.svg'
                        alt=''
                        width={16}
                        height={18}
                        aria-hidden='true'
                        style={{ marginRight: '8px' }}
                    />
                ),
            },
            styles: theme => ({
                input: {
                    padding: '12px 16px',
                    // border: '1px solid #94A3B8',
                    transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                    '&:hover': {
                        borderColor: '#94A3B8',
                    },
                    '&[data-filled]': {
                        borderColor: '#475569',
                    },
                    '&:focus': {
                        borderColor: '#9CB4FF',
                        boxShadow: '0 0 0 4px rgba(79, 70, 229, 0.25)',
                    },
                    '::placeholder': {
                        fontWeight: 500,
                        fontSize: '16px',
                        lineHeight: '22px',
                        letterSpacing: '-0.007em',
                        color: '#475569',
                    },
                },
                label: {
                    fontWeight: 700,
                    fontSize: '14px',
                    lineHeight: '20px',
                    letterSpacing: '-0.006em',
                    color: '#1E293B',
                    marginBottom: '8px',
                },
            }),
        },
        NumberInput: {
            defaultProps: {
                size: 'md',
                radius: 'xl',
                variant: 'default',
            },
            styles: () => ({
                input: {
                    padding: '23px 16px 23px 40px',
                    // border: '1px solid #94A3B8',
                    transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                    '&:hover': {
                        borderColor: '#94A3B8',
                    },
                    '&[data-filled]': {
                        borderColor: '#475569',
                    },
                    '&:focus': {
                        borderColor: '#9CB4FF',
                        boxShadow: '0 0 0 4px rgba(79, 70, 229, 0.25)',
                    },
                    '::placeholder': {
                        fontWeight: 500,
                        fontSize: '16px',
                        lineHeight: '22px',
                        letterSpacing: '-0.007em',
                        color: '#475569',
                    },
                },
                rightSection: {
                    borderLeft: 'none',
                    padding: 0,
                },
                control: {
                    border: 'none',
                    color: '#475569',
                    '&:hover': {
                        backgroundColor: 'transparent',
                    },
                },
                label: {
                    fontWeight: 700,
                    fontSize: '14px',
                    lineHeight: '20px',
                    letterSpacing: '-0.006em',
                    color: '#1E293B',
                    marginBottom: '8px',
                },
            }),
        },
        RadioGroup: {
            styles: {
                label: {
                    color: '#475569',
                    fontSize: '14px',
                    fontWeight: 700,
                    marginBottom: '8px',
                },
            },
        },
        Radio: {
            defaultProps: {
                color: '#10D1FC',
            },
            styles: {
                root: {
                    marginBottom: '8px',
                },
                label: {
                    color: '#1E293B',
                    fontSize: '14px',
                    fontWeight: 400,
                },
            },
        },
        CheckboxGroup: {
            styles: {
                label: {
                    color: '#475569',
                    fontSize: '14px',
                    fontWeight: 700,
                    marginBottom: '8px',
                },
            },
        },
        Checkbox: {
            defaultProps: {
                color: '#10D1FC',
            },
            styles: {
                root: {
                    marginBottom: '0px',
                },
                label: {
                    color: '#1E293B',
                    fontSize: '14px',
                    fontWeight: 400,
                },
            },
        },
        Switch: {
            defaultProps: {
                color: '#10D1FC',
            },
            styles: {
                label: {
                    color: '#1E293B',
                    fontSize: '14px',
                    fontWeight: 400,
                },
            },
        },
        RangeSlider: {
            defaultProps: {
                color: '#10D1FC',
                radius: 'xl',
            },
            // styles: {
            //   root: {
            //     marginBottom: '8px',
            //   },
            //   label: {
            //     color: '#1E293B',
            //     fontSize: '14px',
            //     fontWeight: 400,
            //   },
            // },
        },
        Slider: {
            defaultProps: {
                color: '#10D1FC',
                radius: 'xl',
            },
        },
    },
    colors: {
        blue: [
            '#e6f6ff',
            '#d3e8fd',
            '#a7cff3',
            '#78b5ec',
            '#529ee5',
            '#3a90e1',
            '#2a89e2',
            '#1a76c9',
            '#0969b4',
            '#005aa0',
        ],
    },
    primaryColor: 'blue',
    defaultRadius: 'md',
});
