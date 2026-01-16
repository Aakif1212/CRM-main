import { notifications } from "@mantine/notifications";

const notification = (title, message, color, icon, autoclose = 5000, loading) => {
    notifications.show({
        id: title,
        title,
        message,
        color,
        icon,
        autoClose: autoclose,
        loading,
    });
}

export {
    notification
}