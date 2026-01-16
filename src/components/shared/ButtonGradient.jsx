import { Button, Loader } from "@mantine/core";
import classes from '../../styles/Button.module.css';

function ButtonGradient({
    text,
    type = "button",
    onClick,
    isLoading,
    fullWidth = false,
    variant = "filled",
    rightIcon,
    size = "md",
    leftIcon,
    textColor = "white", // default text color
}) {
    return (
        <Button
            variant={variant}
            radius="xl"
            size={size}
            color="#10D1FC"
            fullWidth={fullWidth}
            disabled={isLoading}
            type={type}
            classNames={classes}
            onClick={onClick}
            rightSection={
                rightIcon ? (
                    typeof rightIcon === "string" ? (
                        <img
                            src={rightIcon}
                            alt="Right section icon"
                            style={{ width: 14, height: 14 }}
                        />
                    ) : (
                        <div style={{ width: 18, height: 18, marginTop: "4px" }}>{rightIcon}</div>
                    )
                ) : null
            }
            leftSection={
                leftIcon ? (
                    typeof leftIcon === "string" ? (
                        <img
                            src={leftIcon}
                            alt="Left section icon"
                            style={{ width: 18, height: 14 }}
                        />
                    ) : (
                        <div style={{ width: 22, height: 18 }}>{leftIcon}</div>
                    )
                ) : null
            }
            style={{
                fontSize: "16px",
                fontWeight: 500,
            }}
        >
            {text}
        </Button>
    );
}

export default ButtonGradient;
