import { useMutation } from "@tanstack/react-query";
import { sendBulkEmail } from "../API";

const useSendBulkEmail = () => {
    return useMutation({
        mutationFn: (emailData) => sendBulkEmail(emailData),
        onSuccess: (data) => {
            console.log("Email sent successfully:", data?.data?.message);
        },
        onError: (error) => {
            console.error("Failed to send email:", error.response?.data || error.message);
        },
    });
};

export default useSendBulkEmail;
